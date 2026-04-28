/**
 * MANDATORY LOGIC GATE
 * 
 * Before making changes here, read `AGENTS.md` and `README.md` first.
 * Then follow the repository-declared logic entry chain (L1/L2/L3).
 *
 * This is a LIGHTWEIGHT tool. Do not introduce external dependencies or 
 * complex features without explicit L1-level architectural approval.
 *
 * Do not start implementation before the startup loop is complete.
 */

globalThis.PDF_WORKER_SOURCE = String.raw`/**
 * PDF Worker
 * Handles core PDF manipulation in a separate thread.
 */

importScripts("__PDF_LIB_URL__");

let workerFileQueue = [];

function postSuccess(type, payload, requestId, transferables) {
    self.postMessage({ type, payload, requestId }, transferables || []);
}

function postError(error, requestId) {
    self.postMessage({
        type: 'ERROR',
        payload: error instanceof Error ? error.message : String(error),
        requestId
    });
}

function parseRangeExpression(str, max) {
    if (!str) {
        return Array.from({ length: max }, function (_, i) { return i; });
    }

    const indices = [];

    str.split(',').forEach(function (part) {
        const token = part.trim();
        if (!token) return;

        const range = token.split('-').map(function (piece) { return piece.trim(); });
        if (range.length === 1) {
            const page = parseInt(range[0], 10);
            if (!isNaN(page) && page > 0 && page <= max) {
                indices.push(page - 1);
            }
            return;
        }

        const start = parseInt(range[0], 10);
        const end = parseInt(range[1], 10);
        if (isNaN(start) || isNaN(end)) {
            return;
        }

        const step = start <= end ? 1 : -1;
        for (let page = start; start <= end ? page <= end : page >= end; page += step) {
            if (page > 0 && page <= max) {
                indices.push(page - 1);
            }
        }
    });

    const seen = new Set();
    return indices.filter(function (index) {
        if (seen.has(index)) return false;
        seen.add(index);
        return true;
    });
}

function parseSplitGroups(str, max) {
    if (!str) {
        return [{ label: '1-' + max, indices: Array.from({ length: max }, function (_, i) { return i; }) }];
    }

    const groups = str.split(';').map(function (group) { return group.trim(); }).filter(Boolean);
    if (groups.length === 0) {
        throw new Error('Invalid split range');
    }

    return groups.map(function (group) {
        const indices = parseRangeExpression(group, max);
        if (indices.length === 0) {
            throw new Error('Empty split group: ' + group);
        }
        return { label: group, indices: indices };
    });
}

function excludeIndices(indices, deleteExpression, max) {
    if (!deleteExpression) return indices.slice();
    const excluded = new Set(parseRangeExpression(deleteExpression, max));
    return indices.filter(function (index) { return !excluded.has(index); });
}

function buildResultPayload(doc, bytes, name, fileName) {
    return {
        name: name,
        bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
        fileName: fileName,
        pageInfos: doc.getPages().map(function (page) {
            return { width: page.getWidth(), height: page.getHeight() };
        })
    };
}

function getRotationFor(rotateMap, fileId, pageIndex) {
    if (!rotateMap || typeof rotateMap !== 'object') return 0;
    const key = fileId + ':' + pageIndex;
    const value = rotateMap[key];
    if (typeof value !== 'number' || !isFinite(value)) return 0;
    return value;
}

self.onmessage = async function (e) {
    const { type, payload, requestId } = e.data;

    try {
        switch (type) {
            case 'ADD_FILES': {
                const processedFiles = [];
                for (const f of payload.files) {
                    const doc = await PDFLib.PDFDocument.load(f.buffer);
                    const pages = doc.getPages();
                    const pageInfos = pages.map(function (p) {
                        return {
                            width: p.getWidth(),
                            height: p.getHeight()
                        };
                    });

                    const fileEntry = {
                        id: f.id,
                        name: f.name,
                        pages: doc.getPageCount(),
                        pageInfos: pageInfos,
                        buffer: f.buffer
                    };

                    workerFileQueue.push(fileEntry);
                    processedFiles.push({
                        id: f.id,
                        name: f.name,
                        pages: fileEntry.pages,
                        pageInfos: pageInfos
                    });
                }

                postSuccess('ADD_FILES_SUCCESS', processedFiles, requestId);
                break;
            }

            case 'REMOVE_FILE':
                workerFileQueue = workerFileQueue.filter(function (f) { return f.id !== payload.id; });
                postSuccess('REMOVE_FILE_SUCCESS', { ok: true }, requestId);
                break;

            case 'REORDER_FILES': {
                const newQueue = [];
                payload.ids.forEach(function (id) {
                    const found = workerFileQueue.find(function (f) { return f.id === id; });
                    if (found) newQueue.push(found);
                });
                workerFileQueue = newQueue;
                postSuccess('REORDER_FILES_SUCCESS', { ok: true }, requestId);
                break;
            }

            case 'PROCESS': {
                const { mode, rangeStr, deletePages, password, rotateMap, fileName } = payload;
                const results = [];

                if (password) {
                    throw new Error('Output password protection is not supported by the current pdf-lib engine.');
                }

                if (mode === 'merge') {
                    const outDoc = await PDFLib.PDFDocument.create();

                    for (const f of workerFileQueue) {
                        const srcDoc = await PDFLib.PDFDocument.load(f.buffer);
                        const indices = excludeIndices(
                            Array.from({ length: srcDoc.getPageCount() }, function (_, i) { return i; }),
                            deletePages,
                            srcDoc.getPageCount()
                        );
                        const pages = await outDoc.copyPages(srcDoc, indices);
                        pages.forEach(function (page, copiedIdx) {
                            outDoc.addPage(page);
                            const rotation = getRotationFor(rotateMap, f.id, indices[copiedIdx]);
                            if (rotation) {
                                page.setRotation(PDFLib.degrees(rotation));
                            }
                        });
                    }

                    if (outDoc.getPageCount() === 0) {
                        throw new Error('No pages left after exclusions.');
                    }

                    const bytes = await outDoc.save({ useObjectStreams: true });
                    results.push(buildResultPayload(outDoc, bytes, 'Result', fileName));
                } else if (mode === 'split') {
                    if (workerFileQueue.length === 0) throw new Error('No files in queue');
                    const srcFile = workerFileQueue[0];
                    const srcDoc = await PDFLib.PDFDocument.load(srcFile.buffer);
                    const max = srcDoc.getPageCount();
                    const rangeGroups = parseSplitGroups(rangeStr, max);

                    for (const group of rangeGroups) {
                        const finalIndices = excludeIndices(group.indices, deletePages, max);
                        if (finalIndices.length === 0) {
                            throw new Error('All pages were excluded for split group: ' + group.label);
                        }

                        const outDoc = await PDFLib.PDFDocument.create();
                        const pages = await outDoc.copyPages(srcDoc, finalIndices);
                        pages.forEach(function (page, copiedIdx) {
                            outDoc.addPage(page);
                            const rotation = getRotationFor(rotateMap, srcFile.id, finalIndices[copiedIdx]);
                            if (rotation) {
                                page.setRotation(PDFLib.degrees(rotation));
                            }
                        });
                        const bytes = await outDoc.save({ useObjectStreams: true });
                        results.push(buildResultPayload(
                            outDoc,
                            bytes,
                            group.label,
                            'Split_' + group.label.replace(/\s/g, '') + '_' + srcFile.name
                        ));
                    }
                }

                if (results.length === 0) {
                    throw new Error('No output generated');
                }

                const transferables = results.map(function (result) { return result.bytes; });
                postSuccess('PROCESS_SUCCESS', results, requestId, transferables);
                break;
            }

            default:
                console.warn('Unknown message type: ' + type);
        }
    } catch (err) {
        console.error('Worker error:', err);
        postError(err, requestId);
    }
};`;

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

function createPdfLibBrowserEngine() {
    return {
        key: 'pdf-lib-browser',
        info: {
            key: 'pdf-lib-browser',
            name: 'pdf-lib',
            mode: 'browser-js',
            transport: 'js',
            intendedRole: 'stable-baseline',
            status: 'active-default',
            isExperimental: false,
            supportsSourcePasswords: false,
            supportsOutputPasswords: false
        },

        classifySourceLoadError(error) {
            const message = error instanceof Error ? error.message : String(error || '');
            if (/encrypted/i.test(message)) {
                return {
                    isEncrypted: true
                };
            }
            return {
                isEncrypted: false
            };
        },

        async loadSource(buffer, options) {
            const settings = options && typeof options === 'object' ? options : {};
            return PDFLib.PDFDocument.load(buffer, settings.loadOptions || {});
        },

        async inspectSource(buffer, options) {
            const doc = await this.loadSource(buffer, options);
            return {
                doc: doc,
                pageCount: doc.getPageCount(),
                pageInfos: doc.getPages().map(function (page) {
                    return {
                        width: page.getWidth(),
                        height: page.getHeight()
                    };
                })
            };
        },

        async createOutputDocument() {
            return PDFLib.PDFDocument.create();
        },

        async loadQueuedSource(fileEntry) {
            return this.loadSource(fileEntry.buffer);
        },

        async copyPageToOutput(outDoc, srcDoc, pageIndex, rotation) {
            const pages = await outDoc.copyPages(srcDoc, [pageIndex]);
            const page = pages[0];
            outDoc.addPage(page);
            if (rotation) {
                page.setRotation(PDFLib.degrees(rotation));
            }
        },

        async saveOutputDocument(outDoc) {
            return outDoc.save({ useObjectStreams: true });
        },

        getDocumentPageInfos(outDoc) {
            return outDoc.getPages().map(function (page) {
                return {
                    width: page.getWidth(),
                    height: page.getHeight()
                };
            });
        },

        ensureQueueProcessable() {
            return {};
        }
    };
}

function createPdfEngineRegistry() {
    const engines = new Map();
    const pdfLibEngine = createPdfLibBrowserEngine();
    engines.set(pdfLibEngine.key, pdfLibEngine);
    let activeKey = pdfLibEngine.key;

    function ensureEngineExists(engineKey) {
        if (!engines.has(engineKey)) {
            throw new Error('Unknown PDF engine: ' + engineKey);
        }
    }

    return {
        listEngineInfos() {
            return Array.from(engines.values()).map(function (engine) {
                return {
                    key: engine.info.key || engine.key,
                    name: engine.info.name,
                    mode: engine.info.mode,
                    transport: engine.info.transport || 'unknown',
                    intendedRole: engine.info.intendedRole || 'unknown',
                    status: engine.info.status || 'unknown',
                    isExperimental: !!engine.info.isExperimental,
                    supportsSourcePasswords: !!engine.info.supportsSourcePasswords,
                    supportsOutputPasswords: !!engine.info.supportsOutputPasswords
                };
            });
        },

        getActiveKey() {
            return activeKey;
        },

        getActiveEngine() {
            ensureEngineExists(activeKey);
            return engines.get(activeKey);
        },

        getActiveInfo() {
            return this.getActiveEngine().info;
        },

        setActiveEngine(engineKey) {
            ensureEngineExists(engineKey);
            activeKey = engineKey;
            return this.getActiveInfo();
        },

        hasEngine(engineKey) {
            return engines.has(engineKey);
        }
    };
}

const PdfEngineRegistry = createPdfEngineRegistry();

function getActivePdfEngine() {
    return PdfEngineRegistry.getActiveEngine();
}

function getActivePdfEngineInfo() {
    return PdfEngineRegistry.getActiveInfo();
}

function buildEngineInfoPayload() {
    const activeInfo = getActivePdfEngineInfo();
    return {
        activeEngineKey: PdfEngineRegistry.getActiveKey(),
        availableEngines: PdfEngineRegistry.listEngineInfos(),
        key: activeInfo.key || PdfEngineRegistry.getActiveKey(),
        name: activeInfo.name,
        mode: activeInfo.mode,
        transport: activeInfo.transport || 'unknown',
        intendedRole: activeInfo.intendedRole || 'unknown',
        status: activeInfo.status || 'unknown',
        isExperimental: !!activeInfo.isExperimental,
        supportsSourcePasswords: !!activeInfo.supportsSourcePasswords,
        supportsOutputPasswords: !!activeInfo.supportsOutputPasswords
    };
}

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

function buildResultPayload(pageInfos, bytes, name, fileName) {
    return {
        name: name,
        bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
        fileName: fileName,
        pageInfos: pageInfos
    };
}

function buildQueueEntryFromInspection(fileMeta, inspection) {
    return {
        id: fileMeta.id,
        name: fileMeta.name,
        pages: inspection.pageCount,
        pageInfos: inspection.pageInfos,
        buffer: fileMeta.buffer
    };
}

function serializeQueueEntry(fileEntry) {
    return {
        id: fileEntry.id,
        name: fileEntry.name,
        pages: fileEntry.pages,
        pageInfos: fileEntry.pageInfos
    };
}

async function inspectIncomingQueueFile(fileMeta) {
    const ActivePdfEngine = getActivePdfEngine();
    try {
        const inspection = await ActivePdfEngine.inspectSource(fileMeta.buffer);
        return buildQueueEntryFromInspection(fileMeta, inspection);
    } catch (error) {
        const classification = ActivePdfEngine.classifySourceLoadError(error);
        if (!classification.isEncrypted) {
            throw error;
        }
        throw new Error('Password-protected source PDFs are not supported in the current public web/LAN build.');
    }
}

function getRotationFor(rotateMap, fileId, pageIndex) {
    if (!rotateMap || typeof rotateMap !== 'object') return 0;
    const key = fileId + ':' + pageIndex;
    const value = rotateMap[key];
    if (typeof value !== 'number' || !isFinite(value)) return 0;
    return value;
}

function normalizePageOrderMap(pageOrderMap) {
    if (!Array.isArray(pageOrderMap)) return [];
    return pageOrderMap
        .filter(function (entry) {
            return entry
                && typeof entry.fileId === 'string'
                && Number.isInteger(entry.pageIndex)
                && entry.pageIndex >= 0;
        })
        .map(function (entry) {
            return {
                fileId: entry.fileId,
                pageIndex: entry.pageIndex
            };
        });
}

function normalizeExcludedPageKeys(excludedPageKeys) {
    if (!Array.isArray(excludedPageKeys)) return [];
    return excludedPageKeys.filter(function (key) {
        return typeof key === 'string' && key.includes(':');
    });
}

function buildDefaultPageEntries(files) {
    const entries = [];
    files.forEach(function (file) {
        for (let pageIndex = 0; pageIndex < file.pages; pageIndex += 1) {
            entries.push({
                fileId: file.id,
                pageIndex: pageIndex
            });
        }
    });
    return entries;
}

function buildAtomicPageEntries(mode, files, pageOrderMap) {
    if (mode === 'split') {
        const source = files[0];
        if (!source) return [];
        const sourceEntries = buildDefaultPageEntries([source]);
        if (!pageOrderMap.length) return sourceEntries;

        const map = new Map(sourceEntries.map(function (entry) {
            return [entry.fileId + ':' + entry.pageIndex, entry];
        }));
        const ordered = [];
        pageOrderMap.forEach(function (entry) {
            const key = entry.fileId + ':' + entry.pageIndex;
            if (map.has(key)) {
                ordered.push(map.get(key));
                map.delete(key);
            }
        });
        return ordered.concat(Array.from(map.values()));
    }

    const defaultEntries = buildDefaultPageEntries(files);
    if (!pageOrderMap.length) return defaultEntries;

    const map = new Map(defaultEntries.map(function (entry) {
        return [entry.fileId + ':' + entry.pageIndex, entry];
    }));
    const ordered = [];
    pageOrderMap.forEach(function (entry) {
        const key = entry.fileId + ':' + entry.pageIndex;
        if (map.has(key)) {
            ordered.push(map.get(key));
            map.delete(key);
        }
    });
    return ordered.concat(Array.from(map.values()));
}

function applyDeleteExpressionToAtomicEntries(entries, deleteExpression) {
    if (!deleteExpression) return entries.slice();
    const cache = new Map();
    return entries.filter(function (entry) {
        if (!cache.has(entry.fileId)) {
            cache.set(entry.fileId, new Set(parseRangeExpression(deleteExpression, Number.MAX_SAFE_INTEGER)));
        }
        return !cache.get(entry.fileId).has(entry.pageIndex);
    });
}

function applyExcludedPageKeys(entries, excludedPageKeys) {
    if (!excludedPageKeys || excludedPageKeys.length === 0) return entries.slice();
    const excluded = new Set(excludedPageKeys);
    return entries.filter(function (entry) {
        return !excluded.has(entry.fileId + ':' + entry.pageIndex);
    });
}

function getDocumentPageCountPortable(doc) {
    if (!doc) return 0;
    if (typeof doc.getPageCount === 'function') return doc.getPageCount();
    if (typeof doc.countPages === 'function') return doc.countPages();
    throw new Error('Active PDF engine document does not expose a supported page-count method.');
}

self.onmessage = async function (e) {
    const { type, payload, requestId } = e.data;

    try {
        switch (type) {
            case 'GET_ENGINE_INFO':
                postSuccess('GET_ENGINE_INFO_SUCCESS', buildEngineInfoPayload(), requestId);
                break;

            case 'ADD_FILES': {
                const processedFiles = [];
                for (const f of payload.files) {
                    const queueEntry = await inspectIncomingQueueFile(f);
                    workerFileQueue.push(queueEntry);
                    processedFiles.push(serializeQueueEntry(queueEntry));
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
                const ActivePdfEngine = getActivePdfEngine();
                const { mode, rangeStr, deletePages, excludedPageKeys, pageOrderMap, rotateMap, fileName } = payload;
                const results = [];
                const normalizedPageOrderMap = normalizePageOrderMap(pageOrderMap);
                const normalizedExcludedPageKeys = normalizeExcludedPageKeys(excludedPageKeys);
                ActivePdfEngine.ensureQueueProcessable(workerFileQueue);

                if (mode === 'merge') {
                    const outDoc = await ActivePdfEngine.createOutputDocument();

                    const sourceDocCache = new Map();
                    async function getSourceDoc(fileEntry) {
                        if (sourceDocCache.has(fileEntry.id)) {
                            return sourceDocCache.get(fileEntry.id);
                        }
                        const docPromise = ActivePdfEngine.loadQueuedSource(fileEntry);
                        sourceDocCache.set(fileEntry.id, docPromise);
                        return docPromise;
                    }

                    const atomicEntries = applyDeleteExpressionToAtomicEntries(
                        buildAtomicPageEntries('merge', workerFileQueue, normalizedPageOrderMap),
                        deletePages
                    );
                    const filteredAtomicEntries = applyExcludedPageKeys(atomicEntries, normalizedExcludedPageKeys);

                    for (const entry of filteredAtomicEntries) {
                        const fileEntry = workerFileQueue.find(function (file) { return file.id === entry.fileId; });
                        if (!fileEntry) continue;
                        const srcDoc = await getSourceDoc(fileEntry);
                        if (entry.pageIndex >= getDocumentPageCountPortable(srcDoc)) continue;
                        const rotation = getRotationFor(rotateMap, fileEntry.id, entry.pageIndex);
                        await ActivePdfEngine.copyPageToOutput(outDoc, srcDoc, entry.pageIndex, rotation);
                    }

                    if (getDocumentPageCountPortable(outDoc) === 0) {
                        throw new Error('No pages left after exclusions.');
                    }

                    const bytes = await ActivePdfEngine.saveOutputDocument(outDoc);
                    const pageInfos = await ActivePdfEngine.getDocumentPageInfos(outDoc);
                    results.push(buildResultPayload(pageInfos, bytes, 'Result', fileName));
                } else if (mode === 'split') {
                    if (workerFileQueue.length === 0) throw new Error('No files in queue');
                    const srcFile = workerFileQueue[0];
                    const srcDoc = await ActivePdfEngine.loadQueuedSource(srcFile);
                    const atomicEntries = applyDeleteExpressionToAtomicEntries(
                        buildAtomicPageEntries('split', [srcFile], normalizedPageOrderMap),
                        deletePages
                    );
                    const filteredAtomicEntries = applyExcludedPageKeys(atomicEntries, normalizedExcludedPageKeys);
                    const max = filteredAtomicEntries.length;
                    const rangeGroups = parseSplitGroups(rangeStr, max);

                    for (const group of rangeGroups) {
                        const finalEntries = group.indices
                            .map(function (index) { return filteredAtomicEntries[index]; })
                            .filter(Boolean);
                        if (finalEntries.length === 0) {
                            throw new Error('All pages were excluded for split group: ' + group.label);
                        }

                        const outDoc = await ActivePdfEngine.createOutputDocument();
                        for (const entry of finalEntries) {
                            const rotation = getRotationFor(rotateMap, srcFile.id, entry.pageIndex);
                            await ActivePdfEngine.copyPageToOutput(outDoc, srcDoc, entry.pageIndex, rotation);
                        }
                        const bytes = await ActivePdfEngine.saveOutputDocument(outDoc);
                        const pageInfos = await ActivePdfEngine.getDocumentPageInfos(outDoc);
                        results.push(buildResultPayload(
                            pageInfos,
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

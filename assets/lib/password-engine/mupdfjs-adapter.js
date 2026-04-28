/**
 * MuPDF.js browser runtime adapter
 *
 * This adapter is loaded by the classic blob worker via `importScripts(...)`.
 * It then loads a repository-local classic-script wrapper around MuPDF.js so
 * the runtime can still bootstrap under strict `file://` Chromium conditions
 * where direct module loading is blocked.
 *
 * The goal of this file is to translate the repository's engine contract into
 * concrete MuPDF.js calls while staying offline-safe and worker-friendly.
 */

(function attachMuPdfJsRuntimeAdapter(globalScope) {
    let cachedRuntimePromise = null;

    function assertConfiguredUrl(label, value) {
        if (typeof value !== 'string' || !value) {
            throw new Error('Missing MuPDF.js runtime asset URL for [' + label + '].');
        }
    }

    function normalizeUint8Array(data) {
        if (data instanceof Uint8Array) return data;
        if (data instanceof ArrayBuffer) return new Uint8Array(data);
        if (ArrayBuffer.isView(data)) {
            return new Uint8Array(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
        }
        throw new TypeError('Unsupported PDF byte source for MuPDF.js runtime.');
    }

    function bufferToOutputBytes(bufferLike) {
        if (bufferLike && typeof bufferLike.asUint8Array === 'function') {
            return Uint8Array.from(bufferLike.asUint8Array());
        }
        return normalizeUint8Array(bufferLike);
    }

    function destroyIfPossible(value) {
        if (value && typeof value.destroy === 'function') {
            try {
                value.destroy();
            } catch (_error) {
                // best effort cleanup only
            }
        }
    }

    function loadClassicScript(url) {
        if (typeof importScripts === 'function') {
            importScripts(url);
            return Promise.resolve();
        }

        return new Promise(function (resolve, reject) {
            if (typeof document === 'undefined') {
                reject(new Error('Classic script loading is unavailable in the current MuPDF.js adapter host environment.'));
                return;
            }
            const script = document.createElement('script');
            script.src = url;
            script.async = false;
            script.onload = function () { resolve(); };
            script.onerror = function () {
                reject(new Error('Failed to load classic MuPDF.js asset: ' + url));
            };
            document.head.appendChild(script);
        });
    }

    function collectPageInfos(pdfDocument) {
        const pageCount = pdfDocument.countPages();
        const pageInfos = [];
        for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
            const page = pdfDocument.loadPage(pageIndex);
            try {
                const bounds = page.getBounds();
                pageInfos.push({
                    width: Math.max(0, bounds[2] - bounds[0]),
                    height: Math.max(0, bounds[3] - bounds[1])
                });
            } finally {
                destroyIfPossible(page);
            }
        }
        return pageInfos;
    }

    function openPdfDocument(mupdf, bytes) {
        const document = mupdf.Document.openDocument(normalizeUint8Array(bytes), 'application/pdf');
        if (!(document instanceof mupdf.PDFDocument)) {
            destroyIfPossible(document);
            throw new Error('The selected MuPDF.js candidate opened the file, but it is not a PDF document.');
        }
        return document;
    }

    function authenticateIfNeeded(pdfDocument, password) {
        if (!pdfDocument.needsPassword()) {
            return 1;
        }
        if (!password) {
            throw new Error('Encrypted PDF requires a password.');
        }
        const auth = pdfDocument.authenticatePassword(password);
        if ((auth & 2) || (auth & 4)) {
            return auth;
        }
        throw new Error('Invalid password for encrypted PDF.');
    }

    function normalizeSaveOptions(outputSecurity) {
        const normalized = outputSecurity && typeof outputSecurity === 'object' ? outputSecurity : {};
        const openPassword = typeof normalized.openPassword === 'string'
            ? normalized.openPassword.trim()
            : '';

        if (!openPassword) {
            return 'garbage=compact,compress=yes';
        }

        return {
            garbage: 'compact',
            compress: true,
            encrypt: 'aes-256',
            'user-password': openPassword,
            'owner-password': openPassword
        };
    }

    async function loadMuPdfModule(config) {
        assertConfiguredUrl('classicWasmUrl', config.classicWasmUrl);
        assertConfiguredUrl('classicRuntimeUrl', config.classicRuntimeUrl);
        assertConfiguredUrl('inlineBinaryUrl', config.inlineBinaryUrl);

        globalScope.__MUPDF_WASM_SCRIPT_URL__ = config.classicWasmUrl;

        if (!globalScope.__MUPDF_WASM_BINARY__) {
            await loadClassicScript(config.inlineBinaryUrl);
        }

        globalScope.$libmupdf_wasm_Module = {
            wasmBinary: globalScope.__MUPDF_WASM_BINARY__,
            locateFile(fileName) {
                return fileName;
            }
        };

        if (typeof globalScope.__mupdf_wasm_factory__ !== 'function') {
            await loadClassicScript(config.classicWasmUrl);
        }

        if (!globalScope.__MUPDF_READY__) {
            await loadClassicScript(config.classicRuntimeUrl);
        }

        const mupdf = await globalScope.__MUPDF_READY__;
        if (!mupdf || typeof mupdf.PDFDocument !== 'function') {
            throw new Error('The classic MuPDF.js browser runtime loaded, but the PDF API surface is incomplete.');
        }
        return mupdf;
    }

    globalScope.createPasswordCapablePdfEngineRuntime = async function createPasswordCapablePdfEngineRuntime(config) {
        if (!cachedRuntimePromise) {
            cachedRuntimePromise = (async function buildRuntime() {
                const mupdf = await loadMuPdfModule(config || {});

                return {
                    async inspectSource(buffer, options) {
                        const pdfDocument = openPdfDocument(mupdf, buffer);
                        try {
                            authenticateIfNeeded(pdfDocument, options && options.password ? options.password : '');
                            return {
                                pageCount: pdfDocument.countPages(),
                                pageInfos: collectPageInfos(pdfDocument)
                            };
                        } finally {
                            destroyIfPossible(pdfDocument);
                        }
                    },

                    async loadSource(buffer, options) {
                        const pdfDocument = openPdfDocument(mupdf, buffer);
                        authenticateIfNeeded(pdfDocument, options && options.password ? options.password : '');
                        return pdfDocument;
                    },

                    async unlockSource(buffer, password) {
                        const pdfDocument = openPdfDocument(mupdf, buffer);
                        try {
                            authenticateIfNeeded(pdfDocument, password || '');
                            return {
                                pageCount: pdfDocument.countPages(),
                                pageInfos: collectPageInfos(pdfDocument)
                            };
                        } finally {
                            destroyIfPossible(pdfDocument);
                        }
                    },

                    async buildSourcePreviewBytes(buffer, password) {
                        const pdfDocument = openPdfDocument(mupdf, buffer);
                        try {
                            authenticateIfNeeded(pdfDocument, password || '');
                            const savedBuffer = pdfDocument.saveToBuffer('garbage=compact,compress=yes,decrypt');
                            try {
                                return bufferToOutputBytes(savedBuffer);
                            } finally {
                                destroyIfPossible(savedBuffer);
                            }
                        } finally {
                            destroyIfPossible(pdfDocument);
                        }
                    },

                    async createOutputDocument() {
                        return new mupdf.PDFDocument();
                    },

                    async loadQueuedSource(fileEntry, options) {
                        return this.loadSource(fileEntry.buffer, options || {});
                    },

                    async copyPageToOutput(outDoc, srcDoc, pageIndex, rotation) {
                        outDoc.graftPage(-1, srcDoc, pageIndex);
                        if (rotation) {
                            const insertedPageIndex = outDoc.countPages() - 1;
                            const pageObject = outDoc.findPage(insertedPageIndex);
                            try {
                                pageObject.put('Rotate', rotation);
                            } finally {
                                destroyIfPossible(pageObject);
                            }
                        }
                    },

                    async saveOutputDocument(outDoc, outputSecurity) {
                        const savedBuffer = outDoc.saveToBuffer(normalizeSaveOptions(outputSecurity));
                        try {
                            return bufferToOutputBytes(savedBuffer);
                        } finally {
                            destroyIfPossible(savedBuffer);
                        }
                    },

                    async getDocumentPageInfos(outDoc) {
                        return collectPageInfos(outDoc);
                    }
                };
            })().catch(function (error) {
                cachedRuntimePromise = null;
                throw error;
            });
        }

        return cachedRuntimePromise;
    };
})(typeof globalThis !== 'undefined' ? globalThis : self);

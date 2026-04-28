/**
 * MANDATORY LOGIC GATE
 */

window.PdfThumbnailRuntime = (function () {
    const pdfjs = window.pdfjsLib || window['pdfjs-dist/build/pdf'];
    const DEFAULT_TIMEOUT_MS = 8000;
    
    if (pdfjs) {
        // Point to the actual local worker file, even if we disable it
        pdfjs.GlobalWorkerOptions.workerSrc = 'assets/lib/pdfjs-legacy/build/pdf.worker.js';
    }

    const documentCache = new Map();
    const thumbnailCache = new Map();
    const thumbnailInFlight = new Map();
    const prewarmInFlight = new Set();

    function withTimeout(promise, ms, label) {
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => reject(new Error(`${label} timeout after ${ms}ms`)), ms);
            promise.then(
                (value) => {
                    clearTimeout(timer);
                    resolve(value);
                },
                (error) => {
                    clearTimeout(timer);
                    reject(error);
                }
            );
        });
    }

    async function getPdfDocument(file) {
        const cacheKey = [file.name, file.size].join(':');
        if (documentCache.has(cacheKey)) return documentCache.get(cacheKey);

        const data = new Uint8Array(await file.arrayBuffer());
        const loadingTask = pdfjs.getDocument({
            data: data,
            // ESSENTIAL FOR file://
            disableWorker: true,
            // Keep local loading conservative under file://
            disableFontFace: true,
            useSystemFonts: false,
            stopAtErrors: false,
            verbosity: 0
        });
        
        const documentPromise = withTimeout(loadingTask.promise, DEFAULT_TIMEOUT_MS, 'getDocument');
        documentCache.set(cacheKey, documentPromise);
        return documentPromise;
    }

    async function renderThumbnailToCache(file, pageNumber, rotation) {
        const cacheKey = [file.name, file.size, pageNumber, rotation].join(':');
        const cached = thumbnailCache.get(cacheKey);
        if (cached) return cached;
        if (thumbnailInFlight.has(cacheKey)) {
            return thumbnailInFlight.get(cacheKey);
        }

        const renderPromise = (async function () {
            const pdf = await getPdfDocument(file);
            const page = await pdf.getPage(pageNumber);
            const viewport = page.getViewport({ scale: 0.25, rotation });

            const scratchCanvas = document.createElement('canvas');
            scratchCanvas.width = Math.ceil(viewport.width);
            scratchCanvas.height = Math.ceil(viewport.height);
            const scratchContext = scratchCanvas.getContext('2d', { alpha: false });
            scratchContext.fillStyle = 'white';
            scratchContext.fillRect(0, 0, scratchCanvas.width, scratchCanvas.height);

            const renderTask = page.render({
                canvasContext: scratchContext,
                viewport: viewport,
                intent: 'display'
            });

            await withTimeout(renderTask.promise, DEFAULT_TIMEOUT_MS, `renderPage(${pageNumber})`);
            const imageData = scratchContext.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height);
            const payload = {
                width: scratchCanvas.width,
                height: scratchCanvas.height,
                bitmap: imageData
            };
            thumbnailCache.set(cacheKey, payload);
            return payload;
        })();
        thumbnailInFlight.set(cacheKey, renderPromise);
        try {
            return await renderPromise;
        } finally {
            thumbnailInFlight.delete(cacheKey);
        }
    }

    async function renderPageThumbnail(file, pageNumber, canvas, options = {}) {
        if (!pdfjs) throw new Error('PDF.js missing');
        const rotation = (options.rotation || 0) % 360;

        const context = canvas.getContext('2d', { alpha: false });
        if (!options.keepCurrentFrame) {
            context.fillStyle = "#fafafa";
            context.fillRect(0, 0, canvas.width || 100, canvas.height || 150);
        }

        try {
            const cached = await renderThumbnailToCache(file, pageNumber, rotation);
            canvas.width = cached.width;
            canvas.height = cached.height;
            context.clearRect(0, 0, canvas.width, canvas.height);
            context.putImageData(cached.bitmap, 0, 0);
            return true;
        } catch (e) {
            console.error('Render failure:', e);
            throw e;
        }
    }

    function scheduleIdle(task) {
        if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
            window.requestIdleCallback(task, { timeout: 1200 });
            return;
        }
        setTimeout(task, 180);
    }

    function prewarmPageRotations(file, pageNumber, rotations = [90, 180, 270]) {
        rotations.forEach((rotation) => {
            const normalized = ((rotation % 360) + 360) % 360;
            const cacheKey = [file.name, file.size, pageNumber, normalized].join(':');
            if (thumbnailCache.has(cacheKey) || prewarmInFlight.has(cacheKey)) return;
            prewarmInFlight.add(cacheKey);
            scheduleIdle(() => {
                renderThumbnailToCache(file, pageNumber, normalized).catch(() => {
                    // Ignore failed prewarm; normal demand rendering still handles it.
                }).finally(() => {
                    prewarmInFlight.delete(cacheKey);
                });
            });
        });
    }

    return {
        available: !!pdfjs,
        renderPageThumbnail,
        prewarmPageRotations,
        clearCache: () => {
            documentCache.clear();
            thumbnailCache.clear();
            thumbnailInFlight.clear();
            prewarmInFlight.clear();
        }
    };
})();

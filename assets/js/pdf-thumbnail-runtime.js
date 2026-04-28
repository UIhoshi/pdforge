/**
 * MANDATORY LOGIC GATE
 */

window.PdfThumbnailRuntime = (function () {
    const pdfjs = window.pdfjsLib || window['pdfjs-dist/build/pdf'];
    
    if (pdfjs) {
        // Point to the actual local worker file, even if we disable it
        pdfjs.GlobalWorkerOptions.workerSrc = 'assets/lib/pdfjs-legacy/build/pdf.worker.js';
    }

    const documentCache = new Map();

    async function getPdfDocument(file) {
        const cacheKey = [file.name, file.size].join(':');
        if (documentCache.has(cacheKey)) return documentCache.get(cacheKey);

        const data = new Uint8Array(await file.arrayBuffer());
        const loadingTask = pdfjs.getDocument({
            data: data,
            // ESSENTIAL FOR file://
            disableWorker: true,
            // Prevent it from hanging looking for fonts
            cMapUrl: 'assets/lib/pdfjs-legacy/cmaps/',
            cMapPacked: true,
            standardFontDataUrl: 'assets/lib/pdfjs-legacy/standard_fonts/',
            stopAtErrors: false,
            verbosity: 0
        });
        
        const documentPromise = loadingTask.promise;
        documentCache.set(cacheKey, documentPromise);
        return documentPromise;
    }

    async function renderPageThumbnail(file, pageNumber, canvas, options = {}) {
        if (!pdfjs) throw new Error('PDF.js missing');
        
        const context = canvas.getContext('2d', { alpha: false });
        
        // Initial feedback color
        context.fillStyle = "#fafafa";
        context.fillRect(0, 0, canvas.width || 100, canvas.height || 150);

        // --- TIMEOUT PROTECTION ---
        let timedOut = false;
        const timeout = setTimeout(() => {
            timedOut = true;
            console.warn('Thumbnail render timed out');
        }, 8000);

        try {
            const pdf = await getPdfDocument(file);
            if (timedOut) throw new Error('Timeout');

            const page = await pdf.getPage(pageNumber);
            const rotation = (options.rotation || 0) % 360;
            const viewport = page.getViewport({ scale: 0.25, rotation }); 
            
            canvas.width = Math.ceil(viewport.width);
            canvas.height = Math.ceil(viewport.height);

            context.fillStyle = "white";
            context.fillRect(0, 0, canvas.width, canvas.height);

            const renderTask = page.render({
                canvasContext: context,
                viewport: viewport,
                intent: 'display'
            });

            await renderTask.promise;
            clearTimeout(timeout);
            return true;
        } catch (e) {
            clearTimeout(timeout);
            console.error('Render failure:', e);
            throw e;
        }
    }

    return {
        available: !!pdfjs,
        renderPageThumbnail,
        clearCache: () => documentCache.clear()
    };
})();

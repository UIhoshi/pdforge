# Lessons

- **Worker Correlation**: Do not rely on a single global worker resolver; every worker request needs a unique ID.
- **Blob Lifecycle**: URL revocation is mandatory to prevent memory leaks in offline tools.
- **PDF.js file:// Hang**: Even with `disableWorker: true`, PDF.js can hang indefinitely in certain local environments. This might be due to font/CMap loading or specific Chromium security flags.
- **Fallback UI**: Always implement a timeout and a "Text-only Placeholder" fallback for heavy rendering tasks to prevent the UI from staying in a "Loading" state forever.
- **Legacy over Modern**: For `file://` compatibility, `pdfjs-legacy` is required as modern ES modules (`.mjs`) are often blocked by CORS.

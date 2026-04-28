# L3 Function Registry

## 📂 Visual Grid (`assets/js/ui.js`)
- `renderVisualGrid()`: Rerenders the CSS Grid with real PDF thumbnails.
- `handleGridZoom(event)`: Adjusts `--card-scale` via Ctrl+Wheel.

## 📂 Rendering Engine (`assets/js/pdf-thumbnail-runtime.js`)
- `PdfThumbnailRuntime.renderPage(file, pageNum, canvas)`: Async wrapper around PDF.js display API.
- `PdfThumbnailRuntime.init()`: Configures PDF.js for offline/file-protocol usage.

## 📂 Core Storage (`assets/js/core.js`)
- `AppState.pageMetadata`: Stores rotation and deletion flags per file/page.

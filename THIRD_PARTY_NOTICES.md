# THIRD_PARTY_NOTICES

This repository includes or depends on the following third-party open-source components for its current public baseline.

## Included / Vendored in repository

### PDF.js
- Project: PDF.js
- Upstream: https://github.com/mozilla/pdf.js
- Website: https://mozilla.github.io/pdf.js/
- License: Apache-2.0
- Usage in this project:
  - browser PDF preview
  - thumbnail rendering support
- Repository paths:
  - `assets/lib/pdfjs/`
  - `assets/lib/pdfjs-legacy/`

### pdf-lib
- Project: pdf-lib
- Upstream: https://github.com/Hopding/pdf-lib
- License: MIT
- Usage in this project:
  - lightweight PDF merge / split / page-copy processing
- Repository path:
  - `assets/lib/pdf-lib.min.js`

### fontkit
- Project: fontkit
- Upstream: https://github.com/foliojs/fontkit
- License: MIT
- Usage in this project:
  - vendored font helper used by the PDF processing stack
- Repository path:
  - `assets/lib/fontkit.umd.min.js`

## Build / Packaging dependencies

### Electron
- Project: Electron
- Upstream: https://github.com/electron/electron
- License: MIT
- Usage in this project:
  - Windows and Linux desktop shell/runtime
- Declared in:
  - `package.json`

### electron-builder
- Project: electron-builder
- Upstream: https://github.com/electron-userland/electron-builder
- License: MIT
- Usage in this project:
  - desktop packaging for Windows / Linux artifacts
- Declared in:
  - `package.json`

## Notes

- The current public shared frontend baseline does **not** include MuPDF.js.
- Password-protected source unlock and encrypted output writing are intentionally outside the current public web/LAN baseline.
- Please keep upstream license files and attribution requirements intact when updating vendored dependencies.

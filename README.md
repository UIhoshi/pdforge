<p align="center">
  <img src="https://img.shields.io/badge/Status-Lightweight-brightgreen" />
  <img src="https://img.shields.io/badge/Privacy-100%25_Offline-blue" />
  <img src="https://img.shields.io/badge/License-MIT-orange" />
</p>

<h1 align="center">Offline PDF Toolkit</h1>

<p align="center">
  <strong>Essential. Private. Fast.</strong><br>
  A zero-network PDF toolkit with the browser version as a first-class target and a runtime profile path for future desktop/server packaging.
</p>

---

## 💎 Value Proposition
This toolkit is designed for **locked-down intranet environments** where security and privacy are paramount. It refuses feature bloat in favor of a clean, deterministic experience.

- **100% Client-Side**: All processing happens in your browser's Web Worker. No data ever leaves your machine.
- **Zero Installation**: No Python/Node/Java required. Just open `index.html`.
- **Lightweight**: Minimalist UI, no frameworks, no external font fetching.

## 🚀 Quick Start
1. **Launch**: Double-click `index.html` in your browser.
2. **Merge**: Drag multiple PDFs into the drop zone, reorder them, and click "Process".
3. **Split**: Select "Split" mode, enter ranges (e.g., `1-3; 4-5`), and click "Process".

## 🛠️ Essential Features
- **Merge**: Combine multiple PDF files into one.
- **Split**: Break a PDF into multiple files based on page ranges.
- **Preview**: View generated results instantly before downloading.
- **i18n**: Full support for English, Chinese (简体中文), and Japanese (日本語).

## 🧩 Runtime Profiles
- The browser build remains a first-class target.
- Future EXE/Linux packaging should adapt preview behavior through `RUNTIME_PROFILE.md` instead of forking the PDF engine.
- Packaging-oriented integration notes live in `PACKAGING_NOTES.md`.
- The standardized runtime bootstrap entry is `assets/js/runtime-profile.js`, with `runtime.inject.example.html` as a packager-facing example.
- Ready-made preset files live in `assets/js/runtime-presets/`.

## 🛡️ Logic Entry
If you are an AI agent, you **MUST** read `AGENTS.md` before proceeding. This project follows the `AgentLogic_V6` framework.

---
*Built for privacy and simplicity.*

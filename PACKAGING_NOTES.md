# Packaging Notes

This project treats the browser/web version as a first-class target.
Packaging work must adapt runtime behavior through `window.__PDF_RUNTIME__` instead of forking PDF processing code.

## Web
- Default shell: `browser`
- Recommended preview strategy: `iframe`

## Windows EXE
- Inject a desktop runtime profile before `assets/js/core.js`
- Prefer `new_tab` or a native viewer handoff
- Keep worker output contract unchanged: raw PDF bytes

## Linux Client
- Prefer `new_tab` or external viewer integration
- Use runtime profile overrides instead of browser-name branching

## Linux Server
- Use `download_only` / headless output pathways
- No UI preview assumptions should enter the PDF processing layer

## Rule
Packaging layers may override preview strategy, shell metadata, or viewer availability.
They must not duplicate or fork merge/split/rotate/delete logic.

## Standard Injection Entry
- Default bootstrap file: `assets/js/runtime-profile.js`
- Example override snippet: `runtime.inject.example.html`
- Ready-made preset files: `assets/js/runtime-presets/web.js`, `windows-exe.js`, `linux-client.js`, `linux-server.js`

# L1 Status Blueprint

## Status
- Project type: confidential intranet PDF tool, fully offline, browser-based.
- Current Mode: Merge, Split.
- UI Enhancement: Added "Page Organizer" (Grid View) with Ctrl+Wheel scaling.
- Current Blockers: PDF.js thumbnail rendering hangs in "Loading..." under `file://` protocol in the user's environment.

## Blueprint (Essentialism & Anti-Bloat)
- **Visual Page Organizer**: Integrated as the primary structural tool.
- **Rendering Strategy**: 
  - Goal: Use PDF.js Legacy for local thumbnail generation.
  - Constraint: Must work without a web server.
  - Fallback: If rendering hangs > 10s, UI defaults to "Offline Mode" (Text placeholders).

## Current Risks
- **Rendering Deadlock**: PDF.js `renderTask.promise` appears to hang even with `disableWorker: true` and local `cMaps`. This prevents visual thumbnails from showing.
- **Protocol Limitation**: `file://` security policies are more restrictive than `http://`.

## History
- Phase 6: Planned "Essential+ Suite" (Rotation, Encryption, Atomic Split).
- Phase 7: Implemented Grid View UI and PDF.js Legacy integration (Partial Success - UI ready, Rendering blocked).

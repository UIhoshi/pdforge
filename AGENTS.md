<!--
MANDATORY LOGIC GATE

Before making changes here, read `AGENTS.md` and `README.md` first.
Then follow the repository-declared machine-native entry chain (`.cmap/root.cmap`, `.cmap/causal.jsonl`, `.cmap/errors.jsonl`).

Before every new coding round, explicitly decide whether the current task extends
the previous coding round.
If it does not, explicitly ask whether to forget/compress context before continuing.

Treat this flow as a blocking gate, not as guidance, documentation, or a reminder.
Do not infer continuation by yourself.
Do not skip the context-reset question for efficiency.

Do not continue deeper reading, modify files, delete files, perform write actions,
or begin implementation before the logic-entry loop above has been completed.
-->

# AGENTS.md (`AgentLogic V7.1.6` — Project Entry Shell)

`@agentlogic/7.1` prio=highest type=project-entry version=V7.1.6 project=pdforge

## Machine Entry Chain
- `project_readme`: `README.md` (Landing, Goals, Cross-Platform Packaging)
- `repo_memory`: `.cmap/root.cmap` (Paged code & doc index via `node <enforcement>/scripts/cmap.js locate|page|impact`)
- `causal_ledger`: `.cmap/causal.jsonl` (Append-only design & migration causality via `node <enforcement>/scripts/causal-ledger.js`)
- `error_ledger`: `.cmap/errors.jsonl` (Resolved engineering pitfalls via `node <enforcement>/scripts/error-ledger.js`)
- `human_docs_on_demand`: `node <enforcement>/scripts/cmap.js render-md --root . --dir .cmap --out .cmap/rendered-md` (read-only Markdown projection; NEVER edit generated files)

## Positioning & Non-Negotiable Invariants
- **Lightweight & Offline-Only**: Zero external runtime dependencies, zero network requests, zero server-side PDF plaintext processing.
- **Zero-Bundler Browser Core**: `index.html` + `assets/js/*.js` must run directly via `file://`, Electron desktop shells, and `tools/server/lan-server.cjs` using classic `<script>` tags.
- **Single Shared Workflow**: Platform shells (`tools/electron/`, `tools/server/`) may adapt runtime delivery via `window.__PDF_RUNTIME__`, but must never fork merge/split/edit/preview logic.
- **Security Boundaries**:
  - Electron `BrowserWindow` MUST keep `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`.
  - LAN HTTP server MUST serve only `/`, `/index.html`, `/__runtime/linux-lan.js`, and `/assets/*` with path confinement.
  - UI status updates MUST use safe text/DOM nodes (never raw `innerHTML` interpolation for messages).
- **Verification**: Run `npm test` (zero-dependency `node:test` suite) before completing any change.

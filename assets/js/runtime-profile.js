/**
 * MANDATORY LOGIC GATE
 *
 * Before making changes here, read `AGENTS.md` and `README.md` first.
 * Then follow the repository-declared logic entry chain (L1/L2/L3).
 *
 * This file standardizes runtime-profile injection for web, desktop packaging,
 * and future server-adjacent delivery targets.
 */
(function bootstrapRuntimeProfile(global) {
    if (global.__PDF_RUNTIME__ && global.__PDF_RUNTIME__.__standardized) {
        return;
    }

    const existing = global.__PDF_RUNTIME__ && typeof global.__PDF_RUNTIME__ === 'object'
        ? global.__PDF_RUNTIME__
        : {};

    global.__PDF_RUNTIME__ = {
        target: existing.target || 'web',
        shell: existing.shell || 'browser',
        platform: existing.platform || null,
        hasNativeViewer: !!existing.hasNativeViewer,
        supportsInlinePreview: existing.supportsInlinePreview !== false,
        supportsNewTabPreview: existing.supportsNewTabPreview !== false,
        preferredPreviewStrategy: existing.preferredPreviewStrategy || null,
        forceDownloadOnly: !!existing.forceDownloadOnly,
        isElectron: !!existing.isElectron,
        debugName: existing.debugName || 'standard-runtime',
        __standardized: true
    };
})(window);

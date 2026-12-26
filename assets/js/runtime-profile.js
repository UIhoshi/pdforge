/**
 * MANDATORY LOGIC GATE
 *
 * Read `AGENTS.md` and `README.md` before making changes here.
 * Before every new coding round, determine whether this task extends the previous round.
 * If not, explicitly ask whether to forget/compress context first.
 * This is a blocking gate; do not begin implementation before it is complete.
 *
 * Standardizes runtime-profile injection for web, desktop packaging,
 * and server-adjacent delivery targets.
 */
(function bootstrapRuntimeProfile(global) {
    function normalizePdfRuntimeProfile(rawProfile = {}) {
        const profile = rawProfile && typeof rawProfile === 'object' ? rawProfile : {};
        return {
            target: profile.target || 'web',
            shell: profile.shell || 'browser',
            platform: profile.platform || null,
            hasNativeViewer: !!profile.hasNativeViewer,
            supportsInlinePreview: profile.supportsInlinePreview !== false,
            supportsNewTabPreview: profile.supportsNewTabPreview !== false,
            preferredPreviewStrategy: profile.preferredPreviewStrategy || null,
            forceDownloadOnly: !!profile.forceDownloadOnly,
            isElectron: !!profile.isElectron,
            debugName: profile.debugName || null,
            __standardized: true
        };
    }

    if (global && typeof global === 'object') {
        global.normalizePdfRuntimeProfile = normalizePdfRuntimeProfile;
        const existing = global.__PDF_RUNTIME__ && typeof global.__PDF_RUNTIME__ === 'object'
            ? global.__PDF_RUNTIME__
            : null;
        if (!existing || !existing.__standardized) {
            const normalized = normalizePdfRuntimeProfile(existing || {});
            if (!existing) {
                normalized.debugName = normalized.debugName || 'standard-runtime';
            }
            const desc = Object.getOwnPropertyDescriptor(global, '__PDF_RUNTIME__');
            if (!desc || desc.writable || desc.set) {
                global.__PDF_RUNTIME__ = normalized;
            }
        }
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = { normalizePdfRuntimeProfile };
    }
})(typeof window !== 'undefined' ? window : globalThis);

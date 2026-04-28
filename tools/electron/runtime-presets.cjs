const PRESETS = Object.freeze({
    'windows-exe': {
        target: 'desktop',
        shell: 'electron',
        platform: 'windows',
        hasNativeViewer: true,
        supportsInlinePreview: true,
        supportsNewTabPreview: true,
        preferredPreviewStrategy: 'iframe',
        isElectron: true,
        debugName: 'electron:windows-exe'
    },
    'linux-client': {
        target: 'desktop',
        shell: 'electron',
        platform: 'linux',
        hasNativeViewer: true,
        supportsInlinePreview: false,
        supportsNewTabPreview: true,
        preferredPreviewStrategy: 'new_tab',
        isElectron: true,
        debugName: 'electron:linux-client'
    }
});

function getRuntimePreset(key) {
    return PRESETS[key] || PRESETS['windows-exe'];
}

module.exports = {
    PRESETS,
    getRuntimePreset
};

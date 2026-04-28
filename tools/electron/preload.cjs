/**
 * MANDATORY LOGIC GATE
 * Read AGENTS.md and README.md before changing electron bootstrap files.
 */
const fs = require('fs');
const path = require('path');
const { ipcRenderer } = require('electron');
const { getRuntimePreset } = require('./runtime-presets.cjs');

const presetKey = process.env.PDF_RUNTIME_PRESET || 'windows-exe';
const runtimePreset = getRuntimePreset(presetKey);

window.__PDF_RUNTIME__ = Object.assign({}, window.__PDF_RUNTIME__, runtimePreset);

function normalizeFilePayload(filePath) {
    const bytes = fs.readFileSync(filePath);
    return {
        path: filePath,
        name: path.basename(filePath),
        bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
    };
}

window.__PDF_DESKTOP_API__ = {
    async getLaunchFiles() {
        const paths = await ipcRenderer.invoke('desktop:get-launch-files');
        return Array.isArray(paths) ? paths.map(normalizeFilePayload) : [];
    },
    async getLocale() {
        return ipcRenderer.invoke('desktop:get-locale');
    },
    onOpenFiles(callback) {
        if (typeof callback !== 'function') return () => {};
        const listener = (_event, paths) => {
            const files = Array.isArray(paths) ? paths.map(normalizeFilePayload) : [];
            callback(files);
        };
        ipcRenderer.on('desktop-open-files', listener);
        return () => ipcRenderer.removeListener('desktop-open-files', listener);
    },
    async setDefaultPdfHandler() {
        return ipcRenderer.invoke('desktop:set-default-pdf');
    }
};

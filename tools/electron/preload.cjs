/**
 * MANDATORY LOGIC GATE
 *
 * Read `AGENTS.md` and `README.md` before making changes here.
 * Before every new coding round, determine whether this task extends the previous round.
 * If not, explicitly ask whether to forget/compress context first.
 * This is a blocking gate; do not begin implementation before it is complete.
 */
const { contextBridge, ipcRenderer } = require('electron');

const runtimePreset = ipcRenderer.sendSync('desktop:get-runtime-preset');

contextBridge.exposeInMainWorld('__PDF_RUNTIME__', runtimePreset);

contextBridge.exposeInMainWorld('__PDF_DESKTOP_API__', {
    async getLaunchFiles() {
        const files = await ipcRenderer.invoke('desktop:get-launch-files');
        return Array.isArray(files) ? files : [];
    },
    async getLocale() {
        return ipcRenderer.invoke('desktop:get-locale');
    },
    onOpenFiles(callback) {
        if (typeof callback !== 'function') return () => {};
        const listener = (_event, files) => {
            callback(Array.isArray(files) ? files : []);
        };
        ipcRenderer.on('desktop-open-files', listener);
        return () => ipcRenderer.removeListener('desktop-open-files', listener);
    },
    async setDefaultPdfHandler() {
        return ipcRenderer.invoke('desktop:set-default-pdf');
    }
});

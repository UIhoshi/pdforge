/**
 * MANDATORY LOGIC GATE
 *
 * Read `AGENTS.md` and `README.md` before making changes here.
 * Before every new coding round, determine whether this task extends the previous round.
 * If not, explicitly ask whether to forget/compress context first.
 * This is a blocking gate; do not begin implementation before it is complete.
 */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { app, BrowserWindow, ipcMain, shell } = require('electron');
const { getRuntimePreset } = require('./runtime-presets.cjs');

let mainWindow = null;
let pendingOpenFiles = [];

function isPdfPath(filePath) {
    return typeof filePath === 'string'
        && /\.pdf$/i.test(filePath)
        && fs.existsSync(filePath);
}

function collectPdfPaths(argv = []) {
    return argv.filter(isPdfPath);
}

function readPdfFilePayload(filePath) {
    if (!isPdfPath(filePath)) return null;
    const bytes = fs.readFileSync(filePath);
    return {
        path: filePath,
        name: path.basename(filePath),
        bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
    };
}

function readPdfFilePayloads(paths = []) {
    return paths.map(readPdfFilePayload).filter(Boolean);
}

function createMainWindow() {
    const win = new BrowserWindow({
        width: 1440,
        height: 940,
        minWidth: 1180,
        minHeight: 760,
        backgroundColor: '#2b2f35',
        autoHideMenuBar: true,
        title: 'Offline PDF Toolkit',
        webPreferences: {
            preload: path.join(__dirname, 'preload.cjs'),
            contextIsolation: true,
            sandbox: true,
            nodeIntegration: false,
            nativeWindowOpen: true
        }
    });

    win.loadFile(path.join(__dirname, '..', '..', 'index.html'));
    return win;
}

function openDefaultAppsFlow() {
    if (process.platform === 'win32') {
        shell.openExternal('ms-settings:defaultapps');
        return {
            ok: true,
            mode: 'system-settings'
        };
    }

    if (process.platform === 'linux') {
        const helpText = [
            'Linux 默认 PDF 打开方式通常由桌面环境控制。',
            '如需将本工具设为默认，请在你的桌面环境里把 .pdf 关联到当前应用，或在支持的环境中使用 xdg-mime/桌面设置完成关联。'
        ].join('\n');
        try {
            const child = spawn('xdg-open', ['settings://'], { stdio: 'ignore', detached: true });
            child.unref();
            return { ok: true, mode: 'best-effort', message: helpText };
        } catch {
            return { ok: false, mode: 'instruction-only', message: helpText };
        }
    }

    return {
        ok: false,
        mode: 'unsupported',
        message: '当前平台未实现自动跳转到默认应用设置。'
    };
}

const singleInstance = app.requestSingleInstanceLock();
if (!singleInstance) {
    app.quit();
} else {
    pendingOpenFiles = collectPdfPaths(process.argv.slice(1));

    app.on('second-instance', (_event, argv) => {
        const files = collectPdfPaths(argv.slice(1));
        if (files.length > 0) {
            if (mainWindow && !mainWindow.isDestroyed()) {
                const payloads = readPdfFilePayloads(files);
                if (payloads.length > 0) {
                    mainWindow.webContents.send('desktop-open-files', payloads);
                }
            } else {
                pendingOpenFiles = files.slice();
            }
        }
        if (mainWindow) {
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.focus();
        }
    });

    ipcMain.on('desktop:get-runtime-preset', (event) => {
        const presetKey = process.env.PDF_RUNTIME_PRESET || 'windows-exe';
        event.returnValue = getRuntimePreset(presetKey);
    });

    ipcMain.handle('desktop:get-launch-files', async () => {
        const files = pendingOpenFiles.splice(0, pendingOpenFiles.length);
        return readPdfFilePayloads(files);
    });
    ipcMain.handle('desktop:get-locale', async () => app.getLocale());
    ipcMain.handle('desktop:set-default-pdf', async () => openDefaultAppsFlow());

    app.whenReady().then(() => {
        mainWindow = createMainWindow();

        app.on('activate', () => {
            if (BrowserWindow.getAllWindows().length === 0) {
                mainWindow = createMainWindow();
            }
        });
    });
}

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

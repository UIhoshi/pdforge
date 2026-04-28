/**
 * MANDATORY LOGIC GATE
 * Read AGENTS.md and README.md before changing electron bootstrap files.
 */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { app, BrowserWindow, ipcMain, shell } = require('electron');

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
            contextIsolation: false,
            sandbox: false,
            nodeIntegration: false,
            nativeWindowOpen: true
        }
    });

    win.loadFile(path.join(__dirname, '..', '..', 'index.html'));
    win.webContents.on('did-finish-load', () => {
        if (pendingOpenFiles.length > 0) {
            win.webContents.send('desktop-open-files', pendingOpenFiles.slice());
        }
    });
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
            pendingOpenFiles = files.slice();
            if (mainWindow && !mainWindow.isDestroyed()) {
                mainWindow.webContents.send('desktop-open-files', files);
            }
        }
        if (mainWindow) {
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.focus();
        }
    });

    ipcMain.handle('desktop:get-launch-files', async () => pendingOpenFiles.slice());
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

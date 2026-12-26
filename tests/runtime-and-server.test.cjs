const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const vm = require('node:vm');

const { normalizePdfRuntimeProfile } = require('../assets/js/runtime-profile.js');
const { createLanServer } = require('../tools/server/lan-server.cjs');

const ROOT = path.resolve(__dirname, '..');

function loadCoreRuntimeHelpers(initialRuntime) {
    const coreCode = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'core.js'), 'utf8');
    const context = {
        window: {
            location: { href: 'http://localhost/index.html', protocol: 'http:' },
            normalizePdfRuntimeProfile,
            addEventListener: () => {}
        },
        navigator: { userAgent: 'Chrome/130.0.0.0', platform: 'Win32' },
        URL: class MockURL extends URL {
            static createObjectURL() { return 'blob:mock'; }
            static revokeObjectURL() {}
        },
        Blob: class MockBlob {},
        Worker: class MockWorker {
            postMessage() {}
        },
        PDF_WORKER_SOURCE: '/* mock */',
        i18n: { zh: {}, en: {} },
        document: { createElement: () => ({ click() {} }) }
    };
    if (initialRuntime) {
        Object.defineProperty(context.window, '__PDF_RUNTIME__', {
            value: Object.freeze(initialRuntime),
            writable: false,
            configurable: false
        });
    }
    context.globalThis = context;
    vm.createContext(context);
    vm.runInContext(coreCode, context);
    return context;
}

function request(url) {
    return new Promise((resolve, reject) => {
        http.get(url, (res) => {
            const chunks = [];
            res.on('data', (chunk) => chunks.push(chunk));
            res.on('end', () => {
                resolve({
                    status: res.statusCode,
                    headers: res.headers,
                    body: Buffer.concat(chunks).toString('utf8')
                });
            });
        }).on('error', reject);
    });
}

test('runtime-profile safely handles frozen contextBridge __PDF_RUNTIME__', () => {
    const runtimeScript = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'runtime-profile.js'), 'utf8');
    const win = {};
    Object.defineProperty(win, '__PDF_RUNTIME__', {
        value: Object.freeze({ target: 'desktop', isElectron: true, __standardized: true }),
        writable: false,
        configurable: false
    });
    const ctx = { window: win, globalThis: win };
    vm.createContext(ctx);
    assert.doesNotThrow(() => vm.runInContext(runtimeScript, ctx));
    assert.equal(typeof win.normalizePdfRuntimeProfile, 'function');
});

test('choosePreviewStrategy routes Electron, Linux client, WebKit, and download_only accurately', () => {
    const core = loadCoreRuntimeHelpers({
        target: 'desktop',
        shell: 'electron',
        platform: 'windows',
        supportsInlinePreview: true,
        supportsNewTabPreview: true,
        preferredPreviewStrategy: 'iframe',
        isElectron: true
    });

    const detected = core.detectRuntime();
    assert.equal(core.choosePreviewStrategy(detected), 'iframe');

    assert.equal(core.choosePreviewStrategy({
        supportsBlobUrl: true,
        isElectron: false,
        engine: 'webkit',
        runtimeProfile: normalizePdfRuntimeProfile({})
    }), 'new_tab');

    assert.equal(core.choosePreviewStrategy({
        supportsBlobUrl: true,
        isElectron: false,
        engine: 'chromium',
        runtimeProfile: normalizePdfRuntimeProfile({ forceDownloadOnly: true })
    }), 'download_only');
});

test('LAN server serves allowed routes and blocks path traversal / non-asset files', async () => {
    const server = createLanServer({ root: ROOT });
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    const base = `http://127.0.0.1:${port}`;

    try {
        const indexRes = await request(`${base}/`);
        assert.equal(indexRes.status, 200);
        assert.match(indexRes.body, /<script src="\/__runtime\/linux-lan\.js"><\/script>/);

        const presetRes = await request(`${base}/__runtime/linux-lan.js`);
        assert.equal(presetRes.status, 200);
        assert.match(presetRes.body, /preset:linux-lan/);

        const assetRes = await request(`${base}/assets/js/core.js`);
        assert.equal(assetRes.status, 200);
        assert.match(assetRes.body, /AppState/);

        const pkgRes = await request(`${base}/package.json`);
        assert.equal(pkgRes.status, 403);

        const serverFileRes = await request(`${base}/tools/server/lan-server.cjs`);
        assert.equal(serverFileRes.status, 403);

        const traversalRes = await request(`${base}/assets/../../package.json`);
        assert.equal(traversalRes.status, 403);

        const badUrlRes = await request(`${base}/%E0%A4%A`);
        assert.equal(badUrlRes.status, 400);

        const stillAlive = await request(`${base}/`);
        assert.equal(stillAlive.status, 200);
    } finally {
        await new Promise((resolve) => server.close(resolve));
    }
});

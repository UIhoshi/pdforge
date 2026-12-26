const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');

test('index.html loads all local scripts in valid dependency order', () => {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const srcs = Array.from(html.matchAll(/<script\s+src="([^"]+)"/g)).map((m) => m[1]);

    assert.ok(srcs.length >= 10);
    for (const rel of srcs) {
        assert.equal(fs.existsSync(path.join(ROOT, rel)), true, `Missing script referenced by index.html: ${rel}`);
    }

    const idxOf = (name) => srcs.indexOf(name);
    assert.ok(idxOf('assets/js/runtime-profile.js') < idxOf('assets/js/core.js'));
    assert.ok(idxOf('assets/js/page-expressions.js') < idxOf('assets/js/thumbnail-grid.js'));
    assert.ok(idxOf('assets/js/core.js') < idxOf('assets/js/preview-controller.js'));
    assert.ok(idxOf('assets/js/preview-controller.js') < idxOf('assets/js/ui.js'));
    assert.ok(idxOf('assets/js/thumbnail-grid.js') < idxOf('assets/js/ui.js'));
});

test('UI.setStatus escapes HTML payloads instead of injecting raw innerHTML', async () => {
    const uiCode = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'ui.js'), 'utf8');
    const statusEl = {
        children: [],
        _textContent: '',
        set textContent(val) {
            this._textContent = val;
            this.children = [];
        },
        get textContent() {
            return this._textContent;
        },
        appendChild(node) {
            this.children.push(node);
        }
    };
    const previewBtn = { disabled: false };
    const downloadBtn = { disabled: false };
    const addBtn = { disabled: false };
    const openTabBtn = { disabled: true };

    const elements = new Map([
        ['status', statusEl],
        ['ui-previewBtn', previewBtn],
        ['ui-downloadBtn', downloadBtn],
        ['ui-addBtn', addBtn],
        ['ui-openTabBtn', openTabBtn]
    ]);

    const makeEl = () => ({
        style: {},
        classList: { toggle() {}, add() {}, remove() {} },
        addEventListener() {},
        querySelectorAll() { return []; },
        contains() { return false; }
    });

    const mockDocument = {
        getElementById: (id) => elements.get(id) || makeEl(),
        querySelector: () => makeEl(),
        createElement: (tag) => ({ tagName: tag.toUpperCase(), className: '' }),
        createTextNode: (text) => ({ nodeType: 3, textContent: text })
    };

    const ctx = {
        console,
        document: mockDocument,
        navigator: { language: 'en' },
        localStorage: { getItem: () => null, setItem: () => {} },
        AppState: {
            currentMode: 'merge',
            currentLang: 'en',
            activePreview: { kind: 'empty' },
            fileQueue: [],
            splitResults: [],
            lang: { title: 'Test' }
        },
        PreviewController: {
            updatePreviewStrategyBanner() {},
            updateResultBar() {},
            resetPreview() {},
            presentPreview() {},
            presentSourcePreview() {}
        },
        ThumbnailGrid: { renderPlaceholderGrid() {}, hideGridContextMenu() {} },
        detectRuntime: () => ({ isElectron: false }),
        choosePreviewStrategy: () => 'iframe',
        fetchPdfEngineInfo: async () => {},
        syncDesktopDefaultPromptVisibility: () => {},
        handlePlaceholderGridWheel: () => {}
    };
    ctx.window = {
        PreviewController: ctx.PreviewController,
        ThumbnailGrid: ctx.ThumbnailGrid,
        addEventListener: () => {}
    };
    ctx.globalThis = ctx;

    vm.createContext(ctx);
    vm.runInContext(uiCode, ctx);

    const payload = '<img src=x onerror=alert(1)>';
    const uiObj = vm.runInContext('UI', ctx);
    uiObj.setStatus(payload, true);
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(statusEl.children.length, 2);
    assert.equal(statusEl.children[0].className, 'spinner');
    assert.equal(statusEl.children[1].textContent, ` ${payload}`);
});

test('Electron main and preload enforce contextIsolation, sandbox, and contextBridge', () => {
    const mainSrc = fs.readFileSync(path.join(ROOT, 'tools', 'electron', 'main.cjs'), 'utf8');
    const preloadSrc = fs.readFileSync(path.join(ROOT, 'tools', 'electron', 'preload.cjs'), 'utf8');

    assert.match(mainSrc, /contextIsolation:\s*true/);
    assert.match(mainSrc, /sandbox:\s*true/);
    assert.match(mainSrc, /nodeIntegration:\s*false/);

    assert.match(preloadSrc, /contextBridge\.exposeInMainWorld\('__PDF_RUNTIME__'/);
    assert.match(preloadSrc, /contextBridge\.exposeInMainWorld\('__PDF_DESKTOP_API__'/);
    assert.equal(/require\(['"]fs['"]\)/.test(preloadSrc), false);
});

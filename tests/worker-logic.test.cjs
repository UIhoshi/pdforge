const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');

function loadWorkerHarness() {
    const pdfLibCode = fs.readFileSync(path.join(ROOT, 'assets', 'lib', 'pdf-lib.min.js'), 'utf8');
    const workerBootstrapCode = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'workers', 'pdf.worker.js'), 'utf8');

    const outerContext = { globalThis: {} };
    vm.runInNewContext(workerBootstrapCode, outerContext);
    const workerSource = outerContext.globalThis.PDF_WORKER_SOURCE.replace('__PDF_LIB_URL__', 'pdf-lib.min.js');

    const pending = new Map();
    let seq = 0;

    const workerContext = {
        console,
        setTimeout,
        clearTimeout,
        importScripts: () => {
            vm.runInContext(pdfLibCode, workerContext);
        },
        postMessage: (msg) => {
            const resolver = pending.get(msg.requestId);
            if (!resolver) return;
            pending.delete(msg.requestId);
            if (msg.type === 'ERROR') {
                resolver({ error: msg.payload });
                return;
            }
            resolver(msg.payload);
        }
    };
    workerContext.self = workerContext;
    workerContext.globalThis = workerContext;

    vm.createContext(workerContext);
    vm.runInContext(workerSource, workerContext);

    function send(type, payload = {}) {
        const requestId = `test_req_${++seq}`;
        return new Promise((resolve) => {
            pending.set(requestId, resolve);
            workerContext.onmessage({ data: { type, payload, requestId } });
        });
    }

    return { send, PDFLib: workerContext.PDFLib, workerContext };
}

async function makePdfBytes(workerContext, widths) {
    return vm.runInContext(`(async () => {
        const doc = await PDFLib.PDFDocument.create();
        for (const w of ${JSON.stringify(widths)}) {
            doc.addPage([w, 400]);
        }
        const bytes = await doc.save();
        return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    })()`, workerContext);
}

test('worker GET_ENGINE_INFO reports lightweight pdf-lib baseline', async () => {
    const { send } = loadWorkerHarness();
    const info = await send('GET_ENGINE_INFO');
    assert.equal(info.key, 'pdf-lib-browser');
    assert.equal(info.name, 'pdf-lib');
    assert.equal(info.supportsSourcePasswords, false);
    assert.equal(info.supportsOutputPasswords, false);
});

test('worker merges, reorders, rotates, and applies bounded deletePages', async () => {
    const { send, PDFLib, workerContext } = loadWorkerHarness();
    const bufA = await makePdfBytes(workerContext, [100, 200, 300]);
    const bufB = await makePdfBytes(workerContext, [400, 500]);

    const added = await send('ADD_FILES', {
        files: [
            { id: 'fA', name: 'a.pdf', buffer: bufA },
            { id: 'fB', name: 'b.pdf', buffer: bufB }
        ]
    });
    assert.equal(added.length, 2);
    assert.equal(added[0].pages, 3);
    assert.equal(added[1].pages, 2);

    // Reorder pageOrderMap and delete huge upper bound "2-999999" (must clamp to each file's real page count!)
    const merged = await send('PROCESS', {
        mode: 'merge',
        deletePages: '2-999999',
        excludedPageKeys: [],
        pageOrderMap: [
            { fileId: 'fB', pageIndex: 0 },
            { fileId: 'fA', pageIndex: 0 }
        ],
        rotateMap: { 'fB:0': 90 },
        fileName: 'merged.pdf'
    });

    assert.equal(merged.length, 1);
    assert.equal(merged[0].fileName, 'merged.pdf');

    const outDoc = await PDFLib.PDFDocument.load(merged[0].bytes);
    const pages = outDoc.getPages();
    assert.equal(pages.length, 2);
    assert.equal(pages[0].getWidth(), 400);
    assert.equal(pages[0].getRotation().angle, 90);
    assert.equal(pages[1].getWidth(), 100);
    assert.equal(pages[1].getRotation().angle, 0);
});

test('worker splits multi-group ranges with exclusions and rejects invalid input', async () => {
    const { send, PDFLib, workerContext } = loadWorkerHarness();
    const buf = await makePdfBytes(workerContext, [110, 220, 330, 440]);

    await send('ADD_FILES', {
        files: [{ id: 'f1', name: 'src.pdf', buffer: buf }]
    });

    const splitRes = await send('PROCESS', {
        mode: 'split',
        rangeStr: '1-2; 3',
        deletePages: '2',
        excludedPageKeys: [],
        pageOrderMap: [],
        rotateMap: {},
        fileName: 'unused.pdf'
    });

    assert.equal(splitRes.length, 2);
    const doc1 = await PDFLib.PDFDocument.load(splitRes[0].bytes);
    const doc2 = await PDFLib.PDFDocument.load(splitRes[1].bytes);
    assert.deepEqual(Array.from(doc1.getPages(), (p) => p.getWidth()), [110, 330]);
    assert.deepEqual(Array.from(doc2.getPages(), (p) => p.getWidth()), [440]);

    const invalidRes = await send('PROCESS', {
        mode: 'split',
        rangeStr: 'abc',
        deletePages: '',
        excludedPageKeys: [],
        pageOrderMap: [],
        rotateMap: {},
        fileName: 'unused.pdf'
    });
    assert.ok(invalidRes.error);
});

test('worker rejects encrypted source PDFs with clear public baseline message', async () => {
    const { send, PDFLib } = loadWorkerHarness();
    const origLoad = PDFLib.PDFDocument.load;
    PDFLib.PDFDocument.load = async () => {
        throw new Error('Input document to PDFDocument.load is encrypted.');
    };
    try {
        const res = await send('ADD_FILES', {
            files: [{ id: 'enc', name: 'locked.pdf', buffer: new ArrayBuffer(8) }]
        });
        assert.match(res.error, /Password-protected source PDFs are not supported/);
    } finally {
        PDFLib.PDFDocument.load = origLoad;
    }
});

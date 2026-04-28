/**
 * MANDATORY LOGIC GATE
 * 
 * Before making changes here, read `AGENTS.md` and `README.md` first.
 * Then follow the repository-declared logic entry chain (L1/L2/L3).
 *
 * This is a LIGHTWEIGHT tool. Do not introduce external dependencies or 
 * complex features without explicit L1-level architectural approval.
 *
 * Do not start implementation before the startup loop is complete.
 */

/**
 * Core PDF Processing & State Management (Worker-based)
 */

const AppState = {
    fileQueue: [],
    currentMode: 'merge',
    currentLang: 'zh',
    splitResults: [],
    activeObjectUrls: new Set(),
    sourcePreviewUrls: new Map(),
    sourcePreviewFiles: new Map(),
    activePreview: {
        kind: 'empty',
        sourceFileId: null,
        resultIndex: 0
    },
    draggedIdx: null,
    isInternalDragging: false,
    runtime: null,
    previewStrategy: 'iframe',
    lastPreviewIndex: 0,
    placeholderGridEnabled: false,
    placeholderDescriptors: [],
    selectedPlaceholderKeys: [],
    placeholderSelectionAnchorKey: null,
    placeholderCardScale: 1,
    placeholderDraggedKey: null,
    placeholderDragTargetKey: null,
    pageOrderMap: [],
    excludedPageKeys: [],
    deletedPageKeyHistory: [],
    pageRotationMap: {},
    inputPasswordsByFileId: {},
    outputSecurity: {
        openPassword: ''
    },
    pdfEngineInfo: {
        key: 'mupdfjs-browser-wasm-candidate',
        name: 'mupdf.js',
        mode: 'browser-wasm',
        transport: 'wasm-classic-inline',
        intendedRole: 'password-capable-candidate',
        status: 'mupdfjs-file-compatible-candidate',
        isExperimental: true,
        supportsSourcePasswords: true,
        supportsOutputPasswords: true
    },
    availablePdfEngines: [],

    get lang() {
        return i18n[this.currentLang];
    }
};


function normalizeRuntimeProfile(rawProfile = {}) {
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
        debugName: profile.debugName || null
    };
}

function detectRuntime() {
    const ua = navigator.userAgent || '';
    const protocol = window.location.protocol || '';
    const runtimeProfile = normalizeRuntimeProfile(window.__PDF_RUNTIME__ || {});
    const brands = navigator.userAgentData && Array.isArray(navigator.userAgentData.brands)
        ? navigator.userAgentData.brands.map(function (item) { return item.brand; }).join(' ')
        : '';

    const isWebKit = /Safari\//.test(ua) && !/Chrome\//.test(ua) && !/Chromium\//.test(ua) && !/Edg\//.test(ua);
    const isFirefox = /Firefox\//.test(ua);
    const isChromium = /Chrome\//.test(ua) || /Chromium\//.test(ua) || /Edg\//.test(ua) || /Brave/i.test(brands);
    const isFileProtocol = protocol === 'file:';
    const isLinux = /Linux/i.test(navigator.platform || ua);
    const isWindows = /Win/i.test(navigator.platform || ua);
    const isMac = /Mac/i.test(navigator.platform || ua);
    const isElectron = /Electron\//.test(ua) || runtimeProfile.isElectron;
    const supportsWorker = typeof Worker !== 'undefined';
    const supportsBlobUrl = typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function';

    let engine = 'unknown';
    if (isChromium) engine = 'chromium';
    else if (isFirefox) engine = 'firefox';
    else if (isWebKit) engine = 'webkit';

    return {
        engine,
        protocol,
        isFileProtocol,
        isLinux,
        isWindows,
        isMac,
        isElectron,
        supportsWorker,
        supportsBlobUrl,
        runtimeProfile,
        preferredPreviewStrategy: runtimeProfile.preferredPreviewStrategy || null
    };
}

function choosePreviewStrategy(runtime) {
    if (!runtime || !runtime.supportsBlobUrl) {
        return 'download_only';
    }

    const profile = runtime.runtimeProfile || normalizeRuntimeProfile();

    if (profile.forceDownloadOnly || !profile.supportsInlinePreview && !profile.supportsNewTabPreview) {
        return 'download_only';
    }

    if (runtime.isElectron) {
        if (profile.supportsInlinePreview !== false) {
            return 'iframe';
        }
        if (profile.supportsNewTabPreview) {
            return 'new_tab';
        }
    }

    if (runtime.preferredPreviewStrategy) {
        return runtime.preferredPreviewStrategy;
    }

    if (profile.hasNativeViewer && profile.supportsInlinePreview === false) {
        return 'new_tab';
    }

    if (!profile.supportsInlinePreview && profile.supportsNewTabPreview) {
        return 'new_tab';
    }

    if (runtime.engine === 'webkit') {
        return 'new_tab';
    }

    if (runtime.isFileProtocol && runtime.engine === 'unknown') {
        return 'new_tab';
    }

    return 'iframe';
}

function getPreviewStrategyMeta() {
    const runtime = AppState.runtime || detectRuntime();
    const strategy = AppState.previewStrategy || choosePreviewStrategy(runtime);
    return { runtime, strategy };
}

function triggerDownloadForResult(result) {
    const a = document.createElement('a');
    a.href = result.url;
    a.download = result.fileName;
    a.click();
}

function createPdfWorker() {
    if (typeof PDF_WORKER_SOURCE !== 'string' || !PDF_WORKER_SOURCE) {
        throw new Error('PDF worker source is not available.');
    }

    const pdfLibUrl = new URL('assets/lib/pdf-lib.min.js', window.location.href).href;
    const passwordEngineAdapterUrl = new URL('assets/lib/password-engine/mupdfjs-adapter.js', window.location.href).href;
    const passwordEngineClassicRuntimeUrl = new URL('assets/lib/password-engine/mupdf.browser-classic.js', window.location.href).href;
    const passwordEngineClassicWasmUrl = new URL('assets/lib/password-engine/mupdf-wasm.browser-classic.js', window.location.href).href;
    const passwordEngineInlineBinaryUrl = new URL('assets/lib/password-engine/mupdf-wasm.binary-inline.js', window.location.href).href;
    const workerSource = PDF_WORKER_SOURCE
        .replace('__PDF_LIB_URL__', pdfLibUrl)
        .replace('__PASSWORD_ENGINE_ADAPTER_URL__', passwordEngineAdapterUrl)
        .replace('__PASSWORD_ENGINE_CLASSIC_RUNTIME_URL__', passwordEngineClassicRuntimeUrl)
        .replace('__PASSWORD_ENGINE_CLASSIC_WASM_URL__', passwordEngineClassicWasmUrl)
        .replace('__PASSWORD_ENGINE_INLINE_BINARY_URL__', passwordEngineInlineBinaryUrl);
    const workerBlob = new Blob([workerSource], { type: 'application/javascript' });
    const workerUrl = URL.createObjectURL(workerBlob);
    const worker = new Worker(workerUrl);
    URL.revokeObjectURL(workerUrl);
    return worker;
}

const pdfWorker = createPdfWorker();

let workerRequestSeq = 0;
const pendingWorkerRequests = new Map();

pdfWorker.onmessage = (e) => {
    const { type, payload, requestId } = e.data;
    if (!requestId || !pendingWorkerRequests.has(requestId)) {
        return;
    }

    const { resolve } = pendingWorkerRequests.get(requestId);
    pendingWorkerRequests.delete(requestId);

    if (type.endsWith('_SUCCESS')) {
        resolve(payload);
        return;
    }

    if (type === 'ERROR') {
        resolve({ error: payload });
    }
};

function sendWorkerRequest(type, payload, transferables = []) {
    return new Promise((resolve) => {
        const requestId = `req_${Date.now()}_${++workerRequestSeq}`;
        pendingWorkerRequests.set(requestId, { resolve });
        pdfWorker.postMessage({ type, payload, requestId }, transferables);
    });
}

function releaseActiveObjectUrls() {
    AppState.activeObjectUrls.forEach((url) => URL.revokeObjectURL(url));
    AppState.activeObjectUrls.clear();
}

function releaseSourcePreviewUrls() {
    AppState.sourcePreviewUrls.forEach((url) => URL.revokeObjectURL(url));
    AppState.sourcePreviewUrls.clear();
    AppState.sourcePreviewFiles.clear();
}

function materializeResultUrls(results = [], trackUrls = true) {
    return results.map((result) => {
        if (!result) return result;
        if (result.url) {
            if (trackUrls) AppState.activeObjectUrls.add(result.url);
            return result;
        }

        const blob = new Blob([result.bytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        if (trackUrls) AppState.activeObjectUrls.add(url);
        return { ...result, url };
    });
}

function revokeMaterializedResultUrls(results = []) {
    results.forEach((result) => {
        if (result && result.url) {
            URL.revokeObjectURL(result.url);
        }
    });
}

function setSplitResults(results = []) {
    releaseActiveObjectUrls();
    AppState.splitResults = materializeResultUrls(results, true);
}

function clearSplitResults() {
    setSplitResults([]);
}

function getSourcePreviewFile(fileEntry) {
    if (!fileEntry) return null;
    if (AppState.sourcePreviewFiles.has(fileEntry.id)) {
        return AppState.sourcePreviewFiles.get(fileEntry.id);
    }
    return fileEntry.fileRef || null;
}

function getSourcePreviewUrl(fileEntry) {
    const previewFile = getSourcePreviewFile(fileEntry);
    if (!previewFile) return '';
    if (AppState.sourcePreviewUrls.has(fileEntry.id)) {
        return AppState.sourcePreviewUrls.get(fileEntry.id);
    }
    const url = URL.createObjectURL(previewFile);
    AppState.sourcePreviewUrls.set(fileEntry.id, url);
    return url;
}

async function addFilesToQueue(files, onProgress, onError) {
    const filesToProcess = [];

    for (const file of files) {
        if (file.type !== 'application/pdf') continue;
        const buffer = await file.arrayBuffer();
        filesToProcess.push({
            id: `${Date.now()}_${Math.random().toString(16).slice(2)}`,
            name: file.name,
            buffer,
            originalFile: file
        });
    }

    if (filesToProcess.length === 0) return;
    if (onProgress) onProgress(AppState.lang.statusProcessing);

    const buffers = filesToProcess.map((file) => file.buffer);
    const result = await sendWorkerRequest('ADD_FILES', { files: filesToProcess }, buffers);

    if (result.error) {
        if (onError) onError(result.error);
        return;
    }

    const queueEntries = result.map((entry) => {
        const matched = filesToProcess.find((file) => file.id === entry.id);
        return {
            ...entry,
            fileRef: matched ? matched.originalFile : null
        };
    });

    AppState.fileQueue.push(...queueEntries);
    return queueEntries;
}

async function removeFileFromQueue(idx) {
    const file = AppState.fileQueue[idx];
    if (!file) return;

    const result = await sendWorkerRequest('REMOVE_FILE', { id: file.id });
    if (result.error) return;

    AppState.fileQueue.splice(idx, 1);
    const previewUrl = AppState.sourcePreviewUrls.get(file.id);
    if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        AppState.sourcePreviewUrls.delete(file.id);
    }
    AppState.sourcePreviewFiles.delete(file.id);
    delete AppState.inputPasswordsByFileId[file.id];
    if (AppState.fileQueue.length === 0) {
        clearSplitResults();
    }
}

async function reorderFiles(fromIdx, toIdx) {
    const temp = AppState.fileQueue.splice(fromIdx, 1)[0];
    AppState.fileQueue.splice(toIdx, 0, temp);

    const result = await sendWorkerRequest('REORDER_FILES', {
        ids: AppState.fileQueue.map((file) => file.id)
    });

    if (result.error) {
        throw new Error(result.error);
    }
}

async function unlockSourceFile(fileId, password) {
    const result = await sendWorkerRequest('UNLOCK_FILE', {
        fileId: fileId,
        password: password || ''
    });

    if (result && result.error) {
        throw new Error(result.error);
    }

    const queueIndex = AppState.fileQueue.findIndex(function (file) {
        return file.id === fileId;
    });
    if (queueIndex >= 0 && result && result.id) {
        AppState.fileQueue[queueIndex] = {
            ...AppState.fileQueue[queueIndex],
            ...result
        };
        if (password) {
            AppState.inputPasswordsByFileId[fileId] = password;
        }
        if (result.previewBytes) {
            const oldUrl = AppState.sourcePreviewUrls.get(fileId);
            if (oldUrl) {
                URL.revokeObjectURL(oldUrl);
            }
            const previewBlob = new Blob([result.previewBytes], { type: 'application/pdf' });
            AppState.sourcePreviewFiles.set(fileId, previewBlob);
            const previewUrl = URL.createObjectURL(previewBlob);
            AppState.sourcePreviewUrls.set(fileId, previewUrl);
        }
    }

    return result;
}

async function processPDF(isDownload, options = {}) {
    const {
        rangeStr,
        deletePagesStr = '',
        excludedPageKeys = [],
        outputSecurity = {},
        pageOrderMap = [],
        rotateMap = {},
        promptRename,
        persistResults = true
    } = options;
    if (AppState.fileQueue.length === 0) return;

    let finalName = 'combined.pdf';
    let effectiveRangeStr = rangeStr;

    if (AppState.currentMode === 'merge' && isDownload) {
        const userInput = promptRename();
        if (userInput === null) return { cancelled: true };
        finalName = userInput.toLowerCase().endsWith('.pdf') ? userInput : `${userInput}.pdf`;
    }

    if (AppState.currentMode === 'merge') {
        effectiveRangeStr = '';
    }

    const result = await sendWorkerRequest('PROCESS', {
        mode: AppState.currentMode,
        rangeStr: effectiveRangeStr,
        deletePages: deletePagesStr,
        excludedPageKeys,
        inputPasswordsByFileId: AppState.inputPasswordsByFileId,
        outputSecurity,
        pageOrderMap,
        rotateMap,
        fileName: finalName
    });

    if (result && result.error) {
        return { success: false, error: result.error };
    }

    if (persistResults) {
        setSplitResults(result);
        return { success: true, results: AppState.splitResults };
    }

    return {
        success: true,
        results: materializeResultUrls(result, false)
    };
}

function hasLockedFilesInQueue() {
    return AppState.fileQueue.some(function (file) {
        return !!file.needsPassword;
    });
}

async function fetchPdfEngineInfo() {
    const result = await sendWorkerRequest('GET_ENGINE_INFO', {});
    if (result && !result.error && result.name) {
        AppState.pdfEngineInfo = {
            key: result.key || result.activeEngineKey || 'pdf-lib-browser',
            name: result.name,
            mode: result.mode || 'browser-js',
            transport: result.transport || 'unknown',
            intendedRole: result.intendedRole || 'unknown',
            status: result.status || 'unknown',
            isExperimental: !!result.isExperimental,
            supportsSourcePasswords: !!result.supportsSourcePasswords,
            supportsOutputPasswords: !!result.supportsOutputPasswords
        };
        AppState.availablePdfEngines = Array.isArray(result.availableEngines)
            ? result.availableEngines.slice()
            : [];
    }
}

async function setActivePdfEngine(engineKey) {
    const result = await sendWorkerRequest('SET_ENGINE', {
        engineKey: engineKey
    });
    if (result && result.error) {
        throw new Error(result.error);
    }
    if (result && result.name) {
        AppState.pdfEngineInfo = {
            key: result.key || result.activeEngineKey || engineKey,
            name: result.name,
            mode: result.mode || 'browser-js',
            transport: result.transport || 'unknown',
            intendedRole: result.intendedRole || 'unknown',
            status: result.status || 'unknown',
            isExperimental: !!result.isExperimental,
            supportsSourcePasswords: !!result.supportsSourcePasswords,
            supportsOutputPasswords: !!result.supportsOutputPasswords
        };
        AppState.availablePdfEngines = Array.isArray(result.availableEngines)
            ? result.availableEngines.slice()
            : [];
    }
    return AppState.pdfEngineInfo;
}

window.addEventListener('beforeunload', () => {
    releaseActiveObjectUrls();
    releaseSourcePreviewUrls();
});

/**
 * MANDATORY LOGIC GATE
 *
 * Read `AGENTS.md` and `README.md` before making changes here.
 * Before every new coding round, determine whether this task extends the previous round.
 * If not, explicitly ask whether to forget/compress context first.
 * This is a blocking gate; do not begin implementation before it is complete.
 *
 * This is a LIGHTWEIGHT tool. Do not introduce external dependencies or
 * complex features without explicit architectural approval.
 */

/**
 * UI & DOM Bootstrap, Queue Management & File Import
 */

const UI = {
    overlay: document.getElementById('drop-zone-overlay'),
    fileList: document.getElementById('fileList'),
    desktopDefaultPrompt: document.getElementById('desktopDefaultPrompt'),
    defaultPromptTitle: document.getElementById('ui-defaultPromptTitle'),
    defaultPromptBody: document.getElementById('ui-defaultPromptBody'),
    defaultPromptLaterBtn: document.getElementById('ui-defaultPromptLaterBtn'),
    defaultPromptActionBtn: document.getElementById('ui-defaultPromptActionBtn'),
    modeInstruction: document.getElementById('modeInstruction'),
    advancedHint: document.getElementById('advancedHint'),
    tabMerge: document.getElementById('tabMerge'),
    tabSplit: document.getElementById('tabSplit'),
    rangeControlGroup: document.getElementById('rangeControlGroup'),
    rangeInput: document.getElementById('rangeInput'),
    deletePagesInput: document.getElementById('deletePagesInput'),
    status: document.getElementById('status'),
    openTabBtn: document.getElementById('ui-openTabBtn'),
    previewStatusBanner: document.getElementById('previewStatusBanner'),
    resultBar: document.getElementById('resultBar'),
    pdfPreview: document.getElementById('pdfPreview'),
    emptyHint: document.getElementById('emptyHint'),
    previewArea: document.querySelector('.preview-area'),
    gridShell: document.getElementById('thumbStripShell'),
    gridToggleBtn: document.getElementById('ui-toggleThumbStripBtn'),
    gridActionGroup: document.getElementById('thumbStripActionGroup'),
    gridSelectionSummary: document.getElementById('thumbStripSelectionSummary'),
    gridHint: document.getElementById('thumbStripHint'),
    grid: document.getElementById('thumbStrip'),
    gridContextMenu: document.getElementById('thumbStripContextMenu'),

    updateAll() {
        const lang = AppState.lang;
        document.title = lang.title;
        document.getElementById('ui-title').innerText = lang.title;
        document.getElementById('ui-addBtn').innerText = lang.addBtn;
        this.defaultPromptTitle.innerText = lang.defaultPromptTitle;
        this.defaultPromptBody.innerText = lang.defaultPromptBody;
        this.defaultPromptLaterBtn.innerText = lang.defaultPromptLater;
        this.defaultPromptActionBtn.innerText = lang.defaultPromptAction;
        this.tabMerge.innerText = lang.merge;
        this.tabSplit.innerText = lang.split;
        document.getElementById('ui-rangeLabel').innerText = lang.rangeLabel;
        document.getElementById('ui-previewBtn').innerText = lang.previewBtn;
        document.getElementById('ui-downloadBtn').innerText = lang.downloadBtn;
        document.getElementById('ui-openTabBtn').innerText = lang.openTabBtn;
        document.getElementById('ui-deleteLabel').innerText = lang.deleteLabel;
        document.getElementById('ui-empty').innerText = lang.empty;
        document.getElementById('ui-dropHint').innerText = lang.dropHint;
        document.getElementById('ui-deleteSelectedBtn').innerText = lang.deleteSelectedBtn;
        document.getElementById('ui-undoDeleteBtn').innerText = lang.undoDeleteBtn;
        document.getElementById('ui-rotateSelectedCwBtn').innerText = lang.rotateSelectedCwBtn;
        document.getElementById('ui-rotateSelectedCcwBtn').innerText = lang.rotateSelectedCcwBtn;
        document.getElementById('ui-clearSelectedBtn').innerText = lang.clearSelectedBtn;
        document.getElementById('ui-contextDelete').innerText = lang.contextDelete;
        document.getElementById('ui-contextRotateCw').innerText = lang.contextRotateCw;
        document.getElementById('ui-contextRotateCcw').innerText = lang.contextRotateCcw;
        document.getElementById('ui-contextClear').innerText = lang.contextClear;
        this.switchModeUI(AppState.currentMode);
        this.renderFileList();
        this.renderPlaceholderGrid();
        syncDesktopDefaultPromptVisibility();
    },

    switchModeUI(mode) {
        const lang = AppState.lang;
        this.tabMerge.classList.toggle('active', mode === 'merge');
        this.tabSplit.classList.toggle('active', mode === 'split');
        this.modeInstruction.innerText = mode === 'merge' ? lang.mergeInst : lang.splitInst;
        this.advancedHint.innerText = mode === 'merge' ? lang.mergeAdvancedHint : lang.splitAdvancedHint;
        this.modeInstruction.style.background = mode === 'merge' ? '#ecf5ff' : '#fef0f0';
        this.modeInstruction.style.color = mode === 'merge' ? '#409eff' : '#f56c6c';
        this.rangeControlGroup.style.display = mode === 'merge' ? 'none' : 'block';
        this.rangeInput.disabled = mode === 'merge';
        this.rangeInput.placeholder = mode === 'merge' ? lang.rangeDisabledPlaceholder : lang.rangePlaceholder;
        this.deletePagesInput.disabled = false;
        this.deletePagesInput.placeholder = lang.deletePlaceholder;
        this.updatePreviewStrategyBanner();
        this.renderPlaceholderGrid();
    },

    renderFileList() {
        const lang = AppState.lang;
        this.fileList.innerHTML = '';
        AppState.fileQueue.forEach((item, index) => {
            const div = document.createElement('div');
            div.className = 'file-item';
            div.draggable = true;
            const pageText = `${item.pages}p`;
            const stateText = AppState.currentMode === 'split' && index === 0 ? lang.fileReadyAsSplitTarget : lang.fileReady;
            div.innerHTML = `
                <span class="drag-handle">⠿</span>
                <div class="file-info">
                    <div class="file-name-row">${index === 0 && AppState.currentMode === 'split' ? lang.target : ''}${escapeHtml(item.name)} (${pageText})</div>
                    <div class="file-state-row">${stateText}</div>
                </div>
                <button class="btn-del" onclick="handleRemoveFile(${index})" title="Remove">×</button>
            `;
            div.ondragstart = () => {
                AppState.isInternalDragging = true;
                AppState.draggedIdx = index;
                div.classList.add('dragging');
            };
            div.ondragover = (e) => e.preventDefault();
            div.ondrop = async (e) => {
                e.stopPropagation();
                UI.setStatus(lang.statusProcessing, true);
                try {
                    const hadResults = AppState.splitResults.length > 0;
                    await reorderFiles(AppState.draggedIdx, index);
                    this.renderFileList();
                    this.renderPlaceholderGrid();
                    if (hadResults) invalidateResultsIfNeeded(AppState.lang.resultsCleared);
                    else UI.setStatus('');
                } catch (error) {
                    UI.setStatus(error.message || lang.statusErr);
                } finally {
                    AppState.isInternalDragging = false;
                }
            };
            div.ondragend = () => {
                AppState.isInternalDragging = false;
                div.classList.remove('dragging');
                this.renderFileList();
            };
            this.fileList.appendChild(div);
        });
    },

    setStatus(text, isBusy = false) {
        const message = text == null ? '' : String(text);
        this.status.textContent = '';
        if (isBusy) {
            const spinner = document.createElement('span');
            spinner.className = 'spinner';
            this.status.appendChild(spinner);
            this.status.appendChild(document.createTextNode(` ${message}`));
        } else {
            this.status.textContent = message;
        }
        document.getElementById('ui-previewBtn').disabled = isBusy;
        document.getElementById('ui-downloadBtn').disabled = isBusy;
        document.getElementById('ui-addBtn').disabled = isBusy;
        const hasPreview = AppState.activePreview.kind !== 'empty';
        this.openTabBtn.disabled = isBusy || !hasPreview;
    }
};

if (typeof window !== 'undefined') {
    Object.assign(UI, window.PreviewController || {}, window.ThumbnailGrid || {});
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatUiError(message) {
    const text = String(message || '');
    if (text.includes('Password-protected source PDFs are not supported')) {
        return AppState.lang.filePasswordRequiredUnsupported.replace('{engine}', AppState.pdfEngineInfo.name);
    }
    return text;
}

function invalidateResultsIfNeeded(reasonText) {
    if (!AppState.splitResults.length) return;
    clearSplitResults();
    AppState.lastPreviewIndex = 0;
    UI.resetPreview();
    UI.setStatus(reasonText || AppState.lang.resultsCleared);
}

async function previewImportedFiles(importedEntries, hadResults) {
    if (!Array.isArray(importedEntries) || importedEntries.length === 0) {
        if (AppState.fileQueue.length === 0) UI.resetPreview();
        return;
    }

    if (importedEntries[0]) {
        UI.presentSourcePreview(importedEntries[0].id);
        return;
    }

    if (hadResults) {
        invalidateResultsIfNeeded(AppState.lang.resultsCleared);
    } else if (AppState.fileQueue.length === 0) {
        UI.resetPreview();
    }
}

async function importPdfFiles(files) {
    if (!files || !files.length) return;
    const hadResults = AppState.splitResults.length > 0;
    UI.setStatus(AppState.lang.statusProcessing, true);
    resetPlaceholderState();
    const importedEntries = await addFilesToQueue(
        files,
        (msg) => UI.setStatus(msg, true),
        (err) => UI.setStatus(formatUiError(err))
    );
    UI.renderFileList();
    UI.renderPlaceholderGrid();
    if (hadResults) {
        invalidateResultsIfNeeded(AppState.lang.resultsCleared);
    }
    await previewImportedFiles(importedEntries || [], hadResults);
    if (AppState.activePreview.kind === 'empty') UI.setStatus('');
}

async function importDesktopLaunchFiles(filePayloads = []) {
    if (!Array.isArray(filePayloads) || filePayloads.length === 0) return;
    const pdfFiles = filePayloads
        .filter((item) => item && item.bytes && item.name)
        .map((item) => new File([item.bytes], item.name, { type: 'application/pdf' }));
    if (pdfFiles.length === 0) return;
    await importPdfFiles(pdfFiles);
}

function shouldShowDesktopDefaultPrompt() {
    return !!(AppState.runtime && AppState.runtime.isElectron)
        && !localStorage.getItem('pdftool:desktop-default-dismissed');
}

function syncDesktopDefaultPromptVisibility() {
    if (!UI.desktopDefaultPrompt) return;
    UI.desktopDefaultPrompt.style.display = shouldShowDesktopDefaultPrompt() ? 'block' : 'none';
}

async function handleFileSelect(input) {
    if (!input.files.length) return;
    await importPdfFiles(input.files);
    input.value = '';
}

async function handleRemoveFile(idx) {
    UI.setStatus(AppState.lang.statusProcessing, true);
    const hadResults = AppState.splitResults.length > 0;
    const removedFile = AppState.fileQueue[idx] || null;
    resetPlaceholderState();
    await removeFileFromQueue(idx);
    UI.renderFileList();
    UI.renderPlaceholderGrid();
    if (hadResults && AppState.fileQueue.length > 0) {
        invalidateResultsIfNeeded(AppState.lang.resultsCleared);
        return;
    }
    if (AppState.fileQueue.length === 0) {
        UI.resetPreview();
    } else if (AppState.activePreview.kind === 'source' && removedFile && AppState.activePreview.sourceFileId === removedFile.id) {
        const nextSource = AppState.fileQueue.find((file) => file.fileRef);
        if (nextSource) UI.presentSourcePreview(nextSource.id);
        else UI.resetPreview();
    }
    UI.setStatus('');
}

function handleSwitchMode(mode) {
    if (AppState.currentMode !== mode) invalidateResultsIfNeeded(AppState.lang.resultsCleared);
    AppState.currentMode = mode;
    resetPlaceholderState();
    UI.switchModeUI(mode);
    UI.renderFileList();
    UI.renderPlaceholderGrid();
}

async function handleProcess(isDownload) {
    if (AppState.fileQueue.length === 0) {
        UI.setStatus(AppState.lang.noFilesSelected);
        return;
    }
    const lang = AppState.lang;
    const rangeStr = UI.rangeInput.value.trim();
    const deletePagesStr = UI.deletePagesInput.value.trim();

    if (AppState.currentMode === 'split' && rangeStr && !isValidSplitRangeInput(rangeStr)) {
        UI.setStatus(lang.invalidSplitRange);
        return;
    }
    if (deletePagesStr && !isValidDeleteRangeInput(deletePagesStr)) {
        UI.setStatus(lang.invalidDeleteRange);
        return;
    }

    UI.setStatus(lang.statusProcessing, true);
    const result = await processPDF(isDownload, {
        rangeStr,
        deletePagesStr,
        excludedPageKeys: AppState.excludedPageKeys,
        pageOrderMap: AppState.pageOrderMap,
        rotateMap: AppState.pageRotationMap,
        promptRename: () => prompt(lang.promptRename, 'combined.pdf'),
        persistResults: true
    });

    if (result && result.cancelled) {
        UI.setStatus('');
        return;
    }

    if (result && result.success) {
        if (!isDownload) {
            AppState.placeholderGridEnabled = false;
        }
        UI.updateResultBar();
        UI.renderPlaceholderGrid();
        if (AppState.splitResults.length > 0) UI.presentPreview(0);
        if (isDownload) {
            AppState.splitResults.forEach((res) => triggerDownloadForResult(res));
        }
        UI.setStatus(lang.statusDone);
    } else {
        UI.setStatus((result && result.error) || lang.statusErr);
    }
}

function handleChangeLang(val) {
    AppState.currentLang = val;
    UI.updateAll();
}

function resolveSupportedLang(localeLike) {
    const locale = String(localeLike || '').toLowerCase();
    if (!locale) return 'en';
    if (locale.includes('ja')) return 'ja';
    if (locale.includes('zh')) return 'zh';
    if (locale.startsWith('es')) return 'es';
    if (locale.startsWith('fr')) return 'fr';
    if (locale.startsWith('de')) return 'de';
    if (locale.startsWith('pt')) return 'pt';
    if (locale.startsWith('ru')) return 'ru';
    return 'en';
}

window.addEventListener('dragenter', (e) => {
    e.preventDefault();
    if (!AppState.isInternalDragging && e.dataTransfer.types.includes('Files')) {
        UI.overlay.style.display = 'flex';
    }
});

UI.overlay.addEventListener('dragleave', (e) => {
    if (e.relatedTarget === null) UI.overlay.style.display = 'none';
});

window.addEventListener('dragover', (e) => e.preventDefault());

window.addEventListener('drop', async (e) => {
    e.preventDefault();
    UI.overlay.style.display = 'none';
    AppState.isInternalDragging = false;
    if (e.dataTransfer.files.length > 0) {
        await importPdfFiles(e.dataTransfer.files);
    }
});

window.addEventListener('click', (event) => {
    if (!UI.gridContextMenu.contains(event.target)) UI.hideGridContextMenu();
});

window.addEventListener('keydown', (event) => {
    if (event.key === 'Delete' && AppState.placeholderGridEnabled && AppState.selectedPlaceholderKeys.length > 0) {
        event.preventDefault();
        handleDeleteSelectedThumbnails();
        return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z' && AppState.placeholderGridEnabled) {
        event.preventDefault();
        handleUndoDeleteThumbnails();
    }
});

(async function init() {
    let preferredLocale = navigator.language || '';
    if (window.__PDF_DESKTOP_API__ && typeof window.__PDF_DESKTOP_API__.getLocale === 'function') {
        try {
            const desktopLocale = await window.__PDF_DESKTOP_API__.getLocale();
            if (desktopLocale) preferredLocale = desktopLocale;
        } catch (error) {
            console.warn('Failed to read desktop locale:', error);
        }
    } else if (Array.isArray(navigator.languages) && navigator.languages.length > 0) {
        preferredLocale = navigator.languages[0] || preferredLocale;
    }
    AppState.currentLang = resolveSupportedLang(preferredLocale);

    const langSelect = document.getElementById('langSelect');
    if (langSelect) langSelect.value = AppState.currentLang;
    AppState.runtime = detectRuntime();
    AppState.previewStrategy = choosePreviewStrategy(AppState.runtime);
    try {
        await fetchPdfEngineInfo();
    } catch (error) {
        console.warn('Failed to fetch PDF engine info:', error);
    }
    UI.rangeInput.addEventListener('input', () => {
        invalidateResultsIfNeeded(AppState.lang.resultsCleared);
        UI.renderPlaceholderGrid();
    });
    UI.deletePagesInput.addEventListener('input', () => {
        invalidateResultsIfNeeded(AppState.lang.resultsCleared);
        UI.renderPlaceholderGrid();
    });
    UI.defaultPromptLaterBtn.addEventListener('click', () => {
        localStorage.setItem('pdftool:desktop-default-dismissed', '1');
        syncDesktopDefaultPromptVisibility();
        UI.setStatus(AppState.lang.defaultPromptDone);
    });
    UI.defaultPromptActionBtn.addEventListener('click', async () => {
        localStorage.setItem('pdftool:desktop-default-dismissed', '1');
        syncDesktopDefaultPromptVisibility();
        try {
            const result = window.__PDF_DESKTOP_API__ && typeof window.__PDF_DESKTOP_API__.setDefaultPdfHandler === 'function'
                ? await window.__PDF_DESKTOP_API__.setDefaultPdfHandler()
                : null;
            if (result && result.message && AppState.runtime && AppState.runtime.platform === 'linux') {
                UI.setStatus(result.message);
            } else {
                UI.setStatus(AppState.runtime && AppState.runtime.platform === 'linux'
                    ? AppState.lang.defaultPromptLinuxHint
                    : AppState.lang.defaultPromptOpened);
            }
        } catch (error) {
            UI.setStatus((error && error.message) || AppState.lang.defaultPromptLinuxHint);
        }
    });
    UI.grid.addEventListener('wheel', handlePlaceholderGridWheel, { passive: false });
    UI.updateAll();
    UI.openTabBtn.disabled = true;
    syncDesktopDefaultPromptVisibility();
    if (window.__PDF_DESKTOP_API__) {
        if (typeof window.__PDF_DESKTOP_API__.getLaunchFiles === 'function') {
            try {
                const launchFiles = await window.__PDF_DESKTOP_API__.getLaunchFiles();
                await importDesktopLaunchFiles(launchFiles);
            } catch (error) {
                console.warn('Failed to import desktop launch files:', error);
            }
        }
        if (typeof window.__PDF_DESKTOP_API__.onOpenFiles === 'function') {
            window.__PDF_DESKTOP_API__.onOpenFiles((files) => {
                importDesktopLaunchFiles(files).catch((error) => {
                    console.warn('Failed to import desktop-opened files:', error);
                });
            });
        }
    }
})();

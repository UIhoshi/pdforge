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
 * UI & DOM Logic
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
    passwordInput: document.getElementById('passwordInput'),
    passwordHint: document.getElementById('passwordHint'),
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
    passwordModal: document.getElementById('passwordModal'),
    passwordModalTitle: document.getElementById('ui-passwordModalTitle'),
    passwordModalFileName: document.getElementById('ui-passwordModalFileName'),
    passwordModalHint: document.getElementById('ui-passwordModalHint'),
    passwordModalInput: document.getElementById('passwordModalInput'),
    passwordModalToggleBtn: document.getElementById('ui-passwordModalToggleBtn'),
    passwordModalConfirmBtn: document.getElementById('ui-passwordModalConfirmBtn'),
    passwordModalCancelBtn: document.getElementById('ui-passwordModalCancelBtn'),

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
        document.getElementById('ui-passwordLabel').innerText = lang.outputPasswordLabel;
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
        this.passwordModalTitle.innerText = lang.unlockFileDialogTitle;
        this.passwordModalHint.innerText = lang.unlockFilePrompt;
        this.passwordModalConfirmBtn.innerText = lang.unlockFileDialogConfirm;
        this.passwordModalCancelBtn.innerText = lang.unlockFileDialogCancel;
        this.passwordInput.placeholder = lang.outputPasswordPlaceholder;
        this.passwordInput.disabled = !AppState.pdfEngineInfo.supportsOutputPasswords;
        this.passwordHint.innerText = AppState.pdfEngineInfo.supportsOutputPasswords
            ? lang.outputPasswordHintSupported.replace('{engine}', AppState.pdfEngineInfo.name)
            : lang.outputPasswordHintUnsupported.replace('{engine}', AppState.pdfEngineInfo.name);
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
            div.className = 'file-item' + (item.needsPassword ? ' locked' : '');
            div.draggable = true;
            const pageText = item.needsPassword ? lang.filePasswordRequiredPages : `${item.pages}p`;
            const stateText = item.needsPassword
                ? (item.lockReason === 'engine_unsupported'
                    ? lang.filePasswordRequiredUnsupported.replace('{engine}', AppState.pdfEngineInfo.name)
                    : lang.filePasswordRequired)
                : (AppState.currentMode === 'split' && index === 0 ? lang.fileReadyAsSplitTarget : lang.fileReady);
            const unlockButtonHtml = item.needsPassword && AppState.pdfEngineInfo.supportsSourcePasswords
                ? `<button class="btn-unlock" onclick="handleUnlockFile('${item.id.replace(/'/g, "\\'")}')">${lang.unlockFileBtn}</button>`
                : '';
            div.innerHTML = `
                <span class="drag-handle">⠿</span>
                <div class="file-info">
                    <div class="file-name-row">${index === 0 && AppState.currentMode === 'split' ? lang.target : ''}${escapeHtml(item.name)} (${pageText})</div>
                    <div class="file-state-row">${stateText}</div>
                </div>
                ${unlockButtonHtml}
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

    updateResultBar() {
        this.resultBar.innerHTML = '';
        if (AppState.currentMode === 'merge' || !AppState.splitResults.length) {
            this.resultBar.style.display = 'none';
            return;
        }
        this.resultBar.style.display = 'flex';
        AppState.splitResults.forEach((res, idx) => {
            const div = document.createElement('div');
            div.className = 'result-item' + (idx === 0 ? ' active' : '');
            div.innerText = res.name;
            div.onclick = () => {
                document.querySelectorAll('.result-item').forEach((el) => el.classList.remove('active'));
                div.classList.add('active');
                this.presentPreview(idx);
            };
            this.resultBar.appendChild(div);
        });
    },

    showPreview(idx) {
        if (!AppState.splitResults || !AppState.splitResults[idx]) return;
        this.emptyHint.style.display = 'none';
        this.pdfPreview.style.display = 'block';
        this.pdfPreview.src = AppState.splitResults[idx].url;
        AppState.activePreview = {
            kind: 'result',
            sourceFileId: null,
            resultIndex: idx
        };
        this.openTabBtn.disabled = false;
    },

    showSourcePreview(fileId) {
        const fileEntry = AppState.fileQueue.find((file) => file.id === fileId);
        if (!fileEntry || !fileEntry.fileRef || fileEntry.needsPassword) return;
        const sourceUrl = getSourcePreviewUrl(fileEntry);
        if (!sourceUrl) return;
        this.emptyHint.style.display = 'none';
        this.pdfPreview.style.display = 'block';
        this.pdfPreview.src = sourceUrl;
        this.resultBar.style.display = 'none';
        AppState.activePreview = {
            kind: 'source',
            sourceFileId: fileId,
            resultIndex: 0
        };
        this.openTabBtn.disabled = false;
    },

    resetPreview() {
        this.pdfPreview.removeAttribute('src');
        this.pdfPreview.style.display = 'none';
        this.emptyHint.style.display = 'block';
        this.resultBar.innerHTML = '';
        this.resultBar.style.display = 'none';
        AppState.activePreview = {
            kind: 'empty',
            sourceFileId: null,
            resultIndex: 0
        };
        this.openTabBtn.disabled = true;
        this.updatePreviewStrategyBanner();
    },

    updatePreviewStrategyBanner(messageOverride) {
        const lang = AppState.lang;
        const meta = getPreviewStrategyMeta();
        let message = messageOverride || '';
        if (!message) {
            if (meta.strategy === 'iframe') message = lang.previewStrategyIframe;
            else if (meta.strategy === 'new_tab') message = lang.previewStrategyNewTab;
            else message = lang.previewStrategyDownloadOnly;
        }
        const profile = meta.runtime && meta.runtime.runtimeProfile ? meta.runtime.runtimeProfile : null;
        if (profile && profile.debugName) message += ` [${profile.debugName}]`;
        this.previewStatusBanner.innerText = message;
        this.previewStatusBanner.style.display = message ? 'block' : 'none';
    },

    openPreviewInNewTab(idx) {
        const result = AppState.splitResults && AppState.splitResults[idx];
        if (!result || !result.url) return false;
        const opened = window.open(result.url, '_blank', 'noopener');
        return !!opened;
    },

    openSourcePreviewInNewTab(fileId) {
        const fileEntry = AppState.fileQueue.find((file) => file.id === fileId);
        if (!fileEntry || fileEntry.needsPassword) return false;
        const sourceUrl = getSourcePreviewUrl(fileEntry);
        if (!sourceUrl) return false;
        const opened = window.open(sourceUrl, '_blank', 'noopener');
        return !!opened;
    },

    presentPreview(idx) {
        const meta = getPreviewStrategyMeta();
        AppState.lastPreviewIndex = idx;
        if (!meta.runtime.isElectron && meta.strategy === 'new_tab') {
            const opened = this.openPreviewInNewTab(idx);
            this.updatePreviewStrategyBanner(opened ? AppState.lang.previewOpenedInNewTab : AppState.lang.previewPopupBlocked);
            return;
        }
        if (meta.strategy === 'download_only') {
            this.updatePreviewStrategyBanner(AppState.lang.previewDownloadOnlyMessage);
            return;
        }
        this.showPreview(idx);
        this.updatePreviewStrategyBanner();
    },

    presentSourcePreview(fileId) {
        const meta = getPreviewStrategyMeta();
        if (!meta.runtime.isElectron && meta.strategy === 'new_tab') {
            const opened = this.openSourcePreviewInNewTab(fileId);
            this.updatePreviewStrategyBanner(opened ? AppState.lang.previewOpenedInNewTab : AppState.lang.previewPopupBlocked);
            return;
        }
        if (meta.strategy === 'download_only') {
            this.updatePreviewStrategyBanner(AppState.lang.previewDownloadOnlyMessage);
            return;
        }
        this.showSourcePreview(fileId);
        this.updatePreviewStrategyBanner();
    },

    renderPlaceholderGrid() {
        const lang = AppState.lang;
        const enabled = AppState.placeholderGridEnabled;
        const hasFiles = AppState.fileQueue.length > 0;
        this.gridShell.style.display = 'block';
        this.gridShell.classList.toggle('enabled', enabled);
        this.previewArea.classList.toggle('grid-only-mode', enabled && hasFiles);
        this.gridToggleBtn.innerText = enabled ? lang.placeholderGridHide : lang.placeholderGridShow;
        this.gridToggleBtn.disabled = !hasFiles;
        this.gridActionGroup.style.display = enabled ? 'flex' : 'none';
        document.getElementById('ui-undoDeleteBtn').disabled = AppState.deletedPageKeyHistory.length === 0;
        this.gridSelectionSummary.innerText = enabled ? formatSelectionSummary(AppState.selectedPlaceholderKeys.length) : '';
        this.gridHint.innerText = AppState.currentMode === 'merge' ? lang.placeholderGridHintMerge : lang.placeholderGridHint;
        applyPlaceholderGridScale();

        if (!enabled || !hasFiles) {
            this.grid.innerHTML = '';
            this.hideGridContextMenu();
            return;
        }

        const descriptors = buildPlaceholderDescriptors();
        AppState.placeholderDescriptors = descriptors;
        const excluded = parseDeleteRangeToPageNumbers(this.deletePagesInput.value);
        this.grid.innerHTML = '';

        descriptors.forEach((descriptor, idx) => {
            const selected = AppState.selectedPlaceholderKeys.includes(descriptor.key);
            const card = document.createElement('div');
            const globallyExcluded = AppState.currentMode === 'split' && excluded.has(descriptor.pageNumber);
            card.className = 'thumb-card' + (selected ? ' selected' : '') + (globallyExcluded ? ' excluded' : '');
            card.dataset.key = descriptor.key;
            card.draggable = AppState.currentMode === 'merge';
            
            // Add a canvas and a loading hint
            card.innerHTML = `
                <div class="thumb-card-preview">
                    <div class="render-status" style="position:absolute; font-size:0.6rem; color:#909399;">Loading...</div>
                    <canvas id="canvas-${descriptor.key}"></canvas>
                </div>
                <div class="thumb-card-label">${lang.pageCardPage} ${descriptor.pageNumber}</div>
                <div class="thumb-card-meta">${escapeHtml(descriptor.fileName)}</div>
            `;

            const rotation = AppState.pageRotationMap[descriptor.key] || 0;
            if (rotation) {
                const badge = document.createElement('div');
                badge.className = 'thumb-card-rotation';
                badge.innerText = `↻ ${rotation}°`;
                card.appendChild(badge);
            }
            card.addEventListener('click', (event) => handlePlaceholderCardClick(descriptor, idx, event));
            card.addEventListener('contextmenu', (event) => handlePlaceholderContextMenu(descriptor, idx, event));
            if (AppState.currentMode === 'merge') {
                card.addEventListener('dragstart', () => {
                    AppState.placeholderDraggedKey = descriptor.key;
                    AppState.placeholderDragTargetKey = null;
                    card.classList.add('dragging');
                });
                card.addEventListener('dragover', (event) => {
                    event.preventDefault();
                    setPlaceholderDragTarget(descriptor.key);
                });
                card.addEventListener('drop', (event) => {
                    event.preventDefault();
                    handlePlaceholderCardDrop(descriptor.key);
                });
                card.addEventListener('dragleave', () => {
                    if (AppState.placeholderDragTargetKey === descriptor.key) {
                        clearPlaceholderDragTarget();
                    }
                });
                card.addEventListener('dragend', () => {
                    AppState.placeholderDraggedKey = null;
                    AppState.placeholderDragTargetKey = null;
                    card.classList.remove('dragging');
                    UI.renderPlaceholderGrid();
                });
            }
            this.grid.appendChild(card);
            renderPlaceholderCardThumbnail(card, descriptor);
        });
    },

    hideGridContextMenu() {
        this.gridContextMenu.style.display = 'none';
    },

    setStatus(text, isBusy = false) {
        this.status.innerHTML = isBusy ? `<span class="spinner"></span> ${text}` : text;
        document.getElementById('ui-previewBtn').disabled = isBusy;
        document.getElementById('ui-downloadBtn').disabled = isBusy;
        document.getElementById('ui-addBtn').disabled = isBusy;
        const hasPreview = AppState.activePreview.kind !== 'empty';
        this.openTabBtn.disabled = isBusy || !hasPreview;
    }
};

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function resetPlaceholderState() {
    AppState.placeholderGridEnabled = false;
    AppState.placeholderDescriptors = [];
    AppState.selectedPlaceholderKeys = [];
    AppState.placeholderSelectionAnchorKey = null;
    AppState.placeholderCardScale = 1;
    AppState.placeholderDraggedKey = null;
    AppState.placeholderDragTargetKey = null;
    AppState.pageOrderMap = [];
    AppState.excludedPageKeys = [];
    AppState.deletedPageKeyHistory = [];
    AppState.pageRotationMap = {};
    UI.hideGridContextMenu();
}

function invalidateResultsIfNeeded(reasonText) {
    if (!AppState.splitResults.length) return;
    clearSplitResults();
    AppState.lastPreviewIndex = 0;
    UI.resetPreview();
    UI.setStatus(reasonText || AppState.lang.resultsCleared);
}

function requestSourcePassword(fileEntry, rememberedPassword = '') {
    return new Promise((resolve) => {
        const modal = UI.passwordModal;
        const input = UI.passwordModalInput;
        const confirmBtn = UI.passwordModalConfirmBtn;
        const cancelBtn = UI.passwordModalCancelBtn;
        const previousActive = document.activeElement;

        UI.passwordModalTitle.innerText = AppState.lang.unlockFileDialogTitle;
        UI.passwordModalHint.innerText = AppState.lang.unlockFilePrompt;
        UI.passwordModalFileName.innerText = fileEntry ? fileEntry.name : '';
        input.value = rememberedPassword || '';
        input.type = 'password';
        UI.passwordModalToggleBtn.innerText = '👁';
        modal.classList.add('show');
        modal.setAttribute('aria-hidden', 'false');

        const cleanup = (value) => {
            modal.classList.remove('show');
            modal.setAttribute('aria-hidden', 'true');
            confirmBtn.removeEventListener('click', onConfirm);
            cancelBtn.removeEventListener('click', onCancel);
            modal.removeEventListener('click', onBackdropClick);
            document.removeEventListener('keydown', onKeyDown, true);
            if (previousActive && typeof previousActive.focus === 'function') previousActive.focus();
            resolve(value);
        };

        const onConfirm = () => cleanup(input.value);
        const onCancel = () => cleanup(null);
        const onBackdropClick = (event) => {
            if (event.target === modal || event.target.classList.contains('password-modal-backdrop')) {
                onCancel();
            }
        };
        const onKeyDown = (event) => {
            if (!modal.classList.contains('show')) return;
            if (event.key === 'Escape') {
                event.preventDefault();
                onCancel();
                return;
            }
            if (event.key === 'Enter') {
                event.preventDefault();
                onConfirm();
            }
        };

        confirmBtn.addEventListener('click', onConfirm);
        cancelBtn.addEventListener('click', onCancel);
        modal.addEventListener('click', onBackdropClick);
        document.addEventListener('keydown', onKeyDown, true);

        requestAnimationFrame(() => {
            input.focus();
            input.select();
        });
    });
}

async function promptUnlockFileFlow(fileId, { silentCancel = false } = {}) {
    const lang = AppState.lang;
    const fileEntry = AppState.fileQueue.find((file) => file.id === fileId);
    if (!fileEntry || !fileEntry.needsPassword) return false;

    const rememberedPassword = AppState.inputPasswordsByFileId[fileId] || '';
    const password = await requestSourcePassword(fileEntry, rememberedPassword);
    if (password === null) {
        if (!silentCancel) UI.setStatus(lang.unlockFileCancelled);
        return false;
    }

    UI.setStatus(lang.unlockFileBusy, true);
    try {
        await unlockSourceFile(fileId, password);
        UI.renderFileList();
        UI.renderPlaceholderGrid();
        UI.setStatus(lang.unlockFileSuccess);
        return true;
    } catch (error) {
        UI.setStatus(error.message || lang.unlockFileFailed);
        return false;
    }
}

async function previewImportedFiles(importedEntries, hadResults) {
    if (!Array.isArray(importedEntries) || importedEntries.length === 0) {
        if (AppState.fileQueue.length === 0) UI.resetPreview();
        return;
    }

    for (const entry of importedEntries) {
        if (entry.needsPassword) {
            const unlocked = await promptUnlockFileFlow(entry.id, { silentCancel: true });
            if (unlocked) {
                UI.presentSourcePreview(entry.id);
                return;
            }
            continue;
        }
        UI.presentSourcePreview(entry.id);
        return;
    }

    if (hadResults) {
        invalidateResultsIfNeeded(AppState.lang.resultsCleared);
    } else if (AppState.fileQueue.length === 0) {
        UI.resetPreview();
    }
}

async function importDesktopLaunchFiles(filePayloads = []) {
    if (!Array.isArray(filePayloads) || filePayloads.length === 0) return;
    const pdfFiles = filePayloads
        .filter((item) => item && item.bytes && item.name)
        .map((item) => new File([item.bytes], item.name, { type: 'application/pdf' }));
    if (pdfFiles.length === 0) return;

    const hadResults = AppState.splitResults.length > 0;
    UI.setStatus(AppState.lang.statusProcessing, true);
    resetPlaceholderState();
    const importedEntries = await addFilesToQueue(pdfFiles, (msg) => UI.setStatus(msg, true), (err) => UI.setStatus(err));
    UI.renderFileList();
    UI.renderPlaceholderGrid();
    if (hadResults) invalidateResultsIfNeeded(AppState.lang.resultsCleared);
    await previewImportedFiles(importedEntries || [], hadResults);
    if (AppState.activePreview.kind === 'empty') UI.setStatus('');
}

function shouldShowDesktopDefaultPrompt() {
    return !!(AppState.runtime && AppState.runtime.isElectron)
        && !localStorage.getItem('pdftool:desktop-default-dismissed');
}

function syncDesktopDefaultPromptVisibility() {
    if (!UI.desktopDefaultPrompt) return;
    UI.desktopDefaultPrompt.style.display = shouldShowDesktopDefaultPrompt() ? 'block' : 'none';
}

function isValidPageExpression(value, allowGroups = false) {
    if (!value) return false;
    const groups = value.split(';').map((group) => group.trim()).filter(Boolean);
    if (groups.length === 0) return false;
    if (!allowGroups && groups.length !== 1) return false;
    return groups.every((group) => {
        const segments = group.split(',').map((segment) => segment.trim()).filter(Boolean);
        if (segments.length === 0) return false;
        return segments.every((segment) => /^\d+(-\d+)?$/.test(segment));
    });
}

function isValidSplitRangeInput(value) {
    return isValidPageExpression(value, true);
}

function isValidDeleteRangeInput(value) {
    return isValidPageExpression(value, false);
}

function parseDeleteRangeToPageNumbers(value) {
    const set = new Set();
    const text = (value || '').trim();
    if (!text || !isValidDeleteRangeInput(text)) return set;
    text.split(',').map((segment) => segment.trim()).filter(Boolean).forEach((segment) => {
        if (segment.includes('-')) {
            const [startRaw, endRaw] = segment.split('-');
            const start = Number(startRaw);
            const end = Number(endRaw);
            if (!Number.isFinite(start) || !Number.isFinite(end)) return;
            const lo = Math.min(start, end);
            const hi = Math.max(start, end);
            for (let page = lo; page <= hi; page += 1) set.add(page);
        } else {
            const page = Number(segment);
            if (Number.isFinite(page)) set.add(page);
        }
    });
    return set;
}

function compactPageNumbersToExpression(pageNumbers) {
    const sorted = Array.from(new Set(pageNumbers.filter((n) => Number.isFinite(n) && n > 0))).sort((a, b) => a - b);
    if (!sorted.length) return '';
    const parts = [];
    let start = sorted[0];
    let prev = sorted[0];
    for (let i = 1; i < sorted.length; i += 1) {
        const current = sorted[i];
        if (current === prev + 1) {
            prev = current;
            continue;
        }
        parts.push(start === prev ? `${start}` : `${start}-${prev}`);
        start = current;
        prev = current;
    }
    parts.push(start === prev ? `${start}` : `${start}-${prev}`);
    return parts.join(',');
}

function mergeDeleteExpression(existingValue, pageNumbers) {
    const set = parseDeleteRangeToPageNumbers(existingValue);
    pageNumbers.forEach((page) => set.add(page));
    return compactPageNumbersToExpression(Array.from(set));
}

function buildPlaceholderDescriptors() {
    if (!AppState.fileQueue.length) return [];
    if (AppState.currentMode === 'split') {
        const target = AppState.fileQueue[0];
        if (!target) return [];
        const descriptors = Array.from({ length: target.pages }, (_, pageIndex) => ({
            key: `${target.id}:${pageIndex}`,
            fileId: target.id,
            fileName: target.name,
            pageIndex,
            pageNumber: pageIndex + 1
        }));
        const excludedKeys = new Set(AppState.excludedPageKeys);
        return descriptors.filter((descriptor) => !excludedKeys.has(descriptor.key));
    }
    const defaultDescriptors = AppState.fileQueue.flatMap((file) => Array.from({ length: file.pages }, (_, pageIndex) => ({
        key: `${file.id}:${pageIndex}`,
        fileId: file.id,
        fileName: file.name,
        pageIndex,
        pageNumber: pageIndex + 1
    })));
    const excludedKeys = new Set(AppState.excludedPageKeys);
    const visibleDescriptors = defaultDescriptors.filter((descriptor) => !excludedKeys.has(descriptor.key));
    if (!AppState.pageOrderMap.length) return visibleDescriptors;

    const descriptorMap = new Map(visibleDescriptors.map((descriptor) => [descriptor.key, descriptor]));
    const ordered = [];

    AppState.pageOrderMap.forEach((entry) => {
        const key = `${entry.fileId}:${entry.pageIndex}`;
        if (descriptorMap.has(key)) {
            ordered.push(descriptorMap.get(key));
            descriptorMap.delete(key);
        }
    });

    return ordered.concat(Array.from(descriptorMap.values()));
}

function formatSelectionSummary(count) {
    const lang = AppState.lang;
    return count > 0 ? lang.pageSelectionCount.replace('{count}', String(count)) : lang.pageSelectionNone;
}

function getPlaceholderIndexByKey(key) {
    return AppState.placeholderDescriptors.findIndex((descriptor) => descriptor.key === key);
}

function updatePlaceholderSelection(keys, anchorKey) {
    AppState.selectedPlaceholderKeys = Array.from(new Set(keys));
    AppState.placeholderSelectionAnchorKey = anchorKey || (AppState.selectedPlaceholderKeys[0] || null);
    syncPlaceholderSelectionUi();
}

function syncPlaceholderSelectionUi() {
    const selected = new Set(AppState.selectedPlaceholderKeys);
    UI.grid.querySelectorAll('.thumb-card').forEach((card) => {
        card.classList.toggle('selected', selected.has(card.dataset.key));
    });
    UI.gridSelectionSummary.innerText = AppState.placeholderGridEnabled
        ? formatSelectionSummary(AppState.selectedPlaceholderKeys.length)
        : '';
}

function findPlaceholderDescriptorByKey(key) {
    return AppState.placeholderDescriptors.find((descriptor) => descriptor.key === key) || null;
}

function findPlaceholderCardByKey(key) {
    return UI.grid.querySelector(`.thumb-card[data-key="${CSS.escape(key)}"]`);
}

const placeholderRerenderQueue = {
    frameId: 0,
    keys: new Set(),
    keepCurrentFrame: false,
    prewarm: false
};

function applyPlaceholderGridScale() {
    UI.grid.style.setProperty('--card-scale', String(AppState.placeholderCardScale));
}

function setPlaceholderCardPendingRotation(card, key) {
    if (!card) return;
    const preview = card.querySelector('.thumb-card-preview');
    if (!preview) return;
    const rotation = AppState.pageRotationMap[key] || 0;
    preview.classList.add('render-pending');
    preview.dataset.pendingRotation = String(rotation);
}

function clearPlaceholderCardPendingRotation(card) {
    if (!card) return;
    const preview = card.querySelector('.thumb-card-preview');
    if (!preview) return;
    preview.classList.remove('render-pending');
    delete preview.dataset.pendingRotation;
}

function syncPlaceholderCardRotationUi(card, key) {
    if (!card) return;
    const rotation = AppState.pageRotationMap[key] || 0;
    let badge = card.querySelector('.thumb-card-rotation');
    if (rotation) {
        if (!badge) {
            badge = document.createElement('div');
            badge.className = 'thumb-card-rotation';
            card.appendChild(badge);
        }
        badge.innerText = `↻ ${rotation}°`;
    } else if (badge) {
        badge.remove();
    }
}

function renderPlaceholderCardThumbnail(card, descriptor, options = {}) {
    const { keepCurrentFrame = false, prewarm = false } = options;
    const rotation = AppState.pageRotationMap[descriptor.key] || 0;
    syncPlaceholderCardRotationUi(card, descriptor.key);

    if (window.PdfThumbnailRuntime && window.PdfThumbnailRuntime.available) {
        const fileEntry = AppState.fileQueue.find((f) => f.id === descriptor.fileId);
        const renderSourceFile = fileEntry ? getSourcePreviewFile(fileEntry) : null;
        if (renderSourceFile) {
            const canvas = card.querySelector('canvas');
            const status = card.querySelector('.render-status');
            const hadFrame = card.dataset.thumbReady === '1' && canvas.width > 0 && canvas.height > 0;
            const shouldKeepFrame = keepCurrentFrame && hadFrame;
            const requestId = String((Number(card.dataset.renderRequestId || '0') + 1));
            card.dataset.renderRequestId = requestId;

            if (!shouldKeepFrame) {
                status.style.display = 'block';
                status.style.color = '#909399';
                status.innerText = 'Loading...';
                canvas.style.display = 'block';
            } else {
                status.style.display = 'none';
                canvas.style.display = 'block';
            }

            const uiTimeout = !shouldKeepFrame ? setTimeout(() => {
                if (card.dataset.renderRequestId === requestId && status.style.display !== 'none') {
                    status.innerText = 'Offline Mode';
                    canvas.style.display = 'none';
                }
            }, 10000) : null;

            window.PdfThumbnailRuntime.renderPageThumbnail(
                renderSourceFile,
                descriptor.pageNumber,
                canvas,
                { rotation, keepCurrentFrame: shouldKeepFrame }
            ).then(() => {
                if (uiTimeout) clearTimeout(uiTimeout);
                if (card.dataset.renderRequestId !== requestId) {
                    const latestDescriptor = findPlaceholderDescriptorByKey(descriptor.key);
                    if (latestDescriptor) {
                        requestAnimationFrame(() => renderPlaceholderCardThumbnail(card, latestDescriptor, {
                            keepCurrentFrame: true,
                            prewarm: false
                        }));
                    }
                    return;
                }
                status.style.display = 'none';
                canvas.style.display = 'block';
                card.dataset.thumbReady = '1';
                clearPlaceholderCardPendingRotation(card);
                if (prewarm && typeof window.PdfThumbnailRuntime.prewarmPageRotations === 'function') {
                    window.PdfThumbnailRuntime.prewarmPageRotations(
                        renderSourceFile,
                        descriptor.pageNumber,
                        [0, 90, 180, 270].filter((angle) => angle !== rotation)
                    );
                }
            }).catch((err) => {
                if (uiTimeout) clearTimeout(uiTimeout);
                if (card.dataset.renderRequestId !== requestId) {
                    const latestDescriptor = findPlaceholderDescriptorByKey(descriptor.key);
                    if (latestDescriptor) {
                        requestAnimationFrame(() => renderPlaceholderCardThumbnail(card, latestDescriptor, {
                            keepCurrentFrame: true,
                            prewarm: false
                        }));
                    }
                    return;
                }
                if (!shouldKeepFrame) {
                    status.innerText = 'Err';
                    status.style.color = 'red';
                    canvas.style.display = 'none';
                }
                console.warn('Rendering failed for card', descriptor.key, err);
            });
            return;
        }
        const status = card.querySelector('.render-status');
        const canvas = card.querySelector('canvas');
        status.innerText = 'No File';
        status.style.color = '#e6a23c';
        canvas.style.display = 'none';
        return;
    }
    const status = card.querySelector('.render-status');
    const canvas = card.querySelector('canvas');
    status.innerText = 'Offline Mode';
    status.style.color = '#909399';
    canvas.style.display = 'none';
}

function rerenderPlaceholderCards(keys, options = {}) {
    keys.forEach((key) => {
        const card = findPlaceholderCardByKey(key);
        const descriptor = findPlaceholderDescriptorByKey(key);
        if (card && descriptor) {
            renderPlaceholderCardThumbnail(card, descriptor, options);
        }
    });
}

function schedulePlaceholderCardRerender(keys, options = {}) {
    keys.forEach((key) => placeholderRerenderQueue.keys.add(key));
    placeholderRerenderQueue.keepCurrentFrame = placeholderRerenderQueue.keepCurrentFrame || !!options.keepCurrentFrame;
    placeholderRerenderQueue.prewarm = placeholderRerenderQueue.prewarm || !!options.prewarm;
    if (placeholderRerenderQueue.frameId) return;
    placeholderRerenderQueue.frameId = requestAnimationFrame(() => {
        const queuedKeys = Array.from(placeholderRerenderQueue.keys);
        const queuedOptions = {
            keepCurrentFrame: placeholderRerenderQueue.keepCurrentFrame,
            prewarm: placeholderRerenderQueue.prewarm
        };
        placeholderRerenderQueue.frameId = 0;
        placeholderRerenderQueue.keys.clear();
        placeholderRerenderQueue.keepCurrentFrame = false;
        placeholderRerenderQueue.prewarm = false;
        rerenderPlaceholderCards(queuedKeys, queuedOptions);
    });
}

function clearPlaceholderDragTarget() {
    AppState.placeholderDragTargetKey = null;
    UI.grid.querySelectorAll('.thumb-card.drop-target').forEach((card) => {
        card.classList.remove('drop-target');
    });
}

function setPlaceholderDragTarget(key) {
    if (AppState.placeholderDragTargetKey === key) return;
    clearPlaceholderDragTarget();
    AppState.placeholderDragTargetKey = key;
    const target = UI.grid.querySelector(`.thumb-card[data-key="${CSS.escape(key)}"]`);
    if (target) target.classList.add('drop-target');
}

function syncPageOrderMapFromDescriptors(descriptors) {
    AppState.pageOrderMap = descriptors.map((descriptor) => ({
        fileId: descriptor.fileId,
        pageIndex: descriptor.pageIndex
    }));
}

function handlePlaceholderCardDrop(targetKey) {
    const sourceKey = AppState.placeholderDraggedKey;
    if (!sourceKey || sourceKey === targetKey || AppState.currentMode !== 'merge') return;

    const descriptors = AppState.placeholderDescriptors.slice();
    const sourceIndex = descriptors.findIndex((descriptor) => descriptor.key === sourceKey);
    const targetIndex = descriptors.findIndex((descriptor) => descriptor.key === targetKey);
    if (sourceIndex < 0 || targetIndex < 0) return;

    const moved = descriptors.splice(sourceIndex, 1)[0];
    descriptors.splice(targetIndex, 0, moved);
    syncPageOrderMapFromDescriptors(descriptors);
    AppState.placeholderDescriptors = descriptors;
    AppState.placeholderDraggedKey = null;
    clearPlaceholderDragTarget();
    updatePlaceholderSelection([moved.key], moved.key);
    UI.renderPlaceholderGrid();
    invalidateResultsIfNeeded(AppState.lang.pageReorderApplied || AppState.lang.resultsCleared);
}

function handlePlaceholderCardClick(descriptor, descriptorIndex, event) {
    UI.hideGridContextMenu();
    const key = descriptor.key;
    const current = new Set(AppState.selectedPlaceholderKeys);

    if (event.shiftKey && AppState.placeholderSelectionAnchorKey) {
        const anchorIndex = getPlaceholderIndexByKey(AppState.placeholderSelectionAnchorKey);
        const start = Math.min(anchorIndex, descriptorIndex);
        const end = Math.max(anchorIndex, descriptorIndex);
        updatePlaceholderSelection(AppState.placeholderDescriptors.slice(start, end + 1).map((item) => item.key), AppState.placeholderSelectionAnchorKey);
        return;
    }

    if (event.ctrlKey || event.metaKey) {
        if (current.has(key)) current.delete(key);
        else current.add(key);
        updatePlaceholderSelection(Array.from(current), key);
        return;
    }

    updatePlaceholderSelection([key], key);
}

function handlePlaceholderContextMenu(descriptor, descriptorIndex, event) {
    event.preventDefault();
    const key = descriptor.key;
    if (!AppState.selectedPlaceholderKeys.includes(key)) {
        updatePlaceholderSelection([key], key);
    }
    UI.gridContextMenu.style.display = 'block';
    UI.gridContextMenu.style.left = `${event.clientX}px`;
    UI.gridContextMenu.style.top = `${event.clientY}px`;
}

async function rerunPreviewAfterGridAction(statusText) {
    UI.hideGridContextMenu();
    UI.setStatus(statusText, true);
    const result = await processPDF(false, {
        rangeStr: UI.rangeInput.value.trim(),
        deletePagesStr: UI.deletePagesInput.value.trim(),
        excludedPageKeys: AppState.excludedPageKeys,
        outputSecurity: AppState.outputSecurity,
        pageOrderMap: AppState.pageOrderMap,
        rotateMap: AppState.pageRotationMap,
        promptRename: () => 'combined.pdf'
    });
    if (result && result.success) {
        UI.updateResultBar();
        if (AppState.splitResults.length > 0) UI.presentPreview(0);
        UI.setStatus(AppState.lang.statusDone);
    } else if (result && result.cancelled) {
        UI.setStatus('');
    } else {
        UI.setStatus((result && result.error) || AppState.lang.statusErr);
    }
    UI.renderPlaceholderGrid();
}

function invalidatePreviewForEdit(message) {
    if (AppState.splitResults.length) {
        clearSplitResults();
        AppState.lastPreviewIndex = 0;
        UI.resetPreview();
    }
    UI.setStatus(message || AppState.lang.resultsCleared);
    document.getElementById('ui-undoDeleteBtn').disabled = AppState.deletedPageKeyHistory.length === 0;
}

async function handleDeleteSelectedThumbnails() {
    if (!AppState.selectedPlaceholderKeys.length) {
        UI.setStatus(AppState.lang.pageDeleteNoSelection);
        return;
    }
    if (AppState.currentMode === 'merge') {
        const excluded = new Set(AppState.excludedPageKeys);
        const deletedKeys = Array.from(AppState.selectedPlaceholderKeys);
        deletedKeys.forEach((key) => excluded.add(key));
        AppState.excludedPageKeys = Array.from(excluded);
        AppState.deletedPageKeyHistory.push(deletedKeys);
        AppState.selectedPlaceholderKeys = [];
        AppState.placeholderSelectionAnchorKey = null;
        UI.hideGridContextMenu();
        UI.renderPlaceholderGrid();
        invalidatePreviewForEdit(AppState.lang.pageDeleteApplied);
        return;
    }
    const selectedPages = AppState.selectedPlaceholderKeys
        .map((key) => AppState.placeholderDescriptors.find((descriptor) => descriptor.key === key))
        .filter(Boolean)
        .map((descriptor) => descriptor.pageNumber);
    UI.deletePagesInput.value = mergeDeleteExpression(UI.deletePagesInput.value, selectedPages);
    AppState.selectedPlaceholderKeys = [];
    AppState.placeholderSelectionAnchorKey = null;
    await rerunPreviewAfterGridAction(AppState.lang.pageDeleteApplied);
}

function handleUndoDeleteThumbnails() {
    if (!AppState.deletedPageKeyHistory.length) {
        UI.setStatus(AppState.lang.pageUndoDeleteEmpty);
        return;
    }
    const restoreKeys = AppState.deletedPageKeyHistory.pop();
    const excluded = new Set(AppState.excludedPageKeys);
    restoreKeys.forEach((key) => excluded.delete(key));
    AppState.excludedPageKeys = Array.from(excluded);
    AppState.selectedPlaceholderKeys = [];
    AppState.placeholderSelectionAnchorKey = null;
    UI.hideGridContextMenu();
    UI.renderPlaceholderGrid();
    invalidatePreviewForEdit(AppState.lang.pageUndoDeleteApplied);
}

async function handleRotateSelectedThumbnails(delta) {
    if (!AppState.selectedPlaceholderKeys.length) {
        UI.setStatus(AppState.lang.pageRotateNoSelection);
        return;
    }
    const affectedKeys = Array.from(AppState.selectedPlaceholderKeys);
    AppState.selectedPlaceholderKeys.forEach((key) => {
        const current = AppState.pageRotationMap[key] || 0;
        const next = (current + delta + 360) % 360;
        if (next === 0) delete AppState.pageRotationMap[key];
        else AppState.pageRotationMap[key] = next;
    });
    UI.hideGridContextMenu();
    affectedKeys.forEach((key) => {
        const card = findPlaceholderCardByKey(key);
        if (card) {
            syncPlaceholderCardRotationUi(card, key);
            setPlaceholderCardPendingRotation(card, key);
        }
    });
    schedulePlaceholderCardRerender(affectedKeys, {
        keepCurrentFrame: true,
        prewarm: true
    });
    invalidatePreviewForEdit(AppState.lang.pageRotateApplied);
}

function handleClearThumbnailSelection() {
    AppState.selectedPlaceholderKeys = [];
    AppState.placeholderSelectionAnchorKey = null;
    UI.hideGridContextMenu();
    syncPlaceholderSelectionUi();
}

function hasPendingEditModePreviewChanges() {
    return AppState.currentMode === 'merge' && (
        AppState.excludedPageKeys.length > 0
        || AppState.deletedPageKeyHistory.length > 0
        || AppState.pageOrderMap.length > 0
        || Object.keys(AppState.pageRotationMap).length > 0
    );
}

async function handleToggleThumbnailStrip() {
    if (!AppState.fileQueue.length) return;

    if (AppState.placeholderGridEnabled) {
        UI.hideGridContextMenu();

        if (AppState.splitResults.length > 0) {
            AppState.placeholderGridEnabled = false;
            UI.renderPlaceholderGrid();
            UI.presentPreview(AppState.lastPreviewIndex || 0);
            return;
        }

        if (hasPendingEditModePreviewChanges()) {
            await handleProcess(false);
            return;
        }
    }

    AppState.placeholderGridEnabled = !AppState.placeholderGridEnabled;
    UI.hideGridContextMenu();
    UI.renderPlaceholderGrid();
}

function handlePlaceholderGridWheel(event) {
    if (!AppState.placeholderGridEnabled || !event.ctrlKey) return;
    event.preventDefault();
    const delta = event.deltaY < 0 ? 0.1 : -0.1;
    const next = Math.min(1.8, Math.max(0.6, AppState.placeholderCardScale + delta));
    if (next === AppState.placeholderCardScale) return;
    AppState.placeholderCardScale = Number(next.toFixed(2));
    applyPlaceholderGridScale();
}

async function handleFileSelect(input) {
    if (!input.files.length) return;
    const hadResults = AppState.splitResults.length > 0;
    UI.setStatus(AppState.lang.statusProcessing, true);
    resetPlaceholderState();
    const importedEntries = await addFilesToQueue(input.files, (msg) => UI.setStatus(msg, true), (err) => UI.setStatus(err));
    input.value = '';
    UI.renderFileList();
    UI.renderPlaceholderGrid();
    if (hadResults) {
        invalidateResultsIfNeeded(AppState.lang.resultsCleared);
    }
    await previewImportedFiles(importedEntries || [], hadResults);
    if (AppState.activePreview.kind === 'empty') UI.setStatus('');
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
        const nextSource = AppState.fileQueue.find((file) => !file.needsPassword && file.fileRef);
        if (nextSource) UI.presentSourcePreview(nextSource.id);
        else UI.resetPreview();
    }
    UI.setStatus('');
}

async function handleUnlockFile(fileId) {
    const unlocked = await promptUnlockFileFlow(fileId);
    if (!unlocked) return;
    if (AppState.splitResults.length) {
        invalidateResultsIfNeeded(AppState.lang.unlockFileSuccess);
        return;
    }
    UI.presentSourcePreview(fileId);
    UI.setStatus(AppState.lang.unlockFileSuccess);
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
    const outputPassword = UI.passwordInput.value.trim();

    if (AppState.currentMode === 'split' && rangeStr && !isValidSplitRangeInput(rangeStr)) {
        UI.setStatus(lang.invalidSplitRange);
        return;
    }
    if (deletePagesStr && !isValidDeleteRangeInput(deletePagesStr)) {
        UI.setStatus(lang.invalidDeleteRange);
        return;
    }
    if (hasLockedFilesInQueue()) {
        UI.setStatus(lang.sourcePasswordRequiredProcessBlocked.replace('{engine}', AppState.pdfEngineInfo.name));
        return;
    }
    if (outputPassword && !AppState.pdfEngineInfo.supportsOutputPasswords) {
        UI.setStatus(lang.outputPasswordUnsupported.replace('{engine}', AppState.pdfEngineInfo.name));
        return;
    }

    AppState.outputSecurity.openPassword = outputPassword;
    const useEncryptedOutput = isDownload && !!outputPassword;
    const effectiveOutputSecurity = useEncryptedOutput
        ? AppState.outputSecurity
        : { openPassword: '' };

    UI.setStatus(lang.statusProcessing, true);
    const result = await processPDF(isDownload, {
        rangeStr,
        deletePagesStr,
        excludedPageKeys: AppState.excludedPageKeys,
        outputSecurity: effectiveOutputSecurity,
        pageOrderMap: AppState.pageOrderMap,
        rotateMap: AppState.pageRotationMap,
        promptRename: () => prompt(lang.promptRename, 'combined.pdf'),
        persistResults: !useEncryptedOutput
    });

    if (result && result.cancelled) {
        UI.setStatus('');
        return;
    }

    if (result && result.success) {
        if (!isDownload) {
            AppState.placeholderGridEnabled = false;
        }
        if (!useEncryptedOutput) {
            UI.updateResultBar();
            UI.renderPlaceholderGrid();
            if (AppState.splitResults.length > 0) UI.presentPreview(0);
        }
        if (useEncryptedOutput) UI.renderPlaceholderGrid();
        if (isDownload) {
            const downloadResults = useEncryptedOutput ? (result.results || []) : AppState.splitResults;
            downloadResults.forEach((res) => triggerDownloadForResult(res));
            if (useEncryptedOutput) {
                window.setTimeout(() => revokeMaterializedResultUrls(downloadResults), 15000);
            }
        }
        UI.setStatus(lang.statusDone);
    } else {
        UI.setStatus(result.error || lang.statusErr);
    }
}

function handleOpenCurrentPreviewInNewTab() {
    if (AppState.activePreview.kind === 'source' && AppState.activePreview.sourceFileId) {
        const opened = UI.openSourcePreviewInNewTab(AppState.activePreview.sourceFileId);
        UI.updatePreviewStrategyBanner(opened ? AppState.lang.previewOpenedInNewTab : AppState.lang.previewPopupBlocked);
        return;
    }
    if (!AppState.splitResults.length) {
        UI.setStatus(AppState.lang.noPreviewAvailable);
        return;
    }
    const opened = UI.openPreviewInNewTab(AppState.lastPreviewIndex || 0);
    UI.updatePreviewStrategyBanner(opened ? AppState.lang.previewOpenedInNewTab : AppState.lang.previewPopupBlocked);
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
        const hadResults = AppState.splitResults.length > 0;
        UI.setStatus(AppState.lang.statusProcessing, true);
        resetPlaceholderState();
        const importedEntries = await addFilesToQueue(e.dataTransfer.files, (msg) => UI.setStatus(msg, true), (err) => UI.setStatus(err));
        UI.renderFileList();
        UI.renderPlaceholderGrid();
        if (hadResults) {
            invalidateResultsIfNeeded(AppState.lang.resultsCleared);
        }
        await previewImportedFiles(importedEntries || [], hadResults);
        if (AppState.activePreview.kind === 'empty') UI.setStatus('');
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
    UI.passwordInput.addEventListener('input', () => {
        AppState.outputSecurity.openPassword = UI.passwordInput.value.trim();
    });
    UI.passwordModalToggleBtn.addEventListener('click', () => {
        const input = UI.passwordModalInput;
        const showing = input.type === 'text';
        input.type = showing ? 'password' : 'text';
        UI.passwordModalToggleBtn.innerText = showing ? '👁' : '🙈';
        input.focus();
        const length = input.value.length;
        try {
            input.setSelectionRange(length, length);
        } catch {}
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

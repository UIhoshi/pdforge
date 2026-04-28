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
    runtimeTargetValue: document.getElementById('runtimeTargetValue'),
    runtimeShellValue: document.getElementById('runtimeShellValue'),
    runtimeStrategyValue: document.getElementById('runtimeStrategyValue'),
    runtimeEngineValue: document.getElementById('runtimeEngineValue'),
    gridShell: document.getElementById('thumbStripShell'),
    gridToggleBtn: document.getElementById('ui-toggleThumbStripBtn'),
    gridActionGroup: document.getElementById('thumbStripActionGroup'),
    gridSelectionSummary: document.getElementById('thumbStripSelectionSummary'),
    gridHint: document.getElementById('thumbStripHint'),
    grid: document.getElementById('thumbStrip'),
    gridContextMenu: document.getElementById('thumbStripContextMenu'),

    updateAll() {
        const lang = AppState.lang;
        document.getElementById('ui-title').innerText = lang.title;
        document.getElementById('ui-addBtn').innerText = lang.addBtn;
        this.tabMerge.innerText = lang.merge;
        this.tabSplit.innerText = lang.split;
        document.getElementById('ui-rangeLabel').innerText = lang.rangeLabel;
        document.getElementById('ui-previewBtn').innerText = lang.previewBtn;
        document.getElementById('ui-downloadBtn').innerText = lang.downloadBtn;
        document.getElementById('ui-openTabBtn').innerText = lang.openTabBtn;
        document.getElementById('ui-deleteLabel').innerText = lang.deleteLabel;
        document.getElementById('ui-passwordLabel').innerText = lang.passwordLabel;
        document.getElementById('ui-empty').innerText = lang.empty;
        document.getElementById('ui-dropHint').innerText = lang.dropHint;
        document.getElementById('ui-runtimeTitle').innerText = lang.runtimeTitle;
        document.getElementById('ui-runtimeTargetLabel').innerText = lang.runtimeTargetLabel;
        document.getElementById('ui-runtimeShellLabel').innerText = lang.runtimeShellLabel;
        document.getElementById('ui-runtimeStrategyLabel').innerText = lang.runtimeStrategyLabel;
        document.getElementById('ui-runtimeEngineLabel').innerText = lang.runtimeEngineLabel;
        document.getElementById('ui-deleteSelectedBtn').innerText = lang.deleteSelectedBtn;
        document.getElementById('ui-rotateSelectedCwBtn').innerText = lang.rotateSelectedCwBtn;
        document.getElementById('ui-rotateSelectedCcwBtn').innerText = lang.rotateSelectedCcwBtn;
        document.getElementById('ui-clearSelectedBtn').innerText = lang.clearSelectedBtn;
        document.getElementById('ui-contextDelete').innerText = lang.contextDelete;
        document.getElementById('ui-contextRotateCw').innerText = lang.contextRotateCw;
        document.getElementById('ui-contextRotateCcw').innerText = lang.contextRotateCcw;
        document.getElementById('ui-contextClear').innerText = lang.contextClear;
        this.updateRuntimePanel();
        this.switchModeUI(AppState.currentMode);
        this.renderFileList();
        this.renderPlaceholderGrid();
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
        this.passwordInput.placeholder = lang.passwordPlaceholder;
        this.passwordHint.innerText = lang.passwordHint;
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
            div.innerHTML = `
                <span class="drag-handle">⠿</span>
                <div class="file-info">${index === 0 && AppState.currentMode === 'split' ? lang.target : ''}${item.name} (${item.pages}p)</div>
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
        if (AppState.currentMode === 'merge') {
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
    },

    resetPreview() {
        this.pdfPreview.removeAttribute('src');
        this.pdfPreview.style.display = 'none';
        this.emptyHint.style.display = 'block';
        this.resultBar.innerHTML = '';
        this.resultBar.style.display = 'none';
        this.previewStatusBanner.style.display = 'none';
        this.previewStatusBanner.innerText = '';
    },

    updateRuntimePanel() {
        const meta = getPreviewStrategyMeta();
        const profile = meta.runtime.runtimeProfile || {};
        this.runtimeTargetValue.innerText = profile.target || 'web';
        this.runtimeShellValue.innerText = profile.shell || 'browser';
        this.runtimeStrategyValue.innerText = meta.strategy;
        this.runtimeEngineValue.innerText = meta.runtime.engine || 'unknown';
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

    presentPreview(idx) {
        const meta = getPreviewStrategyMeta();
        AppState.lastPreviewIndex = idx;
        if (meta.strategy === 'new_tab') {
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

    renderPlaceholderGrid() {
        const lang = AppState.lang;
        const enabled = AppState.placeholderGridEnabled;
        const hasFiles = AppState.fileQueue.length > 0;
        this.gridShell.style.display = hasFiles ? 'block' : 'none';
        this.gridShell.classList.toggle('enabled', enabled);
        this.gridToggleBtn.innerText = enabled ? lang.placeholderGridHide : lang.placeholderGridShow;
        this.gridActionGroup.style.display = enabled ? 'flex' : 'none';
        this.gridSelectionSummary.innerText = enabled ? formatSelectionSummary(AppState.selectedPlaceholderKeys.length) : '';
        this.gridHint.innerText = hasFiles ? (AppState.currentMode === 'merge' ? lang.placeholderGridHintMerge : lang.placeholderGridHint) : '';
        this.grid.style.setProperty('--card-scale', String(AppState.placeholderCardScale));

        if (!enabled) {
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
            card.className = 'thumb-card' + (selected ? ' selected' : '') + (excluded.has(descriptor.pageNumber) ? ' excluded' : '');
            card.dataset.key = descriptor.key;
            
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
            this.grid.appendChild(card);

            // Trigger actual rendering
            if (window.PdfThumbnailRuntime && window.PdfThumbnailRuntime.available) {
                const fileEntry = AppState.fileQueue.find(f => f.name === descriptor.fileName);
                if (fileEntry && fileEntry.originalFile) {
                    const canvas = card.querySelector('canvas');
                    const status = card.querySelector('.render-status');
                    
                    // Set a UI-level timeout to show fallback if engine hangs
                    const uiTimeout = setTimeout(() => {
                        if (status.style.display !== 'none') {
                            status.innerText = 'Offline Mode';
                            canvas.style.display = 'none';
                        }
                    }, 10000);

                    window.PdfThumbnailRuntime.renderPageThumbnail(
                        fileEntry.originalFile, 
                        descriptor.pageNumber, 
                        canvas, 
                        { rotation }
                    ).then(() => {
                        clearTimeout(uiTimeout);
                        status.style.display = 'none'; // Hide loading on success
                    }).catch(err => {
                        clearTimeout(uiTimeout);
                        status.innerText = 'Err';
                        status.style.color = 'red';
                        canvas.style.display = 'none';
                        console.warn('Rendering failed for card', descriptor.key, err);
                    });
                }
            }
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
        this.openTabBtn.disabled = isBusy || AppState.splitResults.length === 0;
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
        return Array.from({ length: target.pages }, (_, pageIndex) => ({
            key: `${target.id}:${pageIndex}`,
            fileId: target.id,
            fileName: target.name,
            pageIndex,
            pageNumber: pageIndex + 1
        }));
    }
    return AppState.fileQueue.flatMap((file) => Array.from({ length: file.pages }, (_, pageIndex) => ({
        key: `${file.id}:${pageIndex}`,
        fileId: file.id,
        fileName: file.name,
        pageIndex,
        pageNumber: pageIndex + 1
    })));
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
    UI.renderPlaceholderGrid();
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
        password: UI.passwordInput.value.trim(),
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

async function handleDeleteSelectedThumbnails() {
    if (!AppState.selectedPlaceholderKeys.length) {
        UI.setStatus(AppState.lang.pageDeleteNoSelection);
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

async function handleRotateSelectedThumbnails(delta) {
    if (!AppState.selectedPlaceholderKeys.length) {
        UI.setStatus(AppState.lang.pageRotateNoSelection);
        return;
    }
    AppState.selectedPlaceholderKeys.forEach((key) => {
        const current = AppState.pageRotationMap[key] || 0;
        const next = (current + delta + 360) % 360;
        if (next === 0) delete AppState.pageRotationMap[key];
        else AppState.pageRotationMap[key] = next;
    });
    await rerunPreviewAfterGridAction(AppState.lang.pageRotateApplied);
}

function handleClearThumbnailSelection() {
    AppState.selectedPlaceholderKeys = [];
    AppState.placeholderSelectionAnchorKey = null;
    UI.hideGridContextMenu();
    UI.renderPlaceholderGrid();
}

function handleToggleThumbnailStrip() {
    if (!AppState.fileQueue.length) return;
    AppState.placeholderGridEnabled = !AppState.placeholderGridEnabled;
    UI.hideGridContextMenu();
    UI.renderPlaceholderGrid();
}

function handlePlaceholderGridWheel(event) {
    if (!AppState.placeholderGridEnabled || !event.ctrlKey) return;
    event.preventDefault();
    const delta = event.deltaY < 0 ? 0.1 : -0.1;
    const next = Math.min(1.8, Math.max(0.6, AppState.placeholderCardScale + delta));
    AppState.placeholderCardScale = Number(next.toFixed(2));
    UI.renderPlaceholderGrid();
}

async function handleFileSelect(input) {
    if (!input.files.length) return;
    const hadResults = AppState.splitResults.length > 0;
    UI.setStatus(AppState.lang.statusProcessing, true);
    resetPlaceholderState();
    await addFilesToQueue(input.files, (msg) => UI.setStatus(msg, true), (err) => UI.setStatus(err));
    input.value = '';
    UI.renderFileList();
    UI.renderPlaceholderGrid();
    if (hadResults) {
        invalidateResultsIfNeeded(AppState.lang.resultsCleared);
        return;
    }
    if (AppState.fileQueue.length === 0) UI.resetPreview();
    UI.setStatus('');
}

async function handleRemoveFile(idx) {
    UI.setStatus(AppState.lang.statusProcessing, true);
    const hadResults = AppState.splitResults.length > 0;
    resetPlaceholderState();
    await removeFileFromQueue(idx);
    UI.renderFileList();
    UI.renderPlaceholderGrid();
    if (hadResults && AppState.fileQueue.length > 0) {
        invalidateResultsIfNeeded(AppState.lang.resultsCleared);
        return;
    }
    if (AppState.fileQueue.length === 0) UI.resetPreview();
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
    const password = UI.passwordInput.value.trim();

    if (AppState.currentMode === 'split' && rangeStr && !isValidSplitRangeInput(rangeStr)) {
        UI.setStatus(lang.invalidSplitRange);
        return;
    }
    if (deletePagesStr && !isValidDeleteRangeInput(deletePagesStr)) {
        UI.setStatus(lang.invalidDeleteRange);
        return;
    }
    if (password) {
        UI.setStatus(lang.passwordUnsupported);
        return;
    }

    UI.setStatus(lang.statusProcessing, true);
    const result = await processPDF(isDownload, {
        rangeStr,
        deletePagesStr,
        password,
        rotateMap: AppState.pageRotationMap,
        promptRename: () => prompt(lang.promptRename, 'combined.pdf')
    });

    if (result && result.cancelled) {
        UI.setStatus('');
        return;
    }

    if (result && result.success) {
        UI.updateResultBar();
        if (AppState.splitResults.length > 0) UI.presentPreview(0);
        UI.renderPlaceholderGrid();
        if (isDownload) {
            AppState.splitResults.forEach((res) => triggerDownloadForResult(res));
        }
        UI.setStatus(lang.statusDone);
    } else {
        UI.setStatus(result.error || lang.statusErr);
    }
}

function handleOpenCurrentPreviewInNewTab() {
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
        await addFilesToQueue(e.dataTransfer.files, (msg) => UI.setStatus(msg, true), (err) => UI.setStatus(err));
        UI.renderFileList();
        UI.renderPlaceholderGrid();
        if (hadResults) {
            invalidateResultsIfNeeded(AppState.lang.resultsCleared);
            return;
        }
        if (AppState.fileQueue.length === 0) UI.resetPreview();
        UI.setStatus('');
    }
});

window.addEventListener('click', (event) => {
    if (!UI.gridContextMenu.contains(event.target)) UI.hideGridContextMenu();
});

window.addEventListener('keydown', (event) => {
    if (event.key === 'Delete' && AppState.placeholderGridEnabled && AppState.selectedPlaceholderKeys.length > 0) {
        event.preventDefault();
        handleDeleteSelectedThumbnails();
    }
});

(function init() {
    const navLang = navigator.language.toLowerCase();
    if (navLang.includes('ja')) AppState.currentLang = 'ja';
    else if (navLang.includes('zh')) AppState.currentLang = 'zh';
    else AppState.currentLang = 'en';

    const langSelect = document.getElementById('langSelect');
    if (langSelect) langSelect.value = AppState.currentLang;
    AppState.runtime = detectRuntime();
    AppState.previewStrategy = choosePreviewStrategy(AppState.runtime);
    UI.rangeInput.addEventListener('input', () => {
        invalidateResultsIfNeeded(AppState.lang.resultsCleared);
        UI.renderPlaceholderGrid();
    });
    UI.deletePagesInput.addEventListener('input', () => {
        invalidateResultsIfNeeded(AppState.lang.resultsCleared);
        UI.renderPlaceholderGrid();
    });
    UI.grid.addEventListener('wheel', handlePlaceholderGridWheel, { passive: false });
    UI.updateAll();
    UI.openTabBtn.disabled = true;
})();

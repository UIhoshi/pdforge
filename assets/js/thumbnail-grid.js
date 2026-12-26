/**
 * Edit-Mode Thumbnail Grid Controller
 * Manages page-level selection, rotation, deletion, undo, drag-reorder, and zoom.
 */
(function initThumbnailGrid(global) {
    const placeholderRerenderQueue = {
        frameId: 0,
        keys: new Set(),
        keepCurrentFrame: false,
        prewarm: false
    };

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
        if (typeof UI !== 'undefined' && typeof UI.hideGridContextMenu === 'function') {
            UI.hideGridContextMenu();
        }
    }

    function buildPlaceholderDescriptors() {
        if (!AppState.fileQueue.length) return [];
        const excludedKeys = new Set(AppState.excludedPageKeys);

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
            return descriptors.filter((descriptor) => !excludedKeys.has(descriptor.key));
        }

        const defaultDescriptors = AppState.fileQueue.flatMap((file) => Array.from({ length: file.pages }, (_, pageIndex) => ({
            key: `${file.id}:${pageIndex}`,
            fileId: file.id,
            fileName: file.name,
            pageIndex,
            pageNumber: pageIndex + 1
        })));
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

    function syncPlaceholderSelectionUi() {
        const selected = new Set(AppState.selectedPlaceholderKeys);
        UI.grid.querySelectorAll('.thumb-card').forEach((card) => {
            card.classList.toggle('selected', selected.has(card.dataset.key));
        });
        UI.gridSelectionSummary.innerText = AppState.placeholderGridEnabled
            ? formatSelectionSummary(AppState.selectedPlaceholderKeys.length)
            : '';
    }

    function updatePlaceholderSelection(keys, anchorKey) {
        AppState.selectedPlaceholderKeys = Array.from(new Set(keys));
        AppState.placeholderSelectionAnchorKey = anchorKey || (AppState.selectedPlaceholderKeys[0] || null);
        syncPlaceholderSelectionUi();
    }

    function findPlaceholderDescriptorByKey(key) {
        return AppState.placeholderDescriptors.find((descriptor) => descriptor.key === key) || null;
    }

    function findPlaceholderCardByKey(key) {
        return UI.grid.querySelector(`.thumb-card[data-key="${CSS.escape(key)}"]`);
    }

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

        const status = card.querySelector('.render-status');
        const canvas = card.querySelector('canvas');

        if (!window.PdfThumbnailRuntime || !window.PdfThumbnailRuntime.available) {
            status.innerText = 'Offline Mode';
            status.style.color = '#909399';
            canvas.style.display = 'none';
            return;
        }

        const fileEntry = AppState.fileQueue.find((f) => f.id === descriptor.fileId);
        const renderSourceFile = fileEntry ? getSourcePreviewFile(fileEntry) : null;
        if (!renderSourceFile) {
            status.innerText = 'No File';
            status.style.color = '#e6a23c';
            canvas.style.display = 'none';
            return;
        }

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

    function handlePlaceholderContextMenu(descriptor, _descriptorIndex, event) {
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

    const ThumbnailGrid = {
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
        }
    };

    Object.assign(global, {
        ThumbnailGrid,
        resetPlaceholderState,
        buildPlaceholderDescriptors,
        handleToggleThumbnailStrip,
        handleDeleteSelectedThumbnails,
        handleUndoDeleteThumbnails,
        handleRotateSelectedThumbnails,
        handleClearThumbnailSelection,
        handlePlaceholderGridWheel
    });
})(window);

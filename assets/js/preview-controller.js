/**
 * Preview Presentation & Strategy Controller
 * Keeps source preview and edited-result preview separated across Web, Electron, and LAN.
 */
(function initPreviewController(global) {
    const PreviewController = {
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
            if (!fileEntry || !fileEntry.fileRef) return;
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
            if (!fileEntry) return false;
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
        }
    };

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

    global.PreviewController = PreviewController;
    global.handleOpenCurrentPreviewInNewTab = handleOpenCurrentPreviewInNewTab;
})(window);

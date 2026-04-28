# Runtime Profile Contract

This file defines the optional runtime injection surface used to adapt preview behavior across:

- browser / web deployment
- packaged desktop EXE shells
- Linux desktop clients
- Linux server or download-only targets

## Injection Surface

The default bootstrap file is `assets/js/runtime-profile.js`.
Set an optional global before `assets/js/runtime-profile.js` or `assets/js/core.js` runs:

```html
<script>
window.__PDF_RUNTIME__ = {
  target: 'web',
  shell: 'browser',
  platform: 'windows',
  hasNativeViewer: false,
  supportsInlinePreview: true,
  supportsNewTabPreview: true,
  preferredPreviewStrategy: 'iframe',
  forceDownloadOnly: false,
  isElectron: false,
  debugName: 'web-default'
};
</script>
```

## Fields

- `target`: `web | desktop | server`
- `shell`: `browser | electron | webview | native-wrapper | headless`
- `platform`: free-form platform label such as `windows`, `linux`, `macos`
- `hasNativeViewer`: when true, the app can prefer external/native viewing paths
- `supportsInlinePreview`: whether iframe-style preview should be considered valid
- `supportsNewTabPreview`: whether opening a new tab/window is acceptable
- `preferredPreviewStrategy`: optional hard override: `iframe | new_tab | download_only`
- `forceDownloadOnly`: hard disable preview attempts
- `isElectron`: compatibility shortcut for Electron packaging
- `debugName`: optional label surfaced in the preview banner for packaging/debug builds

## Recommended Profiles

### Web default

```js
window.__PDF_RUNTIME__ = {
  target: 'web',
  shell: 'browser',
  supportsInlinePreview: true,
  supportsNewTabPreview: true,
  debugName: 'web-default'
};
```

### Windows EXE / Electron

```js
window.__PDF_RUNTIME__ = {
  target: 'desktop',
  shell: 'electron',
  platform: 'windows',
  hasNativeViewer: true,
  supportsInlinePreview: false,
  supportsNewTabPreview: true,
  preferredPreviewStrategy: 'new_tab',
  isElectron: true,
  debugName: 'windows-exe'
};
```

### Linux desktop client

```js
window.__PDF_RUNTIME__ = {
  target: 'desktop',
  shell: 'webview',
  platform: 'linux',
  hasNativeViewer: true,
  supportsInlinePreview: false,
  supportsNewTabPreview: true,
  debugName: 'linux-client'
};
```

### Linux server / download-only

```js
window.__PDF_RUNTIME__ = {
  target: 'server',
  shell: 'headless',
  platform: 'linux',
  supportsInlinePreview: false,
  supportsNewTabPreview: false,
  forceDownloadOnly: true,
  preferredPreviewStrategy: 'download_only',
  debugName: 'linux-server'
};
```

## Design Rule

Runtime profiles may change preview delivery behavior, but must not fork or weaken the core PDF processing logic.
The PDF engine should continue to output raw bytes, while the runtime profile decides how those bytes are surfaced.

## Preset Files

Reusable preset files live in `assets/js/runtime-presets/` for common targets:

- `web.js`
- `windows-exe.js`
- `linux-client.js`
- `linux-server.js`

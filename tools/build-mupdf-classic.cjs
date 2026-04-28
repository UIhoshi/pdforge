const fs = require('fs');
const path = require('path');

const root = process.cwd();
const distDir = path.join(root, 'assets', 'lib', 'password-engine', 'mupdfjs-dist');
const outDir = path.join(root, 'assets', 'lib', 'password-engine');

const wasmInputPath = path.join(distDir, 'mupdf-wasm.js');
const mupdfInputPath = path.join(distDir, 'mupdf.js');
const wasmOutputPath = path.join(outDir, 'mupdf-wasm.browser-classic.js');
const mupdfOutputPath = path.join(outDir, 'mupdf.browser-classic.js');

function transformWasm(source) {
  let code = source;
  code = code.replace(/import\.meta\.url/g, '(globalThis.__MUPDF_WASM_SCRIPT_URL__||"")');
  code = code.replace(/export default _;\s*$/, 'globalThis.__mupdf_wasm_factory__ = _;');
  return [
    '/* Generated from mupdf-wasm.js for file:// classic-script loading. */',
    'globalThis.__MUPDF_WASM_SCRIPT_URL__ = globalThis.__MUPDF_WASM_SCRIPT_URL__ || (typeof document !== "undefined" && document.currentScript ? document.currentScript.src : "");',
    code,
    ''
  ].join('\n');
}

function transformMuPdf(source) {
  let code = source;
  code = code.replace(/import libmupdf_wasm from \"\.\/mupdf-wasm\.js\";\s*/, 'var libmupdf_wasm = globalThis.__mupdf_wasm_factory__; if (!libmupdf_wasm) { throw new Error("MuPDF WASM classic runtime factory is not loaded."); }\n');
  code = code.replace(/^export const /gm, 'const ');
  code = code.replace(/^export function /gm, 'function ');
  code = code.replace(/^export class /gm, 'class ');
  code = code.replace(/^export default \{/m, 'globalThis.__MUPDF__ = {');
  return [
    '/* Generated from mupdf.js for file:// classic-script loading. */',
    'globalThis.__MUPDF_READY__ = (async function () {',
    code,
    'return globalThis.__MUPDF__;',
    '})();',
    ''
  ].join('\n');
}

const wasmSource = fs.readFileSync(wasmInputPath, 'utf8');
const mupdfSource = fs.readFileSync(mupdfInputPath, 'utf8');
fs.writeFileSync(wasmOutputPath, transformWasm(wasmSource), 'utf8');
fs.writeFileSync(mupdfOutputPath, transformMuPdf(mupdfSource), 'utf8');
console.log('Generated classic MuPDF browser files:');
console.log(' - ' + path.relative(root, wasmOutputPath));
console.log(' - ' + path.relative(root, mupdfOutputPath));

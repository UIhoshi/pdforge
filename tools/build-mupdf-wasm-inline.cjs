const fs = require('fs');
const path = require('path');
const wasmPath = path.join(process.cwd(), 'assets', 'lib', 'password-engine', 'mupdfjs-dist', 'mupdf-wasm.wasm');
const outPath = path.join(process.cwd(), 'assets', 'lib', 'password-engine', 'mupdf-wasm.binary-inline.js');
const base64 = fs.readFileSync(wasmPath).toString('base64');
const code = `/* Generated inline MuPDF WASM bytes for file:// loading. */\n(function(g){\n  const base64 = ${JSON.stringify(base64)};\n  const binary = atob(base64);\n  const bytes = new Uint8Array(binary.length);\n  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);\n  g.__MUPDF_WASM_BINARY__ = bytes;\n})(typeof globalThis !== 'undefined' ? globalThis : self);\n`;
fs.writeFileSync(outPath, code, 'utf8');
console.log('Generated ' + path.relative(process.cwd(), outPath));

/**
 * MANDATORY LOGIC GATE
 * Read AGENTS.md and README.md before changing LAN server bootstrap files.
 */
const fs = require('fs');
const http = require('http');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const HOST = process.env.PDF_HOST || '0.0.0.0';
const PORT = Number(process.env.PDF_PORT || '8787');
const INDEX_PATH = path.join(ROOT, 'index.html');
const RUNTIME_PRESET_PATH = path.join(ROOT, 'assets', 'js', 'runtime-presets', 'linux-lan.js');

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.ico': 'image/x-icon',
    '.wasm': 'application/wasm',
    '.pdf': 'application/pdf',
    '.ttf': 'font/ttf',
    '.otf': 'font/otf',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2'
};

function send(res, status, body, contentType) {
    res.writeHead(status, {
        'Content-Type': contentType,
        'Cache-Control': 'no-store'
    });
    res.end(body);
}

function serveIndex(res) {
    const html = fs.readFileSync(INDEX_PATH, 'utf8');
    const injection = '<script src="/__runtime/linux-lan.js"></script>\n    <script src="assets/js/runtime-profile.js"></script>';
    const patched = html.replace('<script src="assets/js/runtime-profile.js"></script>', injection);
    send(res, 200, patched, MIME['.html']);
}

function serveStatic(reqPath, res) {
    const normalized = path.normalize(decodeURIComponent(reqPath)).replace(/^(\.\.[\\/])+/, '');
    const fullPath = path.join(ROOT, normalized);
    if (!fullPath.startsWith(ROOT)) {
        send(res, 403, 'Forbidden', 'text/plain; charset=utf-8');
        return;
    }
    if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
        send(res, 404, 'Not Found', 'text/plain; charset=utf-8');
        return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    const contentType = MIME[ext] || 'application/octet-stream';
    res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'no-store'
    });
    fs.createReadStream(fullPath).pipe(res);
}

const server = http.createServer((req, res) => {
    const requestUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = requestUrl.pathname;

    if (pathname === '/' || pathname === '/index.html') {
        serveIndex(res);
        return;
    }

    if (pathname === '/__runtime/linux-lan.js') {
        const preset = fs.readFileSync(RUNTIME_PRESET_PATH, 'utf8');
        send(res, 200, preset, MIME['.js']);
        return;
    }

    serveStatic(pathname, res);
});

server.listen(PORT, HOST, () => {
    console.log(`[offline-pdf-toolkit] linux-lan server listening at http://${HOST === '0.0.0.0' ? 'LAN-IP' : HOST}:${PORT}`);
});

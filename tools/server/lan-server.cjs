/**
 * MANDATORY LOGIC GATE
 *
 * Read `AGENTS.md` and `README.md` before making changes here.
 * Before every new coding round, determine whether this task extends the previous round.
 * If not, explicitly ask whether to forget/compress context first.
 * This is a blocking gate; do not begin implementation before it is complete.
 */
const fs = require('fs');
const http = require('http');
const path = require('path');

const DEFAULT_ROOT = path.resolve(__dirname, '..', '..');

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

function createLanServer(options = {}) {
    const rootDir = path.resolve(options.root || DEFAULT_ROOT);
    const assetsRoot = path.join(rootDir, 'assets');
    const indexPath = path.join(rootDir, 'index.html');
    const runtimePresetPath = path.join(rootDir, 'assets', 'js', 'runtime-presets', 'linux-lan.js');

    function serveIndex(res) {
        const html = fs.readFileSync(indexPath, 'utf8');
        const injection = '<script src="/__runtime/linux-lan.js"></script>\n    <script src="assets/js/runtime-profile.js"></script>';
        const patched = html.replace('<script src="assets/js/runtime-profile.js"></script>', injection);
        send(res, 200, patched, MIME['.html']);
    }

    function serveStatic(reqPath, res) {
        let decodedPath;
        try {
            decodedPath = decodeURIComponent(reqPath);
        } catch {
            send(res, 400, 'Bad Request', 'text/plain; charset=utf-8');
            return;
        }

        const posixPath = path.posix.normalize(decodedPath.replace(/\\/g, '/'));
        if (!posixPath.startsWith('/assets/')) {
            send(res, 403, 'Forbidden', 'text/plain; charset=utf-8');
            return;
        }

        const relativeToAssets = posixPath.slice('/assets/'.length);
        const fullPath = path.resolve(assetsRoot, relativeToAssets);
        const rel = path.relative(assetsRoot, fullPath);
        if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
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

    return http.createServer((req, res) => {
        let requestUrl;
        try {
            requestUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
        } catch {
            send(res, 400, 'Bad Request', 'text/plain; charset=utf-8');
            return;
        }

        const pathname = requestUrl.pathname;
        if (pathname === '/' || pathname === '/index.html') {
            serveIndex(res);
            return;
        }

        if (pathname === '/__runtime/linux-lan.js') {
            const preset = fs.readFileSync(runtimePresetPath, 'utf8');
            send(res, 200, preset, MIME['.js']);
            return;
        }

        serveStatic(pathname, res);
    });
}

if (require.main === module) {
    const HOST = process.env.PDF_HOST || '0.0.0.0';
    const PORT = Number(process.env.PDF_PORT || '8787');
    const server = createLanServer({ root: DEFAULT_ROOT });
    server.listen(PORT, HOST, () => {
        console.log(`[offline-pdf-toolkit] linux-lan server listening at http://${HOST === '0.0.0.0' ? 'LAN-IP' : HOST}:${PORT}`);
    });
}

module.exports = {
    createLanServer
};

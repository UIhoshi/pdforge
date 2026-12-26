/**
 * MANDATORY LOGIC GATE
 *
 * Read `AGENTS.md` and `README.md` before making changes here.
 * Before every new coding round, determine whether this task extends the previous round.
 * If not, explicitly ask whether to forget/compress context first.
 * This is a blocking gate; do not begin implementation before it is complete.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const TARGET = path.join(ROOT, 'dist-electron', 'win-unpacked', 'resources', 'app');

const INCLUDED = [
    'index.html',
    'assets',
    'tools/electron',
    'package.json',
    'README.md'
];

function ensureDir(dirPath) {
    fs.mkdirSync(dirPath, { recursive: true });
}

function removePath(targetPath) {
    if (!fs.existsSync(targetPath)) return;
    fs.rmSync(targetPath, { recursive: true, force: true });
}

function copyRecursive(sourcePath, targetPath) {
    const stat = fs.statSync(sourcePath);
    if (stat.isDirectory()) {
        ensureDir(targetPath);
        for (const entry of fs.readdirSync(sourcePath)) {
            copyRecursive(path.join(sourcePath, entry), path.join(targetPath, entry));
        }
        return;
    }
    ensureDir(path.dirname(targetPath));
    fs.copyFileSync(sourcePath, targetPath);
}

function main() {
    if (!fs.existsSync(TARGET)) {
        throw new Error(`Unpacked Electron app not found: ${TARGET}`);
    }

    for (const entry of INCLUDED) {
        const sourcePath = path.join(ROOT, entry);
        const targetPath = path.join(TARGET, entry);
        if (!fs.existsSync(sourcePath)) continue;
        removePath(targetPath);
        copyRecursive(sourcePath, targetPath);
    }

    console.log(`[offline-pdf-toolkit] synced current workspace into ${TARGET}`);
}

main();

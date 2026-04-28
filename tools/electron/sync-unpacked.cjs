/**
 * MANDATORY LOGIC GATE
 * Read AGENTS.md and README.md before changing electron packaging helpers.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const TARGET = path.join(ROOT, 'dist-electron', 'win-unpacked', 'resources', 'app');

const INCLUDED = [
    'index.html',
    'assets',
    'tools',
    'package.json',
    'README.md',
    'PACKAGING_NOTES.md',
    'PACKAGING_TARGET_MATRIX.md',
    'RUNTIME_PROFILE.md',
    'L1_STATUS_BLUEPRINT.md',
    'L2_ARCH_DESIGN.md',
    'L3_FUNCTION_REGISTRY.md',
    'TESTING.md'
];

const REMOVE_ONLY = [
    'WEB_PASSWORD_ENGINE_CANDIDATE_DECISION.md',
    'WEB_PASSWORD_ENGINE_MIGRATION_PLAN.md'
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

    for (const entry of REMOVE_ONLY) {
        removePath(path.join(TARGET, entry));
    }

    console.log(`[offline-pdf-toolkit] synced current workspace into ${TARGET}`);
}

main();

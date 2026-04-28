/**
 * MANDATORY LOGIC GATE
 * Read AGENTS.md and README.md before changing electron bootstrap files.
 */
const { spawn } = require('child_process');
const path = require('path');

const preset = process.argv[2] || 'windows-exe';
const target = process.argv[3] || 'portable';
const builderCli = require.resolve('electron-builder/out/cli/cli.js');

const targetArgs = (() => {
    if (target === 'portable') return ['--win', 'portable'];
    if (target === 'nsis') return ['--win', 'nsis'];
    if (target === 'AppImage') return ['--linux', 'AppImage'];
    if (target === 'dir') {
        if (preset === 'linux-client') return ['--linux', 'dir'];
        if (preset === 'windows-exe') return ['--win', 'dir'];
        return ['--dir'];
    }
    return ['--dir'];
})();

const args = [builderCli, 'build', '--config.extraMetadata.main=tools/electron/main.cjs', ...targetArgs];

const child = spawn(process.execPath, args, {
    cwd: path.resolve(__dirname, '..', '..'),
    stdio: 'inherit',
    env: {
        ...process.env,
        PDF_RUNTIME_PRESET: preset
    }
});

child.on('exit', (code) => process.exit(code || 0));

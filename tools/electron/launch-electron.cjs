/**
 * MANDATORY LOGIC GATE
 * Read AGENTS.md and README.md before changing electron bootstrap files.
 */
const { spawn } = require('child_process');
const path = require('path');

const preset = process.argv[2] || 'windows-exe';
const electronCli = require.resolve('electron/cli.js');
const mainFile = path.resolve(__dirname, 'main.cjs');

const child = spawn(process.execPath, [electronCli, mainFile], {
    cwd: path.resolve(__dirname, '..', '..'),
    stdio: 'inherit',
    env: {
        ...process.env,
        PDF_RUNTIME_PRESET: preset
    }
});

child.on('exit', (code) => process.exit(code || 0));

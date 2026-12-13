import { build } from 'esbuild';
import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'dist-electron');

const isDev = process.argv.includes('--dev');

async function compileElectron() {
  fs.mkdirSync(outDir, { recursive: true });

  await build({
    entryPoints: [
      path.join(rootDir, 'electron', 'main.ts'),
      path.join(rootDir, 'electron', 'preload.ts'),
    ],
    bundle: true,
    platform: 'node',
    target: 'node20',
    format: 'cjs',
    outdir: outDir,
    outExtension: { '.js': '.cjs' },
    external: ['electron'],
    sourcemap: isDev,
    logLevel: 'info',
  });
}

await compileElectron();

if (isDev) {
  const electronBin = path.join(
    rootDir,
    'node_modules',
    '.bin',
    process.platform === 'win32' ? 'electron.cmd' : 'electron'
  );

  const child = spawn(electronBin, ['.'], {
    cwd: rootDir,
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: {
      ...process.env,
      VITE_DEV_SERVER_URL: 'http://localhost:5178',
    },
  });

  child.on('exit', (code) => {
    process.exit(code ?? 0);
  });
}

import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const processes = [
  spawn(process.execPath, ['server.js'], {
    cwd: projectRoot,
    stdio: 'inherit',
  }),
  spawn(process.execPath, [
    join(projectRoot, 'client/node_modules/vite/bin/vite.js'),
    '--host',
    '127.0.0.1',
  ], {
    cwd: join(projectRoot, 'client'),
    stdio: 'inherit',
  }),
];

let isStopping = false;

function stopAll(signal = 'SIGTERM') {
  if (isStopping) return;
  isStopping = true;
  for (const child of processes) {
    if (!child.killed) child.kill(signal);
  }
}

for (const child of processes) {
  child.on('error', (error) => {
    console.error('Could not start a development process:', error.message);
    process.exitCode = 1;
    stopAll();
  });

  child.on('exit', (code, signal) => {
    if (isStopping) return;
    if (signal) {
      console.error(`A development process stopped (${signal}).`);
    } else if (code !== 0) {
      console.error(`A development process exited with code ${code}.`);
    }
    process.exitCode = code || 0;
    stopAll();
  });
}

process.on('SIGINT', () => stopAll('SIGINT'));
process.on('SIGTERM', () => stopAll('SIGTERM'));

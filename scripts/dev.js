const { spawn } = require('node:child_process');
const path = require('node:path');

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const projects = ['backend', 'frontend'];
const children = projects.map((project) => {
  const child = spawn(npm, ['start'], {
    cwd: path.resolve(__dirname, '..', project),
    shell: process.platform === 'win32',
    stdio: 'inherit'
  });

  child.on('error', (error) => {
    console.error(`Could not start ${project}:`, error.message);
    stop(1);
  });
  child.on('exit', (code) => {
    if (!stopping) {
      stop(code ?? 1);
    }
  });

  return child;
});

let stopping = false;

function stop(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (child.exitCode === null) child.kill('SIGTERM');
  }
  process.exitCode = exitCode;
}

process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());

console.log('Starting backend and frontend. Press Ctrl+C to stop both.');

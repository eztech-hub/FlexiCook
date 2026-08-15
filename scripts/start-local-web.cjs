const { spawn } = require('node:child_process');
const path = require('node:path');

const workspace = path.resolve(__dirname, '..');
const node = process.execPath;
const serviceScript = path.join(__dirname, 'local-import-server.cjs');
const expoCli = path.join(workspace, 'node_modules', 'expo', 'bin', 'cli');
const env = {
  ...process.env,
  EXPO_PUBLIC_APP_VARIANT: 'local',
  EXPO_PUBLIC_LOCAL_IMPORT_ENDPOINT:
    process.env.EXPO_PUBLIC_LOCAL_IMPORT_ENDPOINT || 'http://127.0.0.1:8787',
};

const services = spawn(node, [serviceScript], {
  cwd: workspace,
  env,
  stdio: 'inherit',
  windowsHide: true,
});
const expo = spawn(node, [expoCli, 'start', '--web', ...process.argv.slice(2)], {
  cwd: workspace,
  env,
  stdio: 'inherit',
  windowsHide: true,
});

let shuttingDown = false;
const shutdown = (code = 0) => {
  if (shuttingDown) return;
  shuttingDown = true;
  services.kill();
  expo.kill();
  setTimeout(() => process.exit(code), 250).unref();
};

services.on('exit', (code) => {
  if (!shuttingDown) shutdown(code || 1);
});
expo.on('exit', (code) => {
  if (!shuttingDown) shutdown(code || 0);
});
process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

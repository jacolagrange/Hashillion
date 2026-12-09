'use strict';

/**
 * Starts the game server and restarts it after an update from the browser
 * ("Update" button): exit code 75 means restart, 76 means npm install first.
 */
const fs = require('node:fs');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const RESTART = 75;
const REINSTALL = 76;

function start() {
  const env = fs.existsSync(path.join(ROOT, '.env')) ? ['--env-file=.env'] : [];
  const child = spawn(process.execPath, [
    ...env, '--disable-warning=ExperimentalWarning', path.join(__dirname, 'index.js'),
  ], { cwd: ROOT, stdio: 'inherit', env: { ...process.env, HASHILLION_SUPERVISED: '1' } });
  child.on('exit', (code, signal) => {
    if (code === REINSTALL) {
      console.log('Installing updated dependencies…');
      spawnSync('npm', ['install', '--no-audit', '--no-fund'], { cwd: ROOT, stdio: 'inherit', shell: true });
    }
    if (code === RESTART || code === REINSTALL) {
      console.log('Restarting with the update…');
      start();
    } else {
      process.exit(signal ? 0 : code ?? 0);
    }
  });
}

// Ctrl+C reaches the server too; this process just waits for it to exit.
process.on('SIGINT', () => {});
process.on('SIGTERM', () => {});
start();

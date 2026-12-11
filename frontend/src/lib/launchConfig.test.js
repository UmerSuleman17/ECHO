import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const read = (file) => fs.readFileSync(path.join(repoRoot, file), 'utf8');

test('Makefile has a separate Crow API target with Windows socket libraries', () => {
  const makefile = read('Makefile');
  assert.match(makefile, /src\/api\/api_server\.cpp/);
  assert.match(makefile, /echo_api_server/);
  assert.match(makefile, /-lws2_32/);
  assert.match(makefile, /-lmswsock/);
});

test('local API binds to loopback and the Vite proxy targets it', () => {
  assert.match(read('src/api/api_server.cpp'), /\.bindaddr\("127\.0\.0\.1"\)/);
  const viteConfig = read('frontend/vite.config.js');
  assert.match(viteConfig, /http:\/\/127\.0\.0\.1:18080/);
  assert.match(viteConfig, /preview:\s*\{[\s\S]*proxy:/);
});

test('Windows launcher starts the separate API executable and Vite client', () => {
  const launcher = read('start_echo2.bat');
  assert.match(launcher, /echo_api_server\.exe/);
  assert.match(launcher, /npm/);
  assert.match(launcher, /5173/);
});

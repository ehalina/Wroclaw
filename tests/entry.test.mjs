import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkEntry } from '../scripts/check-3d-entry.mjs';

test('3D build includes the drawing code, style, icon and Three.js license', async () => {
  const files = await checkEntry(fileURLToPath(new URL('../www/', import.meta.url)));
  assert(files.has('ambient.mp3'));
  assert(files.has('gate.svg') && files.has('vendor/three/LICENSE.txt'));
});

test('reject a README-only build, a broken import and a remote script', async t => {
  const root = await mkdtemp(join(tmpdir(), 'tumski-build-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await writeFile(join(root, 'README.md'), 'Documentation');
  await assert.rejects(checkEntry(root), /index\.html/);
  const index = join(root, 'index.html');
  await writeFile(index, '<script type="module" src="./start.js"></script>');
  await writeFile(join(root, 'start.js'), 'import("./missing.js")');
  await assert.rejects(checkEntry(root), /missing\.js/);
  await writeFile(index, '<script src="https://example.invalid/third-party.js"></script>');
  await assert.rejects(checkEntry(root), /Expected local resource/);
});

import { readFile } from 'node:fs/promises';
import { extname, resolve, dirname, relative, sep } from 'node:path';

// Follow the literal URLs used by this static app, including the lazy 3D import.
// A browser test also checks the actual requests (including computed URLs).
export async function checkEntry(root) {
  const files = new Set();
  async function visit(name) {
    if (files.has(name)) return;
    if (!name || name === '..' || name.startsWith('..' + sep)) {
      throw new Error('Resource outside www: ' + name);
    }
    const filename = resolve(root, name);
    const contents = await readFile(filename);
    if (!contents.length) throw new Error('Empty resource: ' + name);
    files.add(name);

    let pattern;
    switch (extname(name)) {
      case '.html':
        pattern = /<(?:link|script|img)\b[^>]*?\s(?:href|src)\s*=\s*["']([^"']+)["']/gi;
        break;
      case '.css':
        pattern = /url\(\s*["']?([^)"']+)["']?\s*\)/gi;
        break;
      case '.js':
        pattern = /(?:\bfrom\s+|\bimport\s*(?:\(\s*)?)["']([^"']+)["']/g;
        break;
      default:
        return;
    }
    for (const [, ref] of contents.toString().matchAll(pattern)) {
      if (/^(?:[a-z]+:|\/|\\)/i.test(ref)) throw new Error('Expected local resource: ' + ref);
      const local = decodeURIComponent(ref.split(/[?#]/)[0]);
      await visit(relative(root, resolve(dirname(filename), local)));
    }
  }

  await visit('index.html');
  await visit('vendor/three/LICENSE.txt');
  await visit('vendor/Capacitor-LICENSE.txt');
  for (const name of ['start.js', 'scene.js', 'courtyard.js', 'scene.css', 'vendor/three/three.module.js',
    'vendor/three/three.core.js']) {
    if (!files.has(name)) throw new Error('3D entry does not reference ' + name);
  }
  return files;
}

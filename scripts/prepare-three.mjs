import { copyFile, mkdir } from 'node:fs/promises';

const source = new URL('../node_modules/three/', import.meta.url);
const target = new URL('../www/vendor/three/', import.meta.url);
await mkdir(target, { recursive: true });

for (const name of ['three.core.js', 'three.module.js']) {
  await copyFile(new URL('build/' + name, source), new URL(name, target));
}
await copyFile(new URL('LICENSE', source), new URL('LICENSE.txt', target));
// Capacitor core, Android and iOS ship the same MIT notice.
await copyFile(new URL('../@capacitor/core/LICENSE', source), new URL('../Capacitor-LICENSE.txt', target));

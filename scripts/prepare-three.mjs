import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';

const source = new URL('../node_modules/three/', import.meta.url);
const target = new URL('../www/vendor/three/', import.meta.url);
await mkdir(target, { recursive: true });

for (const name of ['three.core.js', 'three.module.js']) {
  await copyFile(new URL('build/' + name, source), new URL(name, target));
}
// Resolve the three bare imports locally, including offline Capacitor installs.
for (const name of ['loaders/GLTFLoader.js', 'utils/BufferGeometryUtils.js', 'utils/SkeletonUtils.js']) {
  const module = await readFile(new URL('examples/jsm/' + name, source), 'utf8');
  const file = new URL(name, target);
  await mkdir(new URL('.', file), { recursive: true });
  await writeFile(file, module.replaceAll("from 'three'", "from '../three.module.js'"));
}
await copyFile(new URL('LICENSE', source), new URL('LICENSE.txt', target));
// Capacitor core, Android and iOS ship the same MIT notice.
await copyFile(new URL('../@capacitor/core/LICENSE', source), new URL('../Capacitor-LICENSE.txt', target));

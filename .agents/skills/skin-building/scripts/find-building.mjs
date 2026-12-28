// Read-only lookup in the local map. A footprint hit does not establish 3D visibility.
import { readFileSync } from 'node:fs';
import { panels, tiles } from '../../../../www/facade-data.js';

const root = new URL('../../../../', import.meta.url);
const { origin, buildings } = JSON.parse(readFileSync(new URL('www/island.json', root), 'utf8'));
const { views, sourceCommit } = JSON.parse(readFileSync(new URL('docs/tumski-3d/scenes.json', root), 'utf8'));
const short = id => id.toUpperCase().split('-')[1];

function describe([id, blockHeightM, rings, baseY]) {
  const points = rings.flat();
  const xs = points.map(p => p[0]), zs = points.map(p => p[1]);
  const boundsXZ = [[Math.min(...xs), Math.min(...zs)], [Math.max(...xs), Math.max(...zs)]];
  const info = { id, blockHeightM, baseY, boundsXZ };
  if (buildings.filter(([key]) => short(key) === short(id)).length !== 1) {
    return { ...info, warning: 'Короткий ID неоднозначен. Привязки экранов пропущены.' };
  }
  const screens = panels.filter(p => p.id === short(id));
  info.titles = [...new Set(screens.map(p => p.title))];
  const file = panel => 'media/tumski/' + tiles[panel.tile][0] + '.jpg';
  info.references = Object.entries(views)
    .filter(([, view]) => screens.some(p => file(p) === view.preview))
    .map(([scene, view]) => ({
      scene, file: 'www/' + view.preview, books: view.books ?? [],
      approximate: screens.some(p => p.approximate && file(p) === view.preview)
    }));
  return info;
}

function byId(key) {
  const matches = buildings.filter(([id]) => id.toUpperCase() === key || short(id) === key);
  if (!matches.length) throw new Error('В buildings нет такого ID.');
  if (matches.length > 1) throw new Error('Нужен полный ID. Найдены ' + matches.map(([id]) => id).join(', '));
  return [describe(matches[0])];
}

function byView({ position, direction } = {}) {
  const { x, y: z } = position ?? {};
  const { x: dx, y: dy, z: dz } = direction ?? {};
  if (![x, z, dx, dy, dz].every(Number.isFinite)) {
    throw new Error('Нужен JSON со стрелки панели с position.x/y и direction.x/y/z.');
  }
  const norm = Math.hypot(dx, dz);
  if (norm < 1e-8) throw new Error('У вертикального взгляда нет направления на карте.');
  const ux = dx / norm, uz = dz / norm;
  const hits = [];
  for (const building of buildings) {
    let nearest = Infinity;
    for (const ring of building[2]) {
      for (let i = 1; i < ring.length; i++) {
        const [ax, az] = ring[i - 1], [bx, bz] = ring[i];
        const vx = bx - ax, vz = bz - az;
        const det = ux * vz - uz * vx;
        if (Math.abs(det) < 1e-10) continue;
        // Solve camera + distance * direction = a + t * (b - a) in XZ.
        const distance = ((ax - x) * vz - (az - z) * vx) / det;
        const t = ((ax - x) * uz - (az - z) * ux) / det;
        if (distance >= 0 && t >= 0 && t <= 1) nearest = Math.min(nearest, distance);
      }
    }
    if (Number.isFinite(nearest)) hits.push({ building, distance: nearest });
  }
  if (!hits.length) throw new Error('По направлению взгляда нет пересечений с контурами зданий.');
  return hits.sort((a, b) => a.distance - b.distance).slice(0, 3).map(({ building, distance }) => ({
    ...describe(building), distanceXZ: distance, hitXZ: [x + distance * ux, z + distance * uz]
  }));
}

try {
  const [query, ...extra] = process.argv.slice(2);
  if (!query || extra.length) throw new Error('Передайте один ID или --view и JSON через stdin.');
  const candidates = query === '--view' ? byView(JSON.parse(readFileSync(0, 'utf8')) ?? {}) : byId(query.toUpperCase());
  console.log(JSON.stringify({ origin, sourceCommit, candidates }, null, 2));
} catch (error) {
  console.error(error instanceof SyntaxError ? 'Ожидается корректный JSON ракурса.' : error.message);
  process.exitCode = 1;
}

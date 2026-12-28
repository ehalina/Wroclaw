// Storywalk screens. Slots use a 16 × 16 grid, with an extruded edge for mipmaps.
export const atlasSize = 2048;
export const gutter = 8;
export const tiles = {
  northTower: ['tumski_06', 0,0,2,8],
  southTower: ['tumski_06', 2,0,2,8],
  portal:     ['tumski_18', 4,0,3,8],
  brick:      ['tumski_05', 7,0,5,3],
  cream:      ['tumski_05', 12,0,4,3],
  square:     ['tumski_22', 7,3,5,3],
  pink:       ['tumski_04', 12,3,4,3],
  ochre:      ['tumski_06', 7,6,5,3],
  arcade:     ['tumski_22', 12,6,4,3],
  bridgeL:    ['tumski_03', 0,8,3,3],
  bridgeR:    ['tumski_03', 3,8,3,3],
  nearArcade: ['tumski_22', 6,8,1,1],
  giles:      ['dwor_01', 6,9,2,3],
  gate:       ['dwor_01', 8,9,2,3],
  cross:      ['tumski_16', 10,9,3,3],
  corner:     ['tumski_11', 13,9,3,3],
  nave:       ['tumski_11', 0,11,6,2],
  garden:     ['ogrud_07', 0,13,6,3],
  lancet:     ['tumski_24', 6,12,2,4],
  chapelL:    ['tumski_09', 8,12,2,4],
  chapelR:    ['tumski_09', 10,12,2,4],
  courtyard:  ['dwor_07', 12,12,2,2],
  redRoof:    ['tumski_14', 14,12,2,2],
  byStatue:   ['tumski_04', 12,14,4,2]
};

// Left and right ends as seen from the street, on the same lines as walk.js.
// IDs are the unique second group of the island.json building identifiers.
function panel(id, title, tile, wall, height, approximate = true) {
  return { id, title, tile, wall, height, approximate };
}

const cathedral = 'Собор Иоанна Крестителя';
const cross = 'Костёл Святого Креста и св. Варфоломея';
const north = 'Кафедральная улица · северная сторона';
const south = 'Кафедральная улица · южная сторона';
const giles = 'Костёл св. Эгидия · Клёцковые ворота';

export const panels = [
  panel('CAA2', cathedral, 'northTower', [67.24,-40.49,68.88,-32.12], 56.5, false),
  panel('CAA2', cathedral + ' · портал', 'portal', [68.88,-32.12,70.54,-23.65], 32.25),
  panel('CAA2', cathedral, 'southTower', [70.54,-23.65,72.18,-15.28], 56.5, false),
  panel('CAA2', cathedral + ' · южная стена', 'nave', [106.97,-19.5,130.05,-24.01], 12.45, false),
  panel('CAA2', cathedral + ' · часовни', 'chapelL', [163.08,-31.44,161.54,-39.14], 12.45),
  panel('CAA2', cathedral + ' · часовни', 'chapelR', [155.96,-53.41,154.79,-62.8], 12.45),

  panel('407F', north, 'brick', [-12.37,-59.31,9.3,-56.03], 10.1),
  panel('407F', north, 'cream', [9.3,-56.03,30.5,-52.62], 10.1),
  panel('407F', north, 'square', [30.5,-52.62,51.18,-49.38], 10.1),
  panel('407F', north, 'square', [51.18,-49.38,59.33,-48.45], 10.1),
  panel('75DA', south, 'ochre', [7.7,-38.84,-13.13,-42.96], 10.25),
  panel('75DC', south, 'nearArcade', [26.57,-32.24,7.7,-38.84], 10.75),
  panel('75DC', south, 'arcade', [33.39,-29.73,26.57,-32.24], 10.75),
  panel('75DC', south, 'ochre', [51.83,-22.91,33.39,-29.73], 10.75),
  panel('75DE', 'Кафедральная площадь · дом напротив собора', 'corner', [120.59,-2.51,104.27,.67], 10.45),
  panel('752C', 'Кафедральная площадь · дом с красной крышей', 'redRoof', [136.09,-5.96,138.62,5.53], 11.95),

  panel('C9F6', 'У Тумского моста · слева при входе', 'bridgeL', [-143.16,-115.02,-146.16,-101.2], 10.25),
  panel('A061', 'У Тумского моста · справа при входе', 'bridgeR', [-147.89,-93.72,-150.68,-82.57], 9.35),
  panel('75D8', 'У памятника Яну Непомуцкому', 'byStatue', [-104.89,-95.99,-104.51,-116.49], 14.55),
  panel('CFB8', south, 'pink', [-93.33,-72.04,-118.72,-86.6], 8.4),
  panel('C9F4', cross, 'cross', [-86.8,-134.09,-87.8,-125.59], 21.95),
  panel('C9F4', cross, 'lancet', [-86.07,-140.24,-86.66,-135.85], 21.95),
  panel('C9F4', cross, 'lancet', [-88,-124,-88.57,-119.17], 21.95),
  panel('C9F4', cross, 'lancet', [-51.4,-119.39,-47.05,-118.87], 21.95, false),
  panel('C9F4', cross, 'lancet', [-45.32,-118.66,-41.16,-118.16], 21.95, false),
  panel('C9F4', cross, 'lancet', [-39.7,-117.98,-35.49,-117.48], 21.95, false),

  panel('CB4F', giles, 'giles', [137.22,-74.47,141.13,-73.9], 7.95, false),
  panel('CB4F', giles, 'giles', [142.78,-74.5,145.24,-75.42], 7.95, false),
  panel('CB4F', giles, 'courtyard', [138.38,-86.79,125.97,-87.69], 9.95, false),
  panel('7470', 'Дом у Клёцковых ворот', 'gate', [147.99,-84.3,147.4,-94.5], 15.55),
  panel('7FC4', 'Сад Папского богословского факультета', 'garden', [45.14,53.28,72.12,52.66], 6.55),
  panel('7FC4', 'Сад Папского богословского факультета', 'garden', [78.67,52.5,100.8,51.95], 6.55)
];

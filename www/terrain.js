// The ground mesh and the camera use the same NE–SW diagonal in each cell.
// Rows run south. Heights are centimetres relative to the cathedral plaza.
export function groundHeight(grid, x, z) {
  return grid.roadHeight?.(x,z) ?? terrainHeight(grid,x,z);
}

export function terrainHeight(grid, x, z) {
  const gx = (x-grid.x)/grid.step, gz = (z-grid.z)/grid.step;
  const i = Math.floor(gx), j = Math.floor(gz);
  const u = gx-i, v = gz-j;
  const north = grid.cm[j], south = grid.cm[j+1];
  if (u+v <= 1) return ((1-u-v)*north[i] + u*north[i+1] + v*south[i]) / 100;
  return ((u+v-1)*south[i+1] + (1-u)*south[i] + (1-v)*north[i+1]) / 100;
}

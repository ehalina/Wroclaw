const radius = .28;
const speed = 2.2;
const clamp = (value, limit) => Math.max(-limit, Math.min(value, limit));

// Resolve a circle against the nearest point of each rotated rectangle.
// Only the normal component is removed, so the walker can slide along a wall.
function slide(point, box) {
  const x = point.x - box.x, z = point.z - box.z;
  const u = x * box.cos - z * box.sin;
  const v = x * box.sin + z * box.cos;
  const du = u - clamp(u, box.halfWidth);
  const dv = v - clamp(v, box.halfDepth);
  const distance = Math.hypot(du, dv);
  if (distance >= radius || !distance) return;
  const push = radius / distance - 1;
  point.x += (du * box.cos + dv * box.sin) * push;
  point.z += (dv * box.cos - du * box.sin) * push;
}

export function walk(point, yaw, right, forward, seconds, boxes) {
  const distance = speed * Math.min(seconds, .1) / Math.max(1, Math.hypot(right, forward));
  // Limit each step to less than the radius even after a slow frame.
  const dx = (right * Math.cos(yaw) - forward * Math.sin(yaw)) * distance;
  const dz = (-forward * Math.cos(yaw) - right * Math.sin(yaw)) * distance;
  point.x += dx;
  point.z += dz;
  for (let pass = 0; pass < 3; pass++) {
    point.x = clamp(point.x, 7.6);
    point.z = clamp(point.z, 9.7);
    for (const box of boxes) slide(point, box);
  }
}

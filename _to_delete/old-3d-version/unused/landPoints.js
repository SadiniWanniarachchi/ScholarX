import { LAND_MASK, LAND_POINTS } from './land';

// Unpacks the land mask into points on a sphere of radius 1
export const LAND = (() => {
  const bits = atob(LAND_MASK);
  const golden = Math.PI * (3 - Math.sqrt(5));
  const pts = [];
  for (let i = 0; i < LAND_POINTS; i++) {
    if (!(bits.charCodeAt(i >> 3) & (1 << (i & 7)))) continue;
    const y = 1 - ((i + 0.5) / LAND_POINTS) * 2;
    const r = Math.sqrt(1 - y * y);
    pts.push([r * Math.sin(golden * i), y, r * Math.cos(golden * i)]);
  }
  return pts;
})();

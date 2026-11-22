// Acak berbenih + helper umum. Semua benda alam harus pakai benih sendiri supaya hasil tidak simetris dan bisa diulang persis.
export const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const eio = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
// hash posisi: verteks yang berbagi koordinat bergeser sama, jadi mesh tidak retak
export const hashP = (x, y, z, k) => { let h = Math.round(x * 997) * 73856093 ^ Math.round(y * 997) * 19349663 ^ Math.round(z * 997) * 83492791 ^ k * 2654435761; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296 - .5; };
export const jitter = (geo, amt, k) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), l = Math.hypot(x, y, z) || 1, d = 1 + 2 * amt * hashP(x, y, z, k); p.setXYZ(i, x * d, y * d, z * d); } geo.computeVertexNormals(); return geo; };
// Poisson disk sederhana di bidang xz. area=[x0,x1,z0,z1]; ok(x,z) menolak titik terlarang.
export function poisson(R, { count, min, area, ok = () => true, tries = 600 }) {
  const pts = []; const [x0, x1, z0, z1] = area;
  for (let t = 0; t < tries && pts.length < count; t++) { const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0); if (!ok(x, z)) continue; if (pts.some(p => Math.hypot(p[0] - x, p[1] - z) < min)) continue; pts.push([x, z]); }
  return pts;
}

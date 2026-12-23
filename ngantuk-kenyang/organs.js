// Organ prosedural: otak, lambung, usus halus + besar, hati, paru, jantung, pembuluh darah. Satuan = satuan tubuh (pinggul y 0, puncak kepala y 4.85).
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// noise nilai 3D berbenih
export function noise3(seed) {
  const h = (x, y, z) => { let n = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ Math.imul(seed, 2654435761); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; }, s = t => t * t * (3 - 2 * t), L = (a, b, t) => a + (b - a) * t;
  return (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = s(x - X), v = s(y - Y), w = s(z - Z); return L(L(L(h(X, Y, Z), h(X + 1, Y, Z), u), L(h(X, Y + 1, Z), h(X + 1, Y + 1, Z), u), v), L(L(h(X, Y, Z + 1), h(X + 1, Y, Z + 1), u), L(h(X, Y + 1, Z + 1), h(X + 1, Y + 1, Z + 1), u), v), w); };
}
// tekstur jaringan: bercak merah muda halus (warna) + butir halus (bump), dipakai semua organ
let TX = null; function tissue() { if (TX) return TX; const N = 256, n = noise3(91), mk = f => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = f(i / N, j / N), k = (j * N + i) * 4; im.data[k] = q[0]; im.data[k + 1] = q[1]; im.data[k + 2] = q[2]; im.data[k + 3] = 255; } x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(5, 2); t.anisotropy = 8; return t; };
  const map = mk((u, v) => { const a = n(u * 5, v * 5, 1) * .6 + n(u * 13, v * 13, 4) * .4, s = Math.max(0, Math.min(1, (a - .3) / .4)), vn = Math.pow(1 - Math.abs(2 * n(u * 7 + 3, v * 7, 8) - 1), 14); return [255 - 18 * vn, 208 + 47 * s - 95 * vn, 204 + 51 * s - 90 * vn]; }); map.colorSpace = THREE.SRGBColorSpace;
  const bump = mk((u, v) => { const a = 255 * (n(u * 30, v * 30, 2) * .6 + n(u * 62, v * 62, 6) * .4); return [a, a, a]; }); return TX = { map, bump }; }
export const wet = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, map: tissue().map, bumpMap: tissue().bump, bumpScale: .9, roughness: .42, clearcoat: .7, clearcoatRoughness: .28, sheen: .4, sheenColor: new THREE.Color('#ffd0c8'), ...o });
// tabung dengan jari-jari berubah r(f), ujung membulat
export function vtube(pts, r, { seg = 120, rs = 22, close = true } = {}) {
  const cv = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal'), g = new THREE.TubeGeometry(cv, seg, 1, rs, false), p = g.attributes.position, v = V(0, 0, 0);
  for (let i = 0; i < p.count; i++) { const f = Math.floor(i / (rs + 1)) / seg, c = cv.getPointAt(f); v.fromBufferAttribute(p, i).sub(c); let k = r(f); if (close) { const e = Math.min(f, 1 - f) * seg / 5; if (e < 1) k *= Math.sqrt(Math.max(0, 1 - (1 - e) * (1 - e))); } v.multiplyScalar(k).add(c); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); g.userData.curve = cv; return g;
}
const keys = a => f => { const x = f * (a.length - 1), i = Math.min(a.length - 2, Math.floor(x)), t = x - i, s = t * t * (3 - 2 * t); return a[i] + (a[i + 1] - a[i]) * s; };
const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
function blob(rx, ry, rz, seed, amp, mat, warp) { const n = noise3(seed), g = new THREE.SphereGeometry(1, 72, 54), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + (n(x * 2 + 5, y * 2 + 5, z * 2 + 5) - .5) * amp; [x, y, z] = warp ? warp(x, y, z) : [x, y, z]; p.setXYZ(i, x * rx * k, y * ry * k, z * rz * k); } g.computeVertexNormals(); return mesh(g, mat); }

export function buildBrain() {
  const G = new THREE.Group(), n = noise3(17), n2 = noise3(29), A = new THREE.Color('#f7b3ae'), B = new THREE.Color('#b9505f'), c = new THREE.Color();
  const g = new THREE.SphereGeometry(1, 260, 200), p = g.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), sx = x < 0 ? 40 : 0;
    const w = n2(x * 2.4 + 9 + sx, y * 2.4 + 9, z * 2.4 + 9) * 1.5, f = n(x * 2.7 + 20 + sx + w, y * 2.7 + 20 + w, z * 2.7 + 20 - w), e = Math.abs(Math.sin(f * 15)), gr = Math.pow(1 - e, 2.2);   // lekuk (gyrus dan sulcus)
    const fis = Math.exp(-Math.pow(x / .055, 2)) * (y > -.5 ? 1 : .3), d = 1 - .105 * gr - .2 * fis, fl = y < -.35 ? 1 - .28 * (-.35 - y) : 1;
    p.setXYZ(i, x * .72 * d, y * .6 * d * fl, z * .84 * d); c.copy(A).lerp(B, Math.min(1, gr * .85 + fis * .8)); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); G.add(mesh(g, wet('#ffffff', { vertexColors: true, roughness: .5 })));
  const cb = new THREE.SphereGeometry(1, 80, 80), q = cb.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i), k = 1 - .05 * Math.pow(Math.abs(Math.sin(y * 16)), .5); q.setXYZ(i, q.getX(i) * .42 * k, y * .24 * k, q.getZ(i) * .3 * k); } cb.computeVertexNormals(); const m = mesh(cb, wet('#d98a86')); m.position.set(0, -.46, -.42); G.add(m);
  G.add(mesh(vtube([[0, -.3, -.12], [0, -.6, -.16], [0, -.92, -.2]], keys([.17, .15, .1]), { seg: 30 }), wet('#eec0ae'))); return G;
}
export function buildStomach() {
  const G = new THREE.Group(); const body = mesh(vtube([[.02, 1.98, -.05], [.06, 1.6, .02], [.24, 1.42, .1], [.5, 1.3, .16], [.58, 1.02, .2], [.38, .8, .24], [.08, .78, .2], [-.14, .86, .12]], keys([.07, .075, .16, .33, .36, .29, .17, .08]), { seg: 160, rs: 36 }), wet('#ee9a86')); G.add(body);
  const cu = body.geometry.userData.curve, vm = wet('#c9525a'); for (let k = 0; k < 4; k++) { const pts = []; for (let i = 0; i <= 8; i++) { const f = .42 + i * .045, c = cu.getPointAt(f), a = .55 + k * .32 + Math.sin(i * 1.3 + k * 2) * .12, r = keys([.07, .075, .16, .33, .36, .29, .17, .08])(f) * 1.0; pts.push([c.x + Math.cos(a) * r * .75, c.y + (k - 1.5) * .06, c.z + Math.sin(a) * r * .985]); } G.add(mesh(vtube(pts, f => .012 * (1 - .6 * f), { seg: 40, rs: 7 }), vm)); }
  return G;
}
export function buildGut() {
  const G = new THREE.Group(), a = []; const rows = [.66, .53, .4, .27, .14]; rows.forEach((y, r) => { const s = r % 2 ? -1 : 1, w = .4 - r * .025; for (let i = 0; i <= 4; i++) { const x = s * (-w + i / 4 * 2 * w); a.push([x + Math.sin(i * 2 + r) * .02, y + (i % 2 ? .035 : -.03) + Math.sin(r * 3 + i) * .015, .2 + (i % 2 ? .07 : 0) + Math.sin(r * 2.1) * .04]); } });
  const sm = mesh(vtube(a, f => .083 + .006 * Math.sin(f * 190), { seg: 520, rs: 18 }), wet('#f3a99b')); G.add(sm); G.userData.small = sm.geometry.userData.curve;
  const big = [[-.3, .03, .1], [-.6, .1, .12], [-.68, .42, .1], [-.62, .76, .1], [-.3, .84, .06], [.1, .78, .04], [.45, .86, .02], [.68, .72, .06], [.7, .38, .1], [.6, .08, .12], [.3, -.04, .1], [.05, -.1, .02]];
  G.add(mesh(vtube(big, f => .118 + .026 * Math.abs(Math.sin(f * 62)), { seg: 420, rs: 20 }), wet('#cf7468'))); return G;
}
export const buildLiver = () => { const m = blob(.54, .35, .32, 5, .12, wet('#8e3b35'), (x, y, z) => [x, y * (.62 - .4 * x), z]); m.position.set(-.3, 1.24, .1); m.rotation.z = .12; return m; };
export function buildLungs() { const G = new THREE.Group(); for (const s of [-1, 1]) { const m = blob(.36, .62, .34, 8 + s, .1, wet('#e9b3b6', { roughness: .6 }), (x, y, z) => [x * (1 - .35 * Math.max(0, y)), y, z]); m.position.set(s * .5, 1.86, -.14); G.add(m); } return G; }
export function buildHeart() { const G = new THREE.Group(), m = blob(.24, .3, .22, 12, .1, wet('#c93440'), (x, y, z) => [x * (1 + .3 * y), y, z]); m.rotation.z = .45; G.add(m); G.position.set(.07, 1.78, .22); return G; }
// pembuluh: aorta turun, cabang ke lambung dan usus, dua arteri ke kepala. curves dipakai untuk butir aliran.
export function buildVessels() {
  const G = new THREE.Group(), m = wet('#e0303c', { emissive: new THREE.Color('#7a0a12'), emissiveIntensity: .5 }), curves = {};
  const add = (id, pts, r0, r1, seg = 70) => { const g = vtube(pts, f => r0 + (r1 - r0) * f, { seg, rs: 14 }); G.add(mesh(g, m)); curves[id] = g.userData.curve; };
  add('aorta', [[.05, 1.95, .2], [.0, 2.2, .16], [-.1, 2.14, .2], [-.12, 1.8, .4], [-.1, 1.3, .46], [-.05, .95, .5], [0, .7, .46]], .06, .05);
  const R = [[-.52, .52], [-.36, .3], [-.12, .16], [.14, .16], [.38, .3], [.54, .54]]; R.forEach(([x, y], i) => add('gut' + i, [[-.03, .86, .5], [x * .35, .74 - Math.abs(x) * .1, .5], [x * .75, y + .14, .45], [x, y, .36]], .036, .014, 40));
  add('stom', [[-.09, 1.2, .47], [.1, 1.16, .56], [.34, 1.2, .56], [.56, 1.12, .5]], .036, .014, 40);
  G.userData.curves = curves; return G;
}

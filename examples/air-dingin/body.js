// Tokoh dan organ: satu profil badan dipakai untuk pelari di taman DAN badan terbelah, supaya orangnya sama. Depan = -x, atas = +y, bidang potong z = 0.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mulberry } from './engine/rng.js';
export const SKIN = '#e2a47c', SHIRT = '#2fa79b', HAIR = '#3a2a26', BAND = '#ff7a3d';
// y, depan, belakang, setengah lebar
const T = [[-5.2, 1.42, 1.3, 1.72], [-4.2, 1.56, 1.32, 1.74], [-3, 1.62, 1.44, 1.86], [-1.9, 1.7, 1.62, 2.06], [-1.15, 1.56, 1.66, 2.1], [-.6, 1.2, 1.54, 1.86], [-.2, .88, 1.3, 1.34], [.2, .68, 1.1, .92], [.75, .64, 1.02, .79], [1.08, .84, 1.02, .84], [1.32, 1.24, 1.08, .96], [1.6, 1.45, 1.2, 1.08], [2.1, 1.54, 1.5, 1.24], [2.6, 1.55, 1.8, 1.32], [3.1, 1.55, 1.97, 1.37], [3.5, 1.61, 2.02, 1.39], [4.1, 1.5, 1.95, 1.31], [4.6, 1.1, 1.6, 1.03], [4.88, .55, 1.1, .6], [5, .0, .5, .02]];
function pchip(xs, ys) { const n = xs.length, h = [], d = [], m = []; for (let i = 0; i < n - 1; i++) { h[i] = xs[i + 1] - xs[i]; d[i] = (ys[i + 1] - ys[i]) / h[i]; }
  m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] <= 0) m[i] = 0; else { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / d[i - 1] + b / d[i]); } }
  return x => { let i = 0; while (i < n - 2 && x > xs[i + 1]) i++; const s = Math.min(1, Math.max(0, (x - xs[i]) / h[i])), s2 = s * s, s3 = s2 * s; return (2 * s3 - 3 * s2 + 1) * ys[i] + (s3 - 2 * s2 + s) * h[i] * m[i] + (-2 * s3 + 3 * s2) * ys[i + 1] + (s3 - s2) * h[i] * m[i + 1]; }; }
const ys = T.map(r => r[0]), F = pchip(ys, T.map(r => r[1])), B = pchip(ys, T.map(r => r[2])), Wd = pchip(ys, T.map(r => r[3]));
const G = (a, s) => Math.exp(-a * a / (s * s));
const bump = (y, z) => .5 * G(z, .3) * (y < 2.58 ? G(y - 2.58, .15) : G(y - 2.58, .42)) + .11 * G(z, .3) * (G(y - 2.21, .09) + G(y - 1.99, .09)) + .1 * G(z, .42) * G(y - 1.55, .24) + .06 * G(Math.abs(z) - .5, .35) * G(y - 3.42, .16) - .09 * G(Math.abs(z) - .52, .26) * G(y - 3.08, .2);
// titik permukaan: th 0 = depan, PI = belakang; side -1 = z negatif, +1 = z positif
export function surf(y, th, side = -1, inf = 0) { const f = F(y) + inf, b = B(y) + inf, w = Wd(y) + inf, mid = (b - f) / 2, half = (b + f) / 2, z = side * w * Math.sin(th), c = Math.cos(th); return new THREE.Vector3(mid - half * c - (c > 0 ? bump(y, z) * Math.min(1, c * 2.5) : 0), y, z); }
export function shell(y0, y1, { side = -1, inf = 0, rows = 90, cols = 44, low = null, wob = 0 } = {}) {
  const p = [], ix = []; for (let r = 0; r <= rows; r++) { for (let c = 0; c <= cols; c++) { const l0 = low ? low(Math.PI * c / cols) : y0, y = l0 + (y1 - l0) * r / rows; const v = surf(y, Math.PI * c / cols, side, inf + wob * (Math.sin(c * .5 + r * .11) * .6 + Math.sin(c * .23 - r * .17) * .4)); p.push(v.x, v.y, v.z); } }
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const a = r * (cols + 1) + c, b = a + 1, d = a + cols + 1, e = d + 1; side < 0 ? ix.push(a, d, b, b, d, e) : ix.push(a, b, d, b, e, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const mat = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .62, metalness: 0, side: THREE.DoubleSide, ...o });
const add = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const HAIRLINE = th => 4.2 - 2.0 * Math.pow(Math.min(1, th / 2.5), 1.6) + .1 * Math.sin(th * 13);
// satu sisi kepala+dada: kulit, kaus, rambut, ikat kepala, telinga, mata
export function sideHalf(side) {
  const g = new THREE.Group(), sk = mat(SKIN);
  add(g, shell(-.35, 5, { side, rows: 150 }), sk); add(g, shell(-5.2, -.1, { side, inf: .06, rows: 60 }), mat(SHIRT, { roughness: .85 }));
  add(g, shell(-.16, -.02, { side, inf: .1, rows: 6 }), mat('#1f7f76', { roughness: .85 }));
  add(g, shell(2.0, 5, { side, inf: .13, rows: 90, cols: 110, wob: .045, low: HAIRLINE }), mat(HAIR, { roughness: .75 }));
  add(g, shell(3.78, 4.14, { side, inf: .19, rows: 8 }), mat(BAND, { roughness: .8 }));
  { const e = add(g, new THREE.SphereGeometry(.34, 24, 16), sk, .3, 2.85, side * (Wd(2.85) + .02)); e.scale.set(.75, 1.15, .35); e.rotation.y = side * .3; const i = add(g, new THREE.SphereGeometry(.2, 20, 14), mat('#c98560'), .27, 2.86, side * (Wd(2.85) + .1)); i.scale.set(.7, 1.1, .35); }
  { const th = .46, p = surf(3.06, th, side, .0), e = add(g, new THREE.SphereGeometry(.13, 24, 18), mat('#fffdf8', { roughness: .25 }), p.x + .05, p.y, p.z); e.userData.eye = true; e.scale.set(.75, 1.2, 1); const q = add(g, new THREE.SphereGeometry(.11, 20, 14), mat('#201a1c', { roughness: .15 }), p.x - .055, p.y, p.z); q.userData.eye = true; q.scale.set(.6, 1.25, 1); add(g, new THREE.SphereGeometry(.032, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff' }), p.x - .12, p.y + .06, p.z + .03).userData.eye = true;
    const br = new THREE.CatmullRomCurve3([.24, .44, .68].map((a, i) => surf(3.42 + [0, .08, .02][i], a, side, .03))); add(g, new THREE.TubeGeometry(br, 14, .055, 8), mat(HAIR)); }
  { const c = new THREE.CatmullRomCurve3([0, .12, .24, .34].map((a, i) => surf(2.1 + [0, .0, .02, .075][i], a, side, .012))); add(g, new THREE.TubeGeometry(c, 20, .032, 8), mat('#8a3b3a')); }
  return g;
}
// kontur profil di z=0 (dipakai muka potong)
export function profile(inf = 0, n = 260) { const a = [], b = []; for (let i = 0; i <= n; i++) { const y = -5.2 + 10.2 * i / n, k = y < -.1 ? .06 : 0; a.push(surf(y, 0, -1, inf + k)); b.push(surf(y, Math.PI, -1, inf + k)); } return [...a, ...b.reverse()].map(v => new THREE.Vector2(v.x, v.y)); }
const PX = 200, OX = 2.7, OY = 5.3, X = x => (x + OX) * PX, Y = y => (OY - y) * PX;
// Muka potong: digambar di kanvas dalam koordinat badan
function capTexture() {
  const c = document.createElement('canvas'); c.width = OX * 2 * PX; c.height = (OY + 5.3) * PX; const x = c.getContext('2d'), P = profile();
  const path = (pts, close = true) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(X(a), Y(b)) : x.moveTo(X(a), Y(b))); if (close) x.closePath(); }, sm = (pts, close = true) => { const k = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], 0)), close, 'centripetal').getPoints(90).map(v => [v.x, v.y]); path(k, close); };
  const fill = (f, s, w = 5) => { x.fillStyle = f; x.fill(); if (s) { x.lineWidth = w; x.strokeStyle = s; x.stroke(); } };
  x.lineJoin = x.lineCap = 'round'; const PP = P.map(v => [v.x, v.y]);
  path(PP); x.save(); x.clip(); x.fillStyle = '#dd8473'; x.fillRect(0, 0, c.width, c.height);
  const R = mulberry(8); x.strokeStyle = 'rgba(255,215,195,.22)'; for (let i = 0; i < 260; i++) { const a = -2 + R() * 4, b = -5.2 + R() * 7; x.lineWidth = 2 + R() * 4; x.beginPath(); x.moveTo(X(a), Y(b)); x.quadraticCurveTo(X(a + .06), Y(b - .25), X(a - .02), Y(b - .4 - R() * .4)); x.stroke(); }
  // rongga dada dan perut
  sm([[-1.2, -1.1], [-.3, -.62], [.55, -1.0], [.66, -2.4], [.2, -2.95], [-.6, -2.75], [-1.3, -3.05], [-1.42, -2]]); fill('#c9606a', '#8e3b4b'); 
  sm([[-1.3, -3.25], [-.5, -2.98], [.3, -3.15], [.66, -3.5], [.6, -5.6], [-1.25, -5.6]]); fill('#a94a5c', '#7d3043');
  // tengkorak + rongga otak
  sm([[-1.36, 3.35], [-1.25, 4.1], [-.75, 4.62], [.3, 4.82], [1.25, 4.52], [1.76, 3.8], [1.68, 3.1], [1.3, 2.62], [.75, 2.6], [.2, 2.95], [-.6, 3.05]]); x.lineWidth = 46; x.strokeStyle = '#f3e4c6'; x.stroke(); fill('#7d3043', '#b98d6a', 6);
  // rongga hidung dan mulut sampai tenggorokan
  sm([[-1.72, 2.5], [-1.45, 3.0], [-.7, 2.95], [.05, 2.72], [.42, 2.3], [.4, 1.5], [.32, 1.1], [.1, 1.15], [.08, 1.8], [-.05, 2.4], [-.6, 2.52], [-1.3, 2.5]]); fill('#8e3145', '#6a2236');
  x.strokeStyle = '#d97f86'; x.lineWidth = 17; for (const y of [2.62, 2.78]) { x.beginPath(); x.moveTo(X(-1.4), Y(y)); x.quadraticCurveTo(X(-.9), Y(y + .1), X(-.3), Y(y)); x.stroke(); }
  sm([[-1.66, 2.09], [-1.35, 2.34], [-.7, 2.44], [-.1, 2.3], [.2, 1.8], [.12, 1.2], [-.25, 1.35], [-.7, 1.62], [-1.3, 1.78]]); fill('#6e2036', '#54162a');
  // rahang
  sm([[-1.42, 1.72], [-1.2, 1.7], [-1.12, 1.45], [-1.3, 1.36], [-1.46, 1.5]]); fill('#f3e4c6', '#b98d6a');
  // batang tenggorok (jalan napas)
  sm([[-.32, 1.1], [-.05, 1.12], [-.08, .2], [-.1, -.9], [-.2, -1.45], [-.42, -1.4], [-.4, -.4], [-.36, .4]]); fill('#f0c9b8', '#a5605f'); x.strokeStyle = '#fff3e4'; x.lineWidth = 13; for (let y = .85; y > -1.2; y -= .2) { x.beginPath(); x.moveTo(X(-.36), Y(y)); x.lineTo(X(-.12), Y(y)); x.stroke(); }
  // tulang belakang + sumsum
  x.strokeStyle = '#ffe08a'; x.lineWidth = 34; x.beginPath(); x.moveTo(X(.98), Y(2.5)); x.quadraticCurveTo(X(.86), Y(0), X(1.08), Y(-5.4)); x.stroke();
  for (let i = 0; i < 17; i++) { const y = 1.95 - i * .45, a = .62 + .16 * Math.pow((i) / 16, 1.4) - .04 * Math.sin(i * .4), h = .32; x.beginPath(); x.roundRect(X(a - .16), Y(y), .33 * PX, h * PX, 14); fill('#f3e4c6', '#b98d6a', 5); x.beginPath(); x.roundRect(X(a + .42), Y(y - .04), .24 * PX, h * .7 * PX, 14); fill('#f3e4c6', '#b98d6a', 4); }
  x.restore(); path(PP); x.lineWidth = 34; x.strokeStyle = SKIN; x.stroke(); path(PP); x.lineWidth = 10; x.strokeStyle = '#fbe3cd'; x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function capMesh() { const s = new THREE.Shape(profile()), g = new THREE.ShapeGeometry(s), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + OX) / (2 * OX), (p.getY(i) + 5.3) / (OY + 5.3)); return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: capTexture(), roughness: .75, side: THREE.DoubleSide, color: '#d9d2d2' })); }
// selongsong sepanjang kurva dengan jari-jari berubah
export function sweep(pts, rFn, { seg = 90, rad = 28, open = 1, sz = 1 } = {}) { const cv = pts.isCurve ? pts : new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), fr = cv.computeFrenetFrames(seg), p = [], ix = [], up = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= seg; i++) { const u = i / seg, c = cv.getPointAt(u), tn = fr.tangents[i], a = new THREE.Vector3().crossVectors(up, tn).normalize(), r = rFn(u); for (let j = 0; j <= rad; j++) { const h = j / rad * Math.PI * 2 * open + Math.PI * (1 - open) - Math.PI / 2 + Math.PI; const v = c.clone().addScaledVector(a, Math.cos(h) * r).add(new THREE.Vector3(0, 0, Math.sin(h) * r * sz)); p.push(v.x, v.y, v.z); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, d = a + rad + 1; ix.push(a, a + 1, d, a + 1, d + 1, d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); g.userData = { curve: cv, seg, rad }; return g; }

const pivot = (g, [x, y, z]) => { g.children.forEach(c => { c.position.x -= x; c.position.y -= y; c.position.z -= z; }); return g; };
export const PIV = { otak: [.2, 3.85, 0], mulut: [-.6, 2, 0], tenggorokan: [.2, 0, 0], saraf: [.2, 2.3, 0], lambung: [-.25, -4, 0] };
export function brain() {
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(1, 220, 150), p = geo.attributes.position, col = [], A = new THREE.Color('#e8807f'), D = new THREE.Color('#8f2f45'), q = new THREE.Color();
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const wx = x + .22 * Math.sin(y * 5 + z * 3) + .12 * Math.sin(z * 9 + x * 4), wy = y + .2 * Math.sin(x * 6 + 1.3) + .1 * Math.sin(z * 8 - y * 5), v = Math.abs(Math.sin(wx * 8.5 + Math.sin(wy * 7) * 1.5)), s = Math.pow(1 - v, 3.2), k = 1 - .13 * s; q.copy(A).lerp(D, Math.min(1, s * 1.25)); col.push(q.r, q.g, q.b);
    const fl = y < 0 ? .72 : 1; p.setXYZ(i, x * 1.42 * k, y * .86 * fl * k, z * .8 * k); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); const m = add(g, geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .42, clearcoat: .35, clearcoatRoughness: .4 }), .2, 3.88, 0); g.userData.cortex = m;
  const cg = new THREE.SphereGeometry(1, 60, 90), cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) { const y = cp.getY(i), k = 1 - .07 * Math.pow(Math.abs(Math.sin(y * 16)), .5); cp.setXYZ(i, cp.getX(i) * .52 * k, y * .4, cp.getZ(i) * .55 * k); } cg.computeVertexNormals(); add(g, cg, mat('#c4605f', { roughness: .5 }), 1.12, 3.02, 0);
  add(g, sweep([[.45, 3.35, .05], [.62, 2.9, .05], [.82, 2.35, .03], [.92, 1.9, 0]], u => .27 - .1 * u), mat('#d99a5e', { roughness: .5 }));
  return pivot(g, PIV.otak);
}
export function mouth() {
  const g = new THREE.Group(), sh = new THREE.Shape(new THREE.CatmullRomCurve3([[-1.22, 1.9], [-1.1, 2.08], [-.7, 2.22], [-.25, 2.16], [.02, 1.85], [.05, 1.45], [-.2, 1.32], [-.65, 1.62]].map(a => new THREE.Vector3(...a, 0)), true, 'centripetal').getPoints(80).map(v => new THREE.Vector2(v.x, v.y)));
  const tg = new THREE.ExtrudeGeometry(sh, { depth: .36, bevelEnabled: true, bevelThickness: .16, bevelSize: .07, bevelSegments: 8, curveSegments: 40 }); add(g, tg, mat('#d64a5c', { roughness: .38, clearcoat: .5 }), 0, 0, -.18);
  const top = new THREE.CatmullRomCurve3([[-1.16, 2.06], [-.95, 2.2], [-.68, 2.29], [-.25, 2.23], [.05, 1.93], [.11, 1.5]].map(a => new THREE.Vector3(...a, 0))), R = mulberry(5), pm = new THREE.InstancedMesh(new THREE.SphereGeometry(.026, 8, 6), mat('#ec7580', { roughness: .4 }), 230), M4 = new THREE.Matrix4(); for (let i = 0; i < 230; i++) { const v = top.getPointAt(R()); M4.makeScale(1, 1, 1).setPosition(v.x, v.y - .012, -.16 + R() * .5); pm.setMatrixAt(i, M4); } g.add(pm);
  // gigi
  for (const [x, y, h] of [[-1.42, 2.3, .26], [-1.4, 1.93, .22]]) add(g, new RoundedBoxGeometry(.12, h, .42, 4, .05), mat('#fffaf0', { roughness: .22, clearcoat: .6 }), x, y, .02);
  // sensor dingin: kubah kecil biru di permukaan lidah
  const S = []; [.12, .3, .47, .64, .82].forEach((u, i) => { const v = top.getPointAt(u), s = add(g, new THREE.SphereGeometry(.062, 20, 14), new THREE.MeshStandardMaterial({ color: '#1590e8', emissive: '#0a8cff', emissiveIntensity: .6, roughness: .3 }), v.x, v.y + .01, .3); s.castShadow = false; S.push(s); });
  g.userData.sensors = S; return pivot(g, PIV.mulut);
}
export const GULLET = [[.2, 2.5, 0], [.27, 2.0, 0], [.25, 1.3, 0], [.2, .4, 0], [.22, -.8, 0], [.24, -2.2, 0], [.16, -3.0, 0], [.0, -3.35, 0]];
export const FLOW = [[-1.75, 2.17, .34], [-1.3, 2.25, .34], [-.7, 2.36, .34], [-.2, 2.3, .3], [.17, 1.98, .16], [.26, 1.4, .06], [.2, .4, .04], [.22, -.8, .04], [.24, -2.2, .04], [.16, -3.0, .04], [.0, -3.4, .04]];
export function gullet() { const g = new THREE.Group(), r = u => .17 + .06 * G(u, .16) + .012 * Math.sin(u * 60);
  const back = add(g, sweep(GULLET, r, { open: .56, seg: 140 }), mat('#b93450', { roughness: .4, clearcoat: .4 })); back.rotation.y = 0;
  const S = []; [.05, .13, .21, .29].forEach(u => { const v = new THREE.CatmullRomCurve3(GULLET.map(p => new THREE.Vector3(...p))).getPointAt(u), s = add(g, new THREE.SphereGeometry(.05, 18, 12), new THREE.MeshStandardMaterial({ color: '#1590e8', emissive: '#0a8cff', emissiveIntensity: .6 }), v.x + .07, v.y, .17); s.castShadow = false; S.push(s); });
  g.userData.sensors = S; return pivot(g, PIV.tenggorokan); }
export const NERVES = [[[-.95, 2.02, .42], [-.5, 1.9, .5], [-.05, 2.15, .52], [.3, 2.62, .48], [.6, 2.95, .4], [.55, 3.3, .5]], [[-.35, 2.1, .42], [-.02, 2.28, .5], [.32, 2.66, .46], [.62, 2.98, .38], [.55, 3.3, .5]], [[.4, 1.35, .14], [.58, 1.8, .34], [.62, 2.4, .42], [.68, 2.95, .4], [.55, 3.3, .5]], [[.38, .55, .12], [.6, 1.2, .3], [.7, 2.1, .4], [.74, 2.9, .38], [.55, 3.3, .5]]];
export function nerves() { const g = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color: '#ffb400', emissive: '#c96a00', emissiveIntensity: .22, roughness: .35, clearcoat: .4 }), C = [];
  NERVES.forEach((n, i) => { const s = sweep(n, u => .042 + .016 * u + .02 * G(u, .05), { seg: 60, rad: 12 }); add(g, s, m); C.push(s.userData.curve); const p = n[0]; for (const [dx, dy] of [[-.13, .1], [-.16, -.02], [-.06, .15]]) add(g, sweep([p, [p[0] + dx * .5, p[1] + dy * .3, p[2]], [p[0] + dx, p[1] + dy, p[2] - .08]], u => .034 * (1 - .6 * u), { seg: 12, rad: 8 }), m); });
  const P = C.flatMap((c, i) => [0, 1, 2].map(k => { const o = new THREE.Mesh(new THREE.SphereGeometry(.07, 18, 14), new THREE.MeshBasicMaterial({ color: '#4fd0ff' })), h = new THREE.Mesh(new THREE.SphereGeometry(.13, 18, 14), new THREE.MeshBasicMaterial({ color: '#46c8ff', transparent: true, opacity: .22, depthWrite: false, blending: THREE.AdditiveBlending })); o.add(h); o.visible = false; g.add(o); return { o, c, off: k / 3 + i * .11 }; }));
  g.userData.pulse = (t, on) => P.forEach(({ o, c, off }) => { const u = (t * .75 + off) % 1; o.visible = on > .02; const v = c.getPointAt(u); o.position.set(v.x - PIV.saraf[0], v.y - PIV.saraf[1], v.z + .02); o.scale.setScalar(on * (.7 + .5 * Math.sin(u * Math.PI))); });
  return pivot(g, PIV.saraf); }
export function stomach() { const g = new THREE.Group(), pts = [[.02, -3.25, 0], [.1, -3.55, 0], [.12, -4.0, 0], [-.12, -4.5, 0], [-.52, -4.62, 0], [-.88, -4.4, 0], [-1.0, -4.15, 0]], r = u => .17 + .47 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, (u - .03) / .95))), .8) * (1 - .45 * u);
  add(g, sweep(pts, r, { open: .55, seg: 110, rad: 40 }), mat('#d4605f', { roughness: .42, clearcoat: .4 }));
  const fold = mat('#a63a4c', { roughness: .5 }); for (const o of [-.45, 0, .45]) { const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), q = []; for (let i = 2; i < 17; i++) { const u = i / 18, c = cv.getPointAt(u), tn = cv.getTangentAt(u), n = new THREE.Vector3(-tn.y, tn.x, 0); q.push(c.addScaledVector(n, o * r(u) + .035 * Math.sin(i * 1.9)).setZ(-r(u) * Math.sqrt(1 - o * o) * .92)); } add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 60, .035, 8), fold); }
  return pivot(g, PIV.lambung); }
export function waterFlow() { const geo = sweep(FLOW, u => .12 + .022 * Math.sin(u * 46) + .012 * Math.sin(u * 97), { seg: 200, rad: 18 }), m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: '#1499ee', emissive: '#0560c0', emissiveIntensity: .3, roughness: .06, clearcoat: 1, transparent: true, opacity: .8 })), head = new THREE.Mesh(new THREE.SphereGeometry(.12, 20, 14), m.material); const g = new THREE.Group(); g.add(m, head);
  g.userData.set = (a, b) => { const n = 18 * 6, i0 = Math.floor(a * 200), i1 = Math.floor(b * 200); geo.setDrawRange(i0 * n, Math.max(0, i1 - i0) * n); head.visible = b > .01 && i1 > i0; head.position.copy(geo.userData.curve.getPointAt(Math.min(1, b))); m.visible = head.visible; }; return g; }

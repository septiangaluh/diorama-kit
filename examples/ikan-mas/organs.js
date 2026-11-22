// Organ ikan mas 3D prosedural: gelembung renang (2 ruang tembus pandang + saluran), insang (4 lengkung + filamen merah), tulang belakang + rusuk.
// Satuan dunia: panjang badan ikan = 8 unit (u * S, S = 10). Tiap bagian dibangun di sekitar titik pusatnya sendiri.
import * as THREE from 'three';
import { top, bot } from './fish.js';
export const S = 10;
const dp = u => top(u) + bot(u), ys = u => -bot(u) + .6 * dp(u);
// ───── noise nilai yang bisa di-tile
function mkNoise(seed) { const N = 64, g = new Float32Array(N * N); let s = seed * 2654435761 >>> 0; for (let i = 0; i < g.length; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; g[i] = s / 4294967296; }
  const v = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X0 = xi & 63, Y0 = yi & 63, X1 = (xi + 1) & 63, Y1 = (yi + 1) & 63; const a = g[Y0 * N + X0], b = g[Y0 * N + X1], c = g[Y1 * N + X0], d = g[Y1 * N + X1], u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf); return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w; };
  return (x, y, oct = 4) => { let r = 0, a = .5, f = 1, n = 0; for (let i = 0; i < oct; i++) { r += a * v(x * f, y * f); n += a; f *= 2; a *= .5; } return r / n; }; }
function normalTex(hfn, size = 512, strength = 3, repeat = [1, 1]) {
  const hgt = new Float32Array(size * size); for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) hgt[j * size + i] = hfn(i / size, j / size);
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), im = x.createImageData(size, size);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const l = hgt[j * size + ((i - 1 + size) % size)], r = hgt[j * size + ((i + 1) % size)], u = hgt[((j - 1 + size) % size) * size + i], d = hgt[((j + 1) % size) * size + i]; let nx = (l - r) * strength, ny = (u - d) * strength, nz = 1, m = Math.hypot(nx, ny, nz); nx /= m; ny /= m; nz /= m; const k = (j * size + i) * 4; im.data[k] = (nx * .5 + .5) * 255; im.data[k + 1] = (ny * .5 + .5) * 255; im.data[k + 2] = (nz * .5 + .5) * 255; im.data[k + 3] = 255; }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8; return t; }
const nT = mkNoise(3), nF = mkNoise(7), nB = mkNoise(11);
const tissueN = () => normalTex((u, v) => nT(u * 8, v * 8, 4), 512, 4, [3, 3]);
const fiberN = () => normalTex((u, v) => nF(u * 8, v * 56, 3) * .8 + nF(u * 24, v * 24, 2) * .2, 512, 3, [2, 2]);
const boneN = () => normalTex((u, v) => { const a = nB(u * 8, v * 8, 4), p = nB(u * 32 + 3, v * 32 + 3, 1); return a * .6 + (p > .72 ? -.6 : 0) + (p > .66 ? -.2 : 0); }, 512, 5, [2, 2]);
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ───── blob organik dari bola yang dideformasi: rx,ry,rz, taper ke +x, noise
function blob(rx, ry, rz, { taper = 0, amp = .035, seed = 1, sag = .1, seg = [180, 130], c0 = '#f6ead2', c1 = '#f1c6b3' } = {}) {
  const g = new THREE.SphereGeometry(1, seg[0], seg[1]), p = g.attributes.position, nz = mkNoise(seed), col = new Float32Array(p.count * 3), a = new THREE.Color(c0), b = new THREE.Color(c1), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = (nz(x * 2.2 + 9, y * 2.2 + z * 1.7 + 9, 3) - .5) * 2 * amp, e = (x + 1) / 2, s = 1 - taper * Math.pow(e, 2.2); if (y < 0) y *= 1 - sag;
    const X = x * rx * (1 + n), Y = y * ry * s * (1 + n), Z = z * rz * s * (1 + n); p.setXYZ(i, X, Y, Z); c.copy(a).lerp(b, Math.pow(Math.abs(x), 3) * .8 + (y < -.4 ? .25 : 0)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g; }
const tube = (pts, r, seg = 40, rs = 10, taper = 0) => { const cv = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(cv, seg, r, rs, false); if (taper) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const ring = Math.floor(i / (rs + 1)), f = ring / seg, c = cv.getPointAt(Math.min(1, f)), v = new THREE.Vector3().fromBufferAttribute(p, i); v.sub(c).multiplyScalar(1 - taper * f).add(c); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); } return g; };

// ───── 1. gelembung renang
export function buildBladder() {
  const g = new THREE.Group(), memb = { transmission: .5, thickness: 1, ior: 1.35, roughness: .25, clearcoat: .9, clearcoatRoughness: .15, sheen: 1, sheenColor: new THREE.Color('#dfe8f0'), sheenRoughness: .3, attenuationColor: new THREE.Color('#d9c7a8'), attenuationDistance: 1.4, iridescence: .2, iridescenceIOR: 1.3, vertexColors: true, color: '#ffffff', normalMap: tissueN(), normalScale: new THREE.Vector2(.25, .25) };
  const mat = () => new THREE.MeshPhysicalMaterial(memb), inMat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75 });
  const C1 = [-.85, 0, 0], C2 = [1.0, -.12, 0];
  const ch1 = new THREE.Mesh(blob(.95, .68, .62, { taper: .08, seed: 2, amp: .03, c0: '#ece6d6', c1: '#d9c9ac' }), mat()); ch1.position.set(...C1); g.add(ch1);
  const ch2 = new THREE.Mesh(blob(.78, .52, .48, { taper: .75, seed: 5, amp: .035, c0: '#ece4d2', c1: '#d4bfa0' }), mat()); ch2.position.set(...C2); g.add(ch2);
  const in1 = new THREE.Mesh(blob(.95 * .84, .68 * .78, .62 * .78, { taper: .08, seed: 2, amp: .02, c0: '#a39a84', c1: '#8d806a', seg: [60, 40] }), inMat()); in1.position.set(...C1); g.add(in1);
  const in2 = new THREE.Mesh(blob(.78 * .82, .52 * .78, .48 * .78, { taper: .75, seed: 5, amp: .02, c0: '#a39a84', c1: '#8d806a', seg: [60, 40] }), inMat()); in2.position.set(C2[0], C2[1], 0); g.add(in2);
  const neck = new THREE.Mesh(tube([new THREE.Vector3(.0, .02, 0), new THREE.Vector3(.12, 0, 0), new THREE.Vector3(.24, -.04, 0)], .13, 12, 14), new THREE.MeshPhysicalMaterial({ color: '#e8dcc4', roughness: .35, clearcoat: .8, normalMap: fiberN(), normalScale: new THREE.Vector2(.4, .4) })); g.add(neck);
  const duct = new THREE.Mesh(tube([new THREE.Vector3(-1.2, .62, 0), new THREE.Vector3(-1.45, .95, .05), new THREE.Vector3(-1.9, 1.25, .1), new THREE.Vector3(-2.5, 1.45, .0)], .075, 40, 10, .25), new THREE.MeshPhysicalMaterial({ color: '#eadfc8', roughness: .3, clearcoat: .9, normalMap: fiberN(), normalScale: new THREE.Vector2(.5, .5) })); g.add(duct);
  // pembuluh: cabang acak yang tumbuh di permukaan (jalan acak di parameter permukaan), makin ujung makin halus
  const vm = new THREE.MeshPhysicalMaterial({ color: '#a8323a', roughness: .34, clearcoat: .9, clearcoatRoughness: .15 }), rn = mkNoise(21);
  const onS = (c, rx, ry, rz, tp, x, ph, k = 1.012) => { const e = (x + 1) / 2, sc = 1 - tp * Math.pow(e, 2.2), r = Math.sqrt(Math.max(0, 1 - x * x)); return new THREE.Vector3(c[0] + rx * x * k, c[1] + ry * sc * r * Math.cos(ph) * k * (Math.cos(ph) < 0 ? .9 : 1), c[2] + rz * sc * r * Math.sin(ph) * k); };
  const grow = (c, rx, ry, rz, tp, x, ph, ang, len, rad, depth, seed) => { const pts = []; let X = x, P = ph, A = ang;
    for (let i = 0; i <= len; i++) { pts.push(onS(c, rx, ry, rz, tp, Math.max(-.96, Math.min(.96, X)), P)); A += (rn(i * .37 + seed, depth * 3.1 + 1) - .5) * 1.0; X += Math.cos(A) * .06; P += Math.sin(A) * .1;
      if (depth < 3 && i > 3 && i < len - 3 && rn(i * 1.7 + seed, depth + 9) > .72) grow(c, rx, ry, rz, tp, X, P, A + (rn(i + seed, 5) > .5 ? 1 : -1) * (.45 + rn(i, seed + 2) * .7), Math.round(len * (.55 + rn(i, seed) * .2)), rad * .6, depth + 1, seed + i * 7.3); }
    g.add(new THREE.Mesh(tube(pts, rad, Math.max(14, len * 3), 6, .72), vm)); };
  for (let k = 0; k < 5; k++) grow(C1, .95, .68, .62, .08, -.9, .8 + k * .38, .12 * (k - 2), 24, .024, 0, k * 11 + 1);
  for (let k = 0; k < 4; k++) grow(C2, .78, .52, .48, .75, -.85, .9 + k * .5, .1 * (k - 1.5), 20, .02, 0, k * 13 + 40);
  g.userData = { size: 3.9, anchors: { ch1: new THREE.Vector3(-.85, 0, .6), ch2: new THREE.Vector3(1.0, -.12, .5), duct: new THREE.Vector3(-1.9, 1.25, .1) } };
  return g; }

// ───── 2. insang: 4 lengkung + filamen merah berlapis + saringan putih
export function buildGills() {
  const g = new THREE.Group(), boneMat = new THREE.MeshPhysicalMaterial({ color: '#f1ead8', roughness: .55, clearcoat: .15, normalMap: boneN(), normalScale: new THREE.Vector2(.5, .5) });
  const fil = new THREE.CylinderGeometry(.006, .026, 1, 6, 1); fil.translate(0, .5, 0);
  { const p = fil.attributes.position, cc = new Float32Array(p.count * 3), c0 = new THREE.Color('#b3303c'), c1 = new THREE.Color('#e8808a'), t = new THREE.Color(); for (let i = 0; i < p.count; i++) { t.copy(c0).lerp(c1, Math.min(1, p.getY(i))); cc.set([t.r, t.g, t.b], i * 3); } fil.setAttribute('color', new THREE.BufferAttribute(cc, 3)); }
  const filMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', vertexColors: true, roughness: .4, clearcoat: .65, clearcoatRoughness: .25, sheen: .5, sheenColor: new THREE.Color('#ff9aa8') });
  const rakerG = new THREE.ConeGeometry(.018, .22, 5); rakerG.translate(0, .11, 0);
  const rk = mkNoise(31); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), colr = new THREE.Color();
  for (let a = 0; a < 4; a++) {
    const arch = new THREE.Group(), R = 1.0 - a * .07, th0 = 1.08 - a * .04, P = th => new THREE.Vector3(-.36 * R * Math.cos(th) + .36 * R, R * Math.sin(th), 0), T = th => new THREE.Vector3(.36 * R * Math.sin(th), R * Math.cos(th), 0).normalize();
    const pts = []; for (let i = 0; i <= 40; i++) pts.push(P(-th0 + 2 * th0 * i / 40)); arch.add(new THREE.Mesh(tube(pts, .062, 80, 10, .0), boneMat));
    const N = 120, inst = new THREE.InstancedMesh(fil, filMat, N * 2); let k = 0;
    for (let row = 0; row < 2; row++) for (let i = 0; i < N; i++) { const f = (i + .5) / N, th = -th0 + 2 * th0 * f, p = P(th), t = T(th), n = new THREE.Vector3(t.y, -t.x, 0).normalize();
      const beta = (row ? -1 : 1) * (.62 + (rk(i * .7, row * 3 + a, 2) - .5) * .2), d = n.clone().multiplyScalar(Math.cos(beta)).add(new THREE.Vector3(0, 0, Math.sin(beta))).add(t.clone().multiplyScalar((th * .12))).normalize();
      const len = .7 * (1 - .5 * Math.pow(Math.abs(th) / th0, 1.6)) * (.92 + (rk(i * .4 + 2, row + a * 2, 2) - .5) * .25);
      q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); sc.set(1, len, 1); m4.compose(p, q, sc); inst.setMatrixAt(k, m4); colr.setScalar(.82 + rk(i * .9, row * 5 + a, 2) * .18); inst.setColorAt(k, colr); k++; }
    inst.instanceMatrix.needsUpdate = true; inst.instanceColor.needsUpdate = true; arch.add(inst);
    // saringan insang (putih) di sisi dalam lengkung
    const rake = new THREE.InstancedMesh(rakerG, boneMat, 36); for (let i = 0; i < 36; i++) { const f = (i + .5) / 36, th = -th0 * .92 + 2 * th0 * .92 * f, p = P(th), t = T(th), n = new THREE.Vector3(t.y, -t.x, 0).normalize().multiplyScalar(-1); q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n.add(new THREE.Vector3(0, 0, .0)).normalize()); sc.set(1, .8 + .5 * (1 - Math.abs(th) / th0), 1); m4.compose(p, q, sc); rake.setMatrixAt(i, m4); } arch.add(rake);
    arch.position.set(0, 0, (a - 1.5) * .8); arch.rotation.y = (a - 1.5) * .24; g.add(arch); }
  g.userData = { size: 3.0, anchors: { arch: new THREE.Vector3(-.3, .6, .6), fil: new THREE.Vector3(.5, .1, .6) } };
  return g; }

// ───── 3. tulang belakang (ruas amphicoelous + lengkung/duri saraf + duri haemal) dan rusuk melengkung
export function buildSpine() {
  const g = new THREE.Group(), boneMat = new THREE.MeshPhysicalMaterial({ color: '#efe6d2', roughness: .58, clearcoat: .16, clearcoatRoughness: .5, normalMap: boneN(), normalScale: new THREE.Vector2(.55, .55), sheen: .2, sheenColor: new THREE.Color('#fff4d8') });
  const N = 38, u0 = .2, u1 = .78, X0 = (u0 + u1) / 2 * S, Y0 = ys((u0 + u1) / 2) * S;
  const prof = [[0, -.5], [.52, -.5], [.47, -.42], [.38, -.28], [.31, -.1], [.29, 0], [.31, .1], [.38, .28], [.47, .42], [.52, .5], [0, .5]].map(([r, y]) => new THREE.Vector2(r, y)), cg = new THREE.LatheGeometry(prof, 40); { const p = cg.attributes.position, cc = new Float32Array(p.count * 3), a = new THREE.Color('#f0e8d4'), b = new THREE.Color('#b9a67c'), t = new THREE.Color(); for (let i = 0; i < p.count; i++) { const k = Math.min(1, Math.max(0, (Math.abs(p.getY(i)) - .22) / .28)); t.copy(a).lerp(b, k * k * (3 - 2 * k)); cc.set([t.r, t.g, t.b], i * 3); } cg.setAttribute('color', new THREE.BufferAttribute(cc, 3)); } cg.rotateZ(Math.PI / 2);
  const boneMatC = boneMat.clone(); boneMatC.vertexColors = true; const cent = new THREE.InstancedMesh(cg, boneMatC, N), na = new THREE.TorusGeometry(.16, .035, 10, 28, Math.PI); na.rotateY(Math.PI / 2);
  const arcN = new THREE.InstancedMesh(na, boneMat, N), arcH = new THREE.InstancedMesh(na, boneMat, N);
  const cone = new THREE.ConeGeometry(.032, 1, 10, 8); cone.translate(0, .5, 0); const nsp = new THREE.InstancedMesh(cone, boneMat, N), hsp = new THREE.InstancedMesh(cone, boneMat, N);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3(), eul = new THREE.Euler(); let nh = 0;
  const pts = [];
  for (let i = 0; i < N; i++) { const u = u0 + (u1 - u0) * (i + .5) / N, k = 1 - .5 * (u - u0) / (u1 - u0), x = u * S - X0, y = ys(u) * S - Y0, sp = (u1 - u0) * S / N, rad = .27 * k * 1.2;
    pos.set(x, y, 0); q.identity(); sc.set(sp * .98, rad / .52 * .52 * 1, rad / .52 * .52); sc.set(sp * .86, rad * 1.9, rad * 1.9); m4.compose(pos, q, sc); cent.setMatrixAt(i, m4); pts.push(new THREE.Vector3(x, y + rad * 1.1, 0));
    // lengkung saraf
    pos.set(x, y + rad * .5, 0); sc.set(.7 * k + .3, k * 1.1, k * 1.1); m4.compose(pos, q, sc); arcN.setMatrixAt(i, m4);
    // duri saraf (miring ke belakang)
    const h = Math.max(.35, Math.min(1.9, (top(u) * S - ys(u) * S) * .5)) * (k * .5 + .5) * .8; eul.set(0, 0, -.55 - .15 * (1 - k)); q.setFromEuler(eul); pos.set(x, y + rad * 1.1 + .1, 0); sc.set(k * .8 + .2, h, k * .8 + .2); m4.compose(pos, q, sc); nsp.setMatrixAt(i, m4);
    // lengkung dan duri haemal pada ruas ekor
    if (u > .52) { const qa = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI, 0, 0)); pos.set(x, y - rad * .5, 0); sc.set(.7 * k + .3, k * 1.1, k * 1.1); m4.compose(pos, qa, sc); arcH.setMatrixAt(nh, m4);
      const hh = Math.max(.3, Math.min(1.3, (bot(u) * S + ys(u) * S) * .5)) * (k * .5 + .5); eul.set(Math.PI, 0, .55 + .1 * (1 - k)); q.setFromEuler(eul); pos.set(x, y - rad * 1.1 - .1, 0); sc.set(k * .8 + .2, hh, k * .8 + .2); m4.compose(pos, q, sc); hsp.setMatrixAt(nh, m4); nh++; } }
  arcH.count = nh; hsp.count = nh; [cent, arcN, arcH, nsp, hsp].forEach(m => { m.instanceMatrix.needsUpdate = true; g.add(m); });
  g.add(new THREE.Mesh(tube(pts.map(p => p.clone().setY(p.y + .02)), .06, 80, 10, .0), new THREE.MeshPhysicalMaterial({ color: '#f4dbd0', roughness: .35, clearcoat: .7 })));   // sumsum tulang belakang
  // rusuk melengkung di kedua sisi
  const nr = 18, rm = new THREE.MeshPhysicalMaterial({ color: '#f0e4c6', roughness: .5, clearcoat: .25, normalMap: boneN(), normalScale: new THREE.Vector2(.45, .45) });
  for (const sg of [-1, 1]) for (let i = 0; i < nr; i++) { const u = .255 + i * .0148, k = 1 - .5 * (u - u0) / (u1 - u0), x = u * S - X0, y = ys(u) * S - Y0, L = Math.min(2.2, (bot(u) * S) * .78) * (1 - .12 * i / nr);
    const p = [new THREE.Vector3(x, y - .1, sg * .18), new THREE.Vector3(x + .06, y - L * .28, sg * (.55 + .12 * (1 - i / nr))), new THREE.Vector3(x + .22, y - L * .68, sg * (.78 + .1 * (1 - i / nr))), new THREE.Vector3(x + .5, y - L * 1.02, sg * (.52 + .08 * (1 - i / nr)))];
    const m = new THREE.Mesh(tube(p, .055, 28, 8, .7), rm); g.add(m); }
  g.userData = { size: 5.9, anchors: { centrum: new THREE.Vector3(-1, 0, 0.2), spine: new THREE.Vector3(-1.5, .9, 0), rib: new THREE.Vector3(-2.2, -.9, .7) }, X0, Y0 };
  return g; }
export const centers = { spine: [(.2 + .78) / 2 * S, ys((.2 + .78) / 2) * S], bladder: [4.8, (ys(.5) - .07) * S], gills: [2.35, (ys(.235) - .11) * S] };

// Model prosedural: platypus (paruh, badan, ekor terpisah), bebek, otter, beaver. Kepala menghadap -x, y ke atas.
import * as THREE from 'three';
import { mulberry, cl } from './engine/rng.js';
import { M } from './engine/palette.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function pchip(xs, ys) {   // interpolasi monoton: tidak melebihi data
  const n = xs.length, h = [], d = [], m = Array(n); for (let i = 0; i < n - 1; i++) { h[i] = xs[i + 1] - xs[i]; d[i] = (ys[i + 1] - ys[i]) / h[i]; } m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i]);
  return x => { x = cl(x, xs[0], xs[n - 1]); let i = 0; while (i < n - 2 && x > xs[i + 1]) i++; const t = (x - xs[i]) / h[i], a = t * t, b = a * t; return (2 * b - 3 * a + 1) * ys[i] + (b - 2 * a + t) * h[i] * m[i] + (3 * a - 2 * b) * ys[i + 1] + (b - a) * h[i] * m[i + 1]; };
}
// S: [[x, y tengah, setengah lebar, tinggi atas, tinggi bawah]]; ujung ditutup membulat. col(u, up) -> warna verteks
export function loft(S, { nu = 90, nv = 56, col, tile = 2, sq = 1 } = {}) {
  const xs = S.map(s => s[0]), f = [1, 2, 3, 4].map(k => pchip(xs, S.map(s => s[k]))), x0 = xs[0], x1 = xs[xs.length - 1], pos = [], uv = [], c = [], idx = [], C = new THREE.Color();
  for (let i = 0; i <= nu; i++) { const u = .5 - .5 * Math.cos(Math.PI * i / nu), x = x0 + (x1 - x0) * u, e = i === 0 || i === nu ? 0 : 1;
    for (let j = 0; j <= nv; j++) { const a = j / nv * Math.PI * 2, s = Math.sin(a), k = Math.cos(a), p = v => Math.sign(v) * Math.abs(v) ** sq;
      pos.push(x, f[0](x) + e * p(k) * (k > 0 ? f[2](x) : f[3](x)), e * p(s) * f[1](x)); uv.push(x / tile, j / nv * 2); if (col) { C.set(col(u, k)); c.push(C.r, C.g, C.b); } } }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); if (col) g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals();
  const N = g.attributes.normal; for (let i = 0; i <= nu; i++) { const a = i * (nv + 1), b = a + nv, v = V(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); }
  for (const [i, sx] of [[0, -1], [nu, 1]]) for (let j = 0; j <= nv; j++) N.setXYZ(i * (nv + 1) + j, sx, 0, 0);
  return g;
}
// Bulu: tekstur tinggi helai di alpha, tiap cangkang memotong lebih tinggi
const furTex = (() => { const n = 512, cN = 64, q = n / cN, R = mulberry(5), d = new Uint8Array(n * n * 4), cell = Array.from({ length: cN * cN }, () => [.3 + R() * .4, .3 + R() * .4, .45 + R() * .55, .72 + R() * .28]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const [a, b, h, l] = cell[(y / q | 0) * cN + (x / q | 0)], r = Math.hypot((x % q + .5) / q - a, (y % q + .5) / q - b) / .5, i = (y * n + x) * 4; d[i] = d[i + 1] = d[i + 2] = l * 255; d[i + 3] = 255 * h * Math.max(0, 1 - r * r); }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; })();
export function furry(geo, { len = .1, n = 14, color = '#ffffff', lay = .7, rough = .8 } = {}) {
  const g = new THREE.Group(), vc = !!geo.attributes.color, base = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(.5), vertexColors: vc, roughness: 1 })); base.castShadow = base.receiveShadow = true; g.add(base);
  const P = geo.attributes.position, N = geo.attributes.normal;
  for (let k = 1; k <= n; k++) { const h = k / n, q = geo.clone(), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, P.getX(i) + (N.getX(i) + lay * h) * len * h, P.getY(i) + (N.getY(i) - .25 * h) * len * h, P.getZ(i) + N.getZ(i) * len * h);
    const m = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ map: furTex, alphaTest: .04 + .8 * h, color: new THREE.Color(color).multiplyScalar(.55 + .6 * h), vertexColors: vc, roughness: rough })); m.receiveShadow = true; m.userData.shell = true; g.add(m); }
  return g;
}
const ball = (rx, ry, rz) => { const g = new THREE.SphereGeometry(1, 40, 28); g.scale(rx, ry, rz); g.computeVertexNormals(); return g; };
const at = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const mesh = (g, m) => { const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; return q; };
const eye = r => { const g = new THREE.Group(); g.add(mesh(new THREE.SphereGeometry(r, 20, 16), new THREE.MeshPhysicalMaterial({ color: '#0d0b0c', roughness: .08, clearcoat: 1 }))); const s = new THREE.Mesh(new THREE.SphereGeometry(r * .28, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' })); s.position.set(-r * .45, r * .55, r * .62); g.add(s); return g; };
export function horn(pts, r, mat) { const c = new THREE.CatmullRomCurve3(pts), n = 28, g = new THREE.TubeGeometry(c, n, r, 14, false), p = g.attributes.position, v = V(); for (let i = 0; i <= n; i++) { const o = c.getPointAt(i / n), k = Math.pow(1 - i / n, .75) + .02; for (let j = 0; j <= 14; j++) { const a = i * 15 + j; v.fromBufferAttribute(p, a).sub(o).multiplyScalar(k).add(o); p.setXYZ(a, v.x, v.y, v.z); } } g.computeVertexNormals(); return mesh(g, mat); }
// kaki berselaput: kipas lima jari + cakar. Jari mengarah -x
function webFoot(s, web, claw, spread = .95) { const g = new THREE.Group(), sh = new THREE.Shape(), T = 5; sh.moveTo(.18, -.1); const a0 = i => (i / (T - 1) - .5) * 2 * spread, P = (a, r) => [-Math.cos(a) * r, Math.sin(a) * r];
  sh.lineTo(...P(a0(0), .5)); for (let i = 0; i < T; i++) { const [x, y] = P(a0(i), .8 - Math.abs(i - 2) * .05); if (i) sh.quadraticCurveTo(...P((a0(i) + a0(i - 1)) / 2, .58), x, y); else sh.lineTo(x, y); } sh.lineTo(.18, .1); sh.closePath();
  const w = mesh(new THREE.ExtrudeGeometry(sh, { depth: .035, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 3, curveSegments: 10 }), web); w.rotation.x = -Math.PI / 2; g.add(w);
  for (let i = 0; i < T; i++) { const a = a0(i), r = .8 - Math.abs(i - 2) * .05, toe = mesh(new THREE.CapsuleGeometry(.045, .5, 4, 10), web); toe.rotation.set(0, a, Math.PI / 2, 'YXZ'); toe.position.set(-Math.cos(a) * (r - .3), .06, -Math.sin(a) * (r - .3)); g.add(toe);
    const c = mesh(new THREE.ConeGeometry(.034, .13, 10), claw); c.rotation.set(0, a, Math.PI / 2, 'YXZ'); c.position.set(-Math.cos(a) * (r + .05), .05, -Math.sin(a) * (r + .05)); g.add(c); }
  g.add(at(mesh(ball(.27, .085, .17), web), .08, .04, 0)); g.scale.setScalar(s); return g; }
// ───── PLATYPUS. Tiap bagian berporos di sambungannya (JOINT).
export const JOINT = { paruh: [-1.62, .02, 0], badan: [0, 0, 0], ekor: [1.62, -.02, 0] };
const SLATE = () => new THREE.MeshPhysicalMaterial({ color: '#434d5e', roughness: .55, clearcoat: .25, clearcoatRoughness: .5 });
export function buildParuh() { const g = new THREE.Group(), m = SLATE(), m2 = SLATE(); m2.color.set('#8b7f86');
  g.add(mesh(loft([[-1.32, -.03, .02, .02, .01], [-1.28, -.03, .27, .05, .02], [-1.12, -.02, .44, .075, .02], [-.85, 0, .47, .095, .02], [-.5, .04, .37, .13, .02], [-.15, .06, .33, .19, .05], [.15, .06, .3, .2, .1]], { sq: .8 }), m));
  g.add(mesh(loft([[-1.2, -.07, .02, .01, .02], [-1.15, -.07, .24, .02, .045], [-.98, -.07, .37, .02, .06], [-.75, -.06, .4, .02, .07], [-.4, -.04, .31, .02, .09], [.15, 0, .27, .05, .14]], { sq: .8 }), m2));
  // perisai kulit di pangkal paruh
  const sh = mesh(ball(.06, .27, .4), m); at(sh, -.02, .1, 0, 0, 0, -.35); g.add(sh);
  for (const s of [-1, 1]) { const n = mesh(ball(.05, .015, .028), M('#14181f')); at(n, -1.06, .062, s * .09, 0, s * .3, .1); g.add(n); }
  g.userData.anchors = { ujung: V(-1.1, .05, .1), tengah: V(-.6, .1, .1) }; return g; }
const FUR = (u, k) => { const a = new THREE.Color('#6b4326'), b = new THREE.Color('#d9b48a'); return a.lerp(b, cl((-k - .1) / .7)); };
export function buildBadan(jantan = true) { const g = new THREE.Group(), sm = new THREE.MeshPhysicalMaterial({ color: '#f2dfb4', roughness: .28, clearcoat: .8, emissive: '#ff2a1a', emissiveIntensity: 0 }); g.userData.spurM = sm;
  g.add(furry(loft([[-1.78, .02, .03, .03, .03], [-1.7, .03, .28, .2, .15], [-1.45, .06, .4, .31, .25], [-1.1, .07, .47, .37, .33], [-.7, .04, .52, .41, .39], [-.2, .02, .67, .5, .46], [.4, .02, .77, .56, .5], [.95, 0, .7, .5, .44], [1.4, -.02, .5, .35, .31], [1.75, -.03, .34, .2, .18], [1.86, -.03, .03, .03, .03]], { nu: 120, nv: 72, col: FUR }), { len: .1, n: 18 }));
  const web = new THREE.MeshPhysicalMaterial({ color: '#4a3b38', roughness: .5, clearcoat: .3 }), claw = M('#d8cdb8', { roughness: .4 });
  for (const s of [-1, 1]) { const e = eye(.062); at(e, -1.42, .25, s * .315); g.add(e); const p = furry(ball(.09, .045, .05), { len: .03, n: 5, color: '#f0dfc2' }); at(p, -1.36, .14, s * .35); g.add(p);
    const leg = (id, px, py, pz, ...o) => { const L = new THREE.Group(); L.position.set(px, py, pz); o.forEach(q => { q.position.x -= px; q.position.y -= py; q.position.z -= pz; L.add(q); }); g.add(L); (g.userData.kaki ||= {})[id + (s > 0 ? 'R' : 'L')] = L; };
    leg('F', -.7, -.1, s * .5, at(furry(ball(.24, .3, .2), { len: .07, n: 10, color: '#6b4326' }), -.72, -.28, s * .52, s * -.35, 0, .2), at(webFoot(.78, web, claw), -.86, -.56, s * .74, 0, s * -.5, 0));
    const B = [at(furry(ball(.34, .32, .22), { len: .07, n: 10, color: '#6b4326' }), 1.0, -.24, s * .56, s * -.35, 0, -.2), at(mesh(new THREE.CapsuleGeometry(.1, .2, 6, 14), web), 1.2, -.46, s * .74, 0, 0, .7), at(webFoot(.62, web, claw, .75), 1.22, -.56, s * .84, 0, s * -.95, 0)];
    if (jantan) B.push(at(mesh(new THREE.TorusGeometry(.05, .03, 10, 24), web), 1.34, -.44, s * .82, 0, Math.PI / 2, 0), horn([V(1.3, -.45, s * .82), V(1.42, -.43, s * .84), V(1.51, -.37, s * .855), V(1.55, -.27, s * .86)], .048, sm));
    leg('B', 1.0, -.1, s * .5, ...B); }
  // kelenjar racun di paha + saluran ke taji (tembus pandang, hanya babak taji)
  const vm = new THREE.MeshStandardMaterial({ color: '#ff6a4a', emissive: '#c4210f', emissiveIntensity: .7, roughness: .35, transparent: true, opacity: 0, depthTest: false, depthWrite: false }), vg = new THREE.Group(), kid = new THREE.Mesh(ball(.17, .11, .05), vm); at(kid, .92, -.08, .82, 0, 0, -.5); vg.add(kid);
  vg.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(1.0, -.14, .84), V(1.14, -.24, .87), V(1.22, -.4, .85), V(1.33, -.44, .82)]), 30, .018, 8), vm)); vg.traverse(o => o.renderOrder = 9); g.add(vg); g.userData.venomM = vm;
  g.userData.anchors = { punggung: V(.3, .6, 0), taji: V(1.54, -.31, .87), kelenjar: V(.92, -.08, .84), perut: V(.5, -.5, 0) }; return g; }
export function buildEkor() { const g = new THREE.Group();
  g.add(furry(loft([[-.05, 0, .03, .03, .03], [.02, 0, .3, .17, .15], [.35, 0, .4, .15, .12], [.8, .01, .51, .13, .1], [1.2, .03, .49, .11, .08], [1.5, .05, .34, .08, .06], [1.62, .06, .03, .02, .02]], { nu: 80, col: (u, k) => new THREE.Color('#4e2f1b').lerp(new THREE.Color('#a57d58'), cl(-k)) }), { len: .1, n: 16, lay: 1.1 }));
  g.userData.anchors = { tengah: V(.9, .12, .1), ujung: V(1.5, .1, 0) }; return g; }
export function buildPlatypus(jantan = true) { const g = new THREE.Group(), P = { paruh: buildParuh(), badan: buildBadan(jantan), ekor: buildEkor() }; for (const k in P) { P[k].position.set(...JOINT[k]); g.add(P[k]); } g.userData.parts = P; return g; }
// ───── BEBEK (mallard jantan disederhanakan)
export function buildBebek() { const g = new THREE.Group(), or = new THREE.MeshPhysicalMaterial({ color: '#f2a127', roughness: .45, clearcoat: .4 });
  g.add(mesh(loft([[-1.05, .12, .03, .03, .03], [-.95, .1, .3, .28, .3], [-.5, 0, .56, .48, .5], [.1, -.02, .6, .5, .46], [.7, .1, .42, .32, .34], [1.1, .28, .18, .12, .14], [1.3, .4, .02, .02, .02]], { col: (u) => u < .24 ? '#7c4a2c' : u > .86 ? '#2b2a2e' : '#dcd6cb' }), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75 })));
  const green = new THREE.MeshPhysicalMaterial({ color: '#1f7a50', roughness: .35, clearcoat: .6 }); const nk = mesh(new THREE.CylinderGeometry(.19, .3, .7, 28), green); at(nk, -.86, .56, 0, 0, 0, .12); g.add(nk); const rg = mesh(new THREE.TorusGeometry(.275, .035, 10, 32), M('#fbf8f1')); at(rg, -.83, .3, 0, Math.PI / 2, -.12, 0); g.add(rg);
  g.add(at(mesh(ball(.33, .3, .27), green), -.98, 1.0, 0)); g.add(at(mesh(loft([[-.62, 0, .02, .02, .02], [-.58, 0, .14, .03, .04], [-.42, 0, .19, .05, .06], [-.2, .02, .14, .09, .08], [0, .03, .13, .13, .1]], { sq: .85 }), or), -1.18, .95, 0)); g.userData.bill = V(-1.6, .97, 0);
  for (const s of [-1, 1]) { g.add(at(eye(.045), -1.1, 1.08, s * .21)); g.add(at(mesh(loft([[-.6, 0, .02, .02, .02], [-.4, 0, .08, .24, .2], [.2, .02, .1, .28, .2], [.8, .1, .05, .12, .08], [1.05, .16, .01, .01, .01]]), M('#8d8578')), 0, .08, s * .53)); const l = mesh(new THREE.CylinderGeometry(.045, .05, .4, 12), or); g.add(at(l, .05, -.62, s * .25)); const f = webFoot(.45, or, or); g.add(at(f, .02, -.84, s * .25)); }
  g.userData.y0 = -.86; return g; }
// ───── OTTER dan BEAVER: badan berbulu + kepala + kaki + ekor
function mammal({ body, head, c0, c1, ear = .09, snout, len }) { const g = new THREE.Group(), col = (u, k) => new THREE.Color(c0).lerp(new THREE.Color(c1), cl((-k + .05) / .8)); g.add(furry(loft(body, { nu: 80, col }), { len, n: 12 }));
  const [hx, hy, r] = head, h = new THREE.Group(); h.position.set(hx, hy, 0); g.add(h); h.add(furry(ball(r * 1.12, r * .92, r), { len: len * .8, n: 10, color: c0 })); h.add(at(furry(ball(r * .5, r * .4, r * .55), { len: len * .4, n: 7, color: snout }), -r * .85, -r * .22, 0));
  h.add(at(mesh(ball(r * .15, r * .13, r * .2), M('#1c1614', { roughness: .3 })), -r * 1.35, -r * .02, 0)); for (const s of [-1, 1]) { h.add(at(eye(r * .13), -r * .82, r * .26, s * r * .5)); h.add(at(furry(ball(ear * .5, ear, ear), { len: .03, n: 5, color: c0 }), r * .35, r * .68, s * r * .75)); } return g; }
export function buildOtter() { const g = mammal({ c0: '#7a5133', c1: '#e8cfa8', snout: '#ecd8b6', len: .08, head: [-1.35, .34, .33], body: [[-1.45, .3, .03, .03, .03], [-1.3, .28, .24, .22, .22], [-.9, .1, .33, .32, .3], [-.3, 0, .38, .34, .32], [.4, 0, .42, .38, .32], [.9, -.04, .34, .28, .24], [1.4, -.14, .17, .13, .12], [2.0, -.24, .09, .07, .07], [2.5, -.26, .02, .02, .02]] }), w = M('#4d3527'); for (const s of [-1, 1]) for (const x of [-.85, .62]) { g.add(at(furry(ball(.15, .26, .13), { len: .05, n: 7, color: '#7a5133' }), x, -.3, s * .27)); g.add(at(mesh(ball(.2, .06, .13), w), x - .08, -.52, s * .29)); } g.userData.y0 = -.57; return g; }
export function buildBeaver() { const g = mammal({ c0: '#8a5228', c1: '#c08a54', snout: '#b98350', len: .1, head: [-1.05, .22, .4], body: [[-1.1, .18, .03, .03, .03], [-.95, .16, .36, .32, .32], [-.4, .08, .56, .54, .5], [.2, .04, .66, .62, .54], [.7, -.05, .52, .46, .42], [.95, -.14, .26, .22, .2], [1.02, -.16, .03, .03, .03]] }), w = M('#3b2a22');
  g.add(at(mesh(new THREE.BoxGeometry(.05, .15, .15), M('#f6b04a', { roughness: .3 })), -1.47, -.02, 0)); for (const s of [-1, 1]) for (const x of [-.6, .5]) { g.add(at(furry(ball(.2, .2, .16), { len: .05, n: 7, color: '#8a5228' }), x, -.35, s * .38)); g.add(at(mesh(ball(.26, .07, .16), w), x - .1, -.5, s * .42)); }
  // ekor dayung bersisik
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#5a4438'; x.fillRect(0, 0, 256, 256); x.lineWidth = 5; for (let j = -1; j < 9; j++) for (let i = -1; i < 9; i++) { const a = i * 32 + (j % 2) * 16, b = j * 32; x.fillStyle = (i + j) % 3 ? '#6b5244' : '#75594a'; x.strokeStyle = '#33251f'; x.beginPath(); x.ellipse(a + 16, b + 16, 18, 20, 0, 0, 7); x.fill(); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2);
  g.add(at(mesh(loft([[-.1, 0, .12, .1, .1], [.2, 0, .2, .08, .08], [.6, .02, .42, .07, .06], [1.05, .05, .47, .06, .05], [1.4, .08, .3, .05, .04], [1.5, .09, .02, .01, .01]]), new THREE.MeshStandardMaterial({ map: t, roughness: .6 })), .85, -.2, 0, 0, 0, -.06)); g.userData.y0 = -.55; return g; }

// Bayi platypus: gemuk, bulu tipis, paruh pendek, mata masih tertutup
export function buildBayi() { const g = new THREE.Group(), pk = new THREE.MeshPhysicalMaterial({ color: '#c98f8a', roughness: .5, clearcoat: .3 });
  const kulit = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .55, clearcoat: .2, sheen: .6, sheenColor: new THREE.Color('#ffd9c8') });
  g.add(mesh(loft([[-.42, .02, .02, .02, .02], [-.36, .02, .13, .11, .09], [-.18, .03, .18, .17, .14], [.1, .02, .23, .21, .17], [.34, 0, .16, .12, .11], [.5, 0, .11, .05, .04], [.66, .02, .1, .03, .03], [.72, .02, .01, .01, .01]], { nu: 60, nv: 44, col: (u, k) => new THREE.Color('#c98a6c').lerp(new THREE.Color('#f6cdbb'), cl(-k * .8 + .35)) }), kulit));
  g.add(mesh(loft([[-.62, 0, .01, .01, .01], [-.59, 0, .08, .02, .02], [-.48, 0, .1, .03, .03], [-.36, .01, .085, .05, .05]], { nu: 30, nv: 28, sq: .85 }), pk));
  for (const s of [-1, 1]) { g.add(at(mesh(new THREE.CapsuleGeometry(.008, .04, 4, 8), M('#4a2c22')), -.31, .075, s * .105, 0, 0, Math.PI / 2)); for (const x of [-.14, .26]) g.add(at(mesh(ball(.075, .035, .05), pk), x - .03, -.13, s * .19, 0, s * -.5, 0)); }
  return g; }

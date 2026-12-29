// Taman pagi: papan kue lapis, jalur lari, pohon, bangku, lampu, meja kecil dengan dua gelas, dan pelari.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mulberry, jitter } from './engine/rng.js';
import { M, box } from './engine/palette.js';
import { scatterTrees, scatterTufts, scatterRocks } from './engine/props.js';
import { BAND } from './body.js';
import { runner } from './runner.js';
export const S = .36, TABLE = { x: -.7, z: 1.1, h: 2.7 }, ICE = [.05, 2.78, 1.3], PLAIN = [-1.12, 2.78, 1.3], RUN = { x: 1.55, z: .55 }, HIP = 2.25, BASEY = HIP + 5.2 * S;
const rb = (w, h, d, r, mt, x, y, z) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), mt); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
export function glass(cold, seed = 3) {
  const g = new THREE.Group(), R = mulberry(seed), h = 1.12, r0 = .25, r1 = .335;
  const pr = [[0, 0], [r0, 0], [r0 + .015, .04], [r1, h], [r1 - .025, h], [r0 - .02, .08], [0, .08]].map(a => new THREE.Vector2(...a));
  const gl = new THREE.Mesh(new THREE.LatheGeometry(pr, 56), new THREE.MeshPhysicalMaterial({ color: cold ? '#dff4ff' : '#ffffff', roughness: .05, metalness: 0, transparent: true, opacity: .1, side: THREE.DoubleSide, clearcoat: 1, envMapIntensity: .8, depthWrite: false })); gl.renderOrder = 5; g.add(gl);
  for (const [y, r] of [[h, r1 - .012], [.03, r0]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, .014, 10, 56), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .05, transparent: true, opacity: .75, envMapIntensity: 2 })); t.rotation.x = Math.PI / 2; t.position.y = y; t.renderOrder = 6; g.add(t); }
  const wh = .84, w = new THREE.Mesh(new THREE.CylinderGeometry(r0 - .02 + (r1 - r0) * .82, r0 - .02, wh, 48), new THREE.MeshPhysicalMaterial({ color: cold ? '#1ea4ea' : '#1c8fe0', roughness: .06, transparent: true, opacity: cold ? .78 : .78, clearcoat: .25, envMapIntensity: .25, emissive: '#1b9be8', emissiveIntensity: .32, depthWrite: false })); w.position.y = .09 + wh / 2; w.renderOrder = 3; g.add(w); g.userData.water = w; w.userData.r = r0 - .02 + (r1 - r0) * .82;
  const sf = new THREE.Mesh(new THREE.CircleGeometry(r0 - .02 + (r1 - r0) * .82, 48), new THREE.MeshPhysicalMaterial({ color: cold ? '#6fd0ff' : '#7cc9ee', roughness: .05, transparent: true, opacity: .7, depthWrite: false })); sf.rotation.x = -Math.PI / 2; sf.position.y = .09 + wh + .003; sf.renderOrder = 4; g.add(sf); g.userData.surf = sf;
  if (cold) { const im = new THREE.MeshPhysicalMaterial({ color: '#e3f6ff', roughness: .16, transparent: true, opacity: .8, clearcoat: 1 }); g.userData.ice = [];
    [[-.09, .88, .06], [.11, .93, -.03], [-.02, .7, -.1], [.09, .64, .1], [-.1, .52, .02], [.02, 1.03, .1]].forEach(([x, y, z], i) => { const c = new THREE.Mesh(new RoundedBoxGeometry(.2, .19, .2, 3, .035), im); c.position.set(x, y, z); c.rotation.set(R() * 3, R() * 3, R() * 3); c.renderOrder = 4; g.add(c); g.userData.ice.push(c); });
    const n = 170, dm = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshPhysicalMaterial({ color: '#f4fcff', roughness: .05, clearcoat: 1, transparent: true, opacity: .9 }), n), m4 = new THREE.Matrix4(); for (let i = 0; i < n; i++) { const a = R() * 6.283, y = .08 + R() * .88, r = r0 + .012 + (r1 - r0) * y / h, s = .007 + Math.pow(R(), 3) * .02; m4.makeRotationY(-a).scale(new THREE.Vector3(s * .5, s * 1.25, s)).setPosition(Math.cos(a) * r, y, Math.sin(a) * r); dm.setMatrixAt(i, m4); } dm.renderOrder = 7; g.add(dm); }
  return g;
}
export function buildWorld() {
  const g = new THREE.Group(), R = mulberry(41), N = 13;
  ['#2b3a67', '#49c6a5', '#ff9a5c', '#8a5f3e'].forEach((c, i) => g.add(rb(2 * N, .78, 2 * N, .34, M(c, { roughness: .8 }), 0, -3.36 + i * .78, 0))); g.add(rb(2 * N, .36, 2 * N, .14, M('#a9c96c'), 0, -.18, 0));
  // jalur lari melintang dengan garis putih
  g.add(box(2 * N - .5, .05, 4.2, M('#d8674a', { roughness: 1 }), 0, .02, -1.6, false)); for (const z of [-3.62, -2.2, -.95, .42]) g.add(box(2 * N - .5, .02, .09, M('#fff3e2'), 0, .055, z, false));
  const pt = R; for (let i = 0; i < 16; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.5 + pt() * .22, .55 + pt() * .2, .1, 9), M(new THREE.Color('#e9dcc2').offsetHSL(0, 0, (pt() - .5) * .06), { flatShading: true })); s.position.set(-7.5 + i * .95, .04, 4.6 + Math.sin(i * .8) * .5); s.rotation.y = pt() * 6; s.receiveShadow = true; g.add(s); }
  const clear = (x, z) => z < -5.2 || (z > 5.8 && Math.abs(x) > 8.6) || (Math.abs(x) > 9.5 && z > 1.5);
  scatterTrees(g, { seed: 91, count: 17, min: 2.7, area: [-11.8, 11.8, -11.8, 11], ok: clear, edge: 12 }); g.children.filter(o => o.userData.sway).forEach(o => { o.scale.multiplyScalar(1.15 + Math.abs(o.position.x % 1) * .45); });
  scatterTufts(g, R, { count: 520, areas: [[-12, 12, 1.2, 12], [-12, 12, -12, -4.2]], color: '#7fae52', skip: (x, z) => Math.abs(x - TABLE.x) < 1.6 && Math.abs(z - TABLE.z) < 1.3 }); scatterRocks(g, [[-6.4, 2.6], [-7, 3.1], [6.8, 3.2], [4.8, 6.6], [-4, 7.4], [8.2, -4.9], [-9, -4.8]], { y: .12 });
  { const cols = ['#ff8fab', '#ffd34d', '#ffffff', '#b79bff'], F = mulberry(12); for (let i = 0; i < 70; i++) { const x = -11 + F() * 22, z = F() < .6 ? 5.6 + F() * 6 : -4.4 - F() * 2; const f = new THREE.Mesh(new THREE.IcosahedronGeometry(.09 + F() * .05, 0), M(cols[i % 4])); f.position.set(x, .3 + F() * .15, z); f.castShadow = true; g.add(f, box(.025, .3, .025, M('#5e8a3e'), x, .15, z, false)); } }
  // semak
  for (let i = 0; i < 15; i++) { const b = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(.75 + R() * .5, 2), .09, 300 + i), M(new THREE.Color('#6f9f4b').offsetHSL((R() - .5) * .03, 0, (R() - .5) * .08), { flatShading: true })); b.position.set(-11.6 + i * 1.65 + R() * .5, .45, -4.75 - R() * .7); b.scale.y = .8; b.castShadow = b.receiveShadow = true; g.add(b); }
  // bangku dan lampu taman
  { const b = new THREE.Group(), w = M('#b9794a', { roughness: .7 }), k = M('#2b3547', { roughness: .5 }); b.position.set(-6.3, 0, -5.0 + .75); b.rotation.y = .12; for (let i = 0; i < 4; i++) b.add(rb(3.6, .12, .24, .04, w, 0, 1.25, -.4 + i * .28)); for (let i = 0; i < 3; i++) b.add(rb(3.6, .26, .1, .04, w, 0, 1.65 + i * .36, -.62 - i * .06)); for (const x of [-1.4, 1.4]) { b.add(box(.14, 1.2, .14, k, x, .6, .4), box(.14, 2.6, .14, k, x, 1.25, -.7)); } g.add(b); }
  for (const x of [-9.4, 9.2]) { const k = M('#2b3547', { roughness: .5 }), p = new THREE.Mesh(new THREE.CylinderGeometry(.09, .15, 6.4, 14), k); p.position.set(x, 3.2, -4.45); p.castShadow = true; const l = new THREE.Mesh(new THREE.SphereGeometry(.42, 24, 16), new THREE.MeshStandardMaterial({ color: '#fff6dc', emissive: '#ffe2a0', emissiveIntensity: .6 })); l.position.set(x, 6.7, -4.45); g.add(p, l); }
  // bukit jauh (tepi belakang papan) dan awan
  for (const [x, z, r, c] of [[-8, -15.5, 6.5, '#93bd86'], [2.5, -17, 8.5, '#a9cba0'], [11, -15.5, 6.5, '#8bb67f'], [-17, -17, 7, '#a9cba0'], [19, -18, 8, '#a9cba0']]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 24), M(c, { roughness: 1 })); m.scale.y = .72; m.position.set(x, -2, z - 3); g.add(m); }
  const cl = []; for (const [x, y, z, s] of [[-9, 13, -19, 1.5], [4, 15.5, -21, 1.9], [13, 11.5, -19, 1.3], [-1, 10.2, -24, 1.1]]) { const c = new THREE.Group(); for (const [a, b, r] of [[0, 0, 1], [1.1, -.15, .75], [-1.1, -.2, .7], [.45, .5, .7], [2, -.35, .45], [-1.9, -.4, .42]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), M('#ffffff', { roughness: 1, emissive: '#ffffff', emissiveIntensity: .25 })); m.position.set(a, b, 0); m.scale.z = .6; c.add(m); } c.position.set(x, y, z); c.scale.setScalar(s); g.add(c); cl.push(c); }
  // meja
  { const w = M('#e9b77a', { roughness: .55 }), w2 = M('#c98d52', { roughness: .6 }); g.add(rb(2.75, .16, 1.9, .07, w, TABLE.x, TABLE.h, TABLE.z), rb(2.45, .22, 1.6, .05, w2, TABLE.x, TABLE.h - .18, TABLE.z)); for (const [a, b] of [[-1.1, -.65], [1.1, -.65], [-1.1, .65], [1.1, .65]]) g.add(rb(.17, 2.5, .17, .04, w2, TABLE.x + a, 1.25, TABLE.z + b));
    for (const [p, c] of [[ICE, '#2f8fd8'], [PLAIN, '#ff9a5c']]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.44, .44, .035, 40), M(c, { roughness: .8 })); m.position.set(p[0], p[1] + .02, p[2]); m.receiveShadow = true; g.add(m); }
    const tw = rb(.75, .1, .55, .045, M('#fff6e8'), -.55, 2.84, .55); tw.rotation.y = .2; g.add(tw, rb(.76, .03, .12, .01, M(BAND), -.55, 2.89, .55)); }
  const ice = glass(true, 3), plain = glass(false, 4); ice.position.set(ICE[0], ICE[1] + .04, ICE[2]); plain.position.set(PLAIN[0], PLAIN[1] + .04, PLAIN[2]); g.add(ice, plain);
  const run = runner(); run.position.set(RUN.x, 0, RUN.z); g.add(run);
  return { group: g, ice, plain, run, clouds: cl };
}
// molekul H2O (O merah, H putih, sudut 104,5 derajat)
export function water3(s = 1) { const g = new THREE.Group(), O = new THREE.MeshPhysicalMaterial({ color: '#ff5a4a', roughness: .25, clearcoat: .8 }), H = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .25, clearcoat: .8 }); g.add(new THREE.Mesh(new THREE.SphereGeometry(.15, 24, 18), O)); for (const a of [-1, 1]) { const h = new THREE.Mesh(new THREE.SphereGeometry(.095, 20, 14), H), t = a * 52.25 * Math.PI / 180; h.position.set(Math.sin(t) * .17, -Math.cos(t) * .17, 0); g.add(h); } g.scale.setScalar(s); return g; }

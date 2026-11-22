// Benda alam acak: pohon (Poisson disk, tajuk icosahedron bergeser), batu, rumput rumpun, reed. Tiap benda punya benih sendiri.
import * as THREE from 'three';
import { mulberry, jitter, poisson } from './rng.js';
import { M, box } from './palette.js';
// ok(x,z): true bila titik boleh ditanami. count: jumlah utama; pohon tambahan tiap indeks i%3==1.
export function scatterTrees(g, { seed = 77, count = 9, min = 3.1, area = [-11, 11, -11, 11], ok, edge = 11.5, shadowColor = '#8cac66' }) {
  const RT = mulberry(seed), pts = poisson(RT, { count, min, area, ok });
  const extra = []; pts.forEach((p, i) => { if (i % 3 === 1) { const a = RT() * 6.28, x = p[0] + Math.cos(a) * 2.1, z = p[1] + Math.sin(a) * 2.1; if (ok(x, z) && Math.abs(x) < edge && Math.abs(z) < edge) extra.push([x, z]); } });
  [...pts, ...extra].forEach(([x, z], ti) => {
    const Rn = mulberry(1000 + ti * 131), tree = new THREE.Group(), th = .8 + Rn() * .8, sk = .7 + Rn() * .6;
    tree.add(box(.3 + Rn() * .1, th, .3 + Rn() * .1, M(new THREE.Color('#6b5a44').offsetHSL(0, 0, (Rn() - .5) * .08)), 0, th / 2, 0));
    const base = new THREE.Color('#7f9c52').lerp(new THREE.Color('#9cb468'), Rn()); base.offsetHSL(0, 0, (Rn() - .5) * .16);
    const nb = 2 + Math.floor(Rn() * 3);
    for (let b = 0; b < nb; b++) { const r = .7 + Rn() * .7, geo = jitter(new THREE.IcosahedronGeometry(r, 1), .12, ti * 10 + b), m = new THREE.Mesh(geo, M(base.clone().offsetHSL(0, 0, (Rn() - .5) * .05), { flatShading: true, roughness: .85 })); m.position.set((Rn() - .5) * .8, th + r * .7 + (Rn() - .5) * .6 + b * .15, (Rn() - .5) * .8); m.castShadow = true; tree.add(m); }
    tree.userData.sway = true; tree.position.set(x, 0, z); tree.scale.setScalar(sk); tree.rotation.set((Rn() - .5) * .21, Rn() * 6.28, (Rn() - .5) * .21); g.add(tree);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(1.7 * sk, 24), new THREE.MeshBasicMaterial({ color: shadowColor, transparent: true, opacity: .5 })); sh.rotation.x = -Math.PI / 2; sh.position.set(x + .5, .02, z + .5); sh.scale.set(1 + Rn() * .3, 1 + Rn() * .3, 1); g.add(sh); });
}
// Rumput rumpun: R dibagi dengan pemanggil (urutan panggilan menentukan hasil). areas dipilih 60/40.
export function scatterTufts(g, R, { count = 240, areas, skip = () => false, color = '#6f9a4f' }) {
  const tuft = new THREE.InstancedMesh(new THREE.ConeGeometry(.07, .34, 4), M(color, { roughness: 1 }), count), tm = new THREE.Matrix4(), q = new THREE.Quaternion(), sc3 = new THREE.Vector3(); let ti = 0;
  while (ti < count) { const [x0, x1, z0, z1] = areas[R() < .6 ? 0 : 1], x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0); if (skip(x, z)) continue;
    const nC = R() < .5 ? 1 : 2 + Math.floor(R() * 2);
    for (let c = 0; c < nC && ti < count; c++) { const k = .55 + R() * .8, px = x + (c ? (R() - .5) * .7 : 0), pz = z + (c ? (R() - .5) * .7 : 0); q.setFromEuler(new THREE.Euler((R() - .5) * .3, R() * 6, (R() - .5) * .3)); tm.compose(new THREE.Vector3(px, .15 + .17 * k, pz), q, sc3.set(k * (.7 + R() * .6), k * (.8 + R() * .7), k * (.7 + R() * .6))); tuft.setMatrixAt(ti++, tm); } }
  g.add(tuft); return tuft;
}
export function scatterRocks(g, list, { color = '#aeb0b2', y = .2 } = {}) {
  for (const [x, z] of list) { const Rr = mulberry(Math.round(x * 31 + z * 17 + 500)), rg = jitter(new THREE.DodecahedronGeometry(.35 + Rr() * .25, 0), .14, Math.round(x * 7 + z)), r = new THREE.Mesh(rg, M(new THREE.Color(color).offsetHSL(0, 0, (Rr() - .5) * .1), { flatShading: true })); r.scale.set(.8 + Rr() * .7, .5 + Rr() * .5, .8 + Rr() * .7); r.position.set(x, y, z); r.rotation.y = Rr() * 6; r.castShadow = true; g.add(r); }
}
export function scatterReeds(g, R, list, { n = 7, leaf = '#5e9a49', head = '#7a5230' } = {}) {
  const reedM = M(leaf, { roughness: .8 });
  for (const [x, z] of list) for (let i = 0; i < n; i++) { const h = 1.0 + R() * 1.1, r = new THREE.Mesh(new THREE.ConeGeometry(.045, h, 4), reedM); r.position.set(x + (R() - .5) * .7, h / 2 - .1, z + (R() - .5) * .7); r.rotation.set((R() - .5) * .3, 0, (R() - .5) * .3); r.castShadow = true; g.add(r);
    if (i % 3 === 0) { const hd = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, .26, 6), M(head)); hd.position.set(r.position.x, h - .05, r.position.z); hd.rotation.copy(r.rotation); g.add(hd); } }
}
export * from './room.js';
export { roomBoard } from './board.js';

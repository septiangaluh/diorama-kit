// Papan sungai Australia: air bening terpotong di depan, tepian rumput, pohon eukaliptus, pakis, batu besar tempat platypus, bukit jauh.
import * as THREE from 'three';
import { mulberry, jitter, poisson } from './engine/rng.js';
import { M, box } from './engine/palette.js';
import { pondBoard } from './engine/board.js';
import { scatterTufts, scatterRocks, scatterReeds } from './engine/props.js';
import { makeRipples } from './engine/anim.js';
import { buildPlatypus } from './hewan.js';
export const PX = 1.2, PZ = 4.6, ROCK = .1;
function gum(g, x, z, i) { const R = mulberry(300 + i * 97), t = new THREE.Group(), h = 6 + R() * 3.2, lean = (R() - .5) * 1.6, pts = [0, .35, .7, 1].map((k, j) => new THREE.Vector3(lean * k * k + (j % 2 ? .18 : -.1) * (R() + .3), h * k, (R() - .5) * .7 * k)), c = new THREE.CatmullRomCurve3(pts), bark = M(new THREE.Color('#dccbb4').offsetHSL(0, 0, (R() - .5) * .08), { roughness: .8 });
  const tube = (cu, r0, r1, n = 24) => { const q = new THREE.TubeGeometry(cu, n, 1, 12), p = q.attributes.position, v = new THREE.Vector3(); for (let a = 0; a <= n; a++) { const o = cu.getPointAt(a / n), r = r0 + (r1 - r0) * Math.pow(a / n, .7); for (let b = 0; b <= 12; b++) { const id = a * 13 + b; v.fromBufferAttribute(p, id).sub(o).multiplyScalar(r).add(o); p.setXYZ(id, v.x, v.y, v.z); } } q.computeVertexNormals(); const m = new THREE.Mesh(q, bark); m.castShadow = m.receiveShadow = true; t.add(m); };
  tube(c, .34, .12); const base = new THREE.Color('#6f9a72').lerp(new THREE.Color('#9db86b'), R());
  const leaf = (o, r, k) => { const m = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(r, 2), .13, i * 20 + k), M(base.clone().offsetHSL((R() - .5) * .03, 0, (R() - .5) * .09), { flatShading: true })); m.scale.y = .62; m.position.copy(o); m.castShadow = m.receiveShadow = true; t.add(m); };
  leaf(c.getPointAt(1), 1.25 + R() * .4, 0); const nb = 4 + (R() * 2 | 0); for (let b = 0; b < nb; b++) { const o = c.getPointAt(.5 + .42 * b / nb), a = R() * 6.28, L = 1.1 + R() * 1.1, e = o.clone().add(new THREE.Vector3(Math.cos(a) * L, .7 + R() * .8, Math.sin(a) * L)); tube(new THREE.CatmullRomCurve3([o, o.clone().lerp(e, .5).add(new THREE.Vector3(0, -.1, 0)), e]), .1, .04, 10); leaf(e, .75 + R() * .55, b + 1); }
  t.position.set(x, 0, z); t.userData.sway = true; g.add(t); }
function fern(g, x, z, i) { const R = mulberry(900 + i * 31), t = new THREE.Group(), m = M(new THREE.Color('#5c9150').offsetHSL((R() - .5) * .04, 0, (R() - .5) * .08), { side: THREE.DoubleSide }); const n = 9 + (R() * 4 | 0); for (let k = 0; k < n; k++) { const a = k / n * 6.28 + R() * .4, L = .9 + R() * .6, q = new THREE.PlaneGeometry(L, .26, 10, 1), p = q.attributes.position; for (let j = 0; j < p.count; j++) { const u = p.getX(j) / L + .5; p.setXYZ(j, u * L, Math.sin(u * 2.3) * L * .55, p.getY(j) * (1 - u) * (1.4 - .5 * (Math.round(u * 10) % 2))); } q.computeVertexNormals(); const f = new THREE.Mesh(q, m); f.rotation.y = a; f.castShadow = true; t.add(f); } t.position.set(x, .02, z); g.add(t); }
export function buildWorld() {
  const g = new THREE.Group(), R = mulberry(21), W = { BOARD: 14, PX0: -9, PX1: 14, PZ0: -6, PZ1: 14, FLOOR: -3.8, WATER: -.5, colors: { GRASS: '#b9cf7c', SOIL: '#b5683c', CLAY: '#e0a56c', BASE: '#3a3550', GRAVEL: '#d9c79c' } };
  const { grassAreas, water } = pondBoard(g, R, W); water.material.color.set('#2fa39a'); water.material.opacity = .5; water.material.roughness = .6; water.material.specularIntensity = .25;
  [['#49c6a5', 0], ['#ff9a5c', 1], ['#f6e7c8', 2], ['#2b3a67', 3]].forEach(([c, i]) => g.add(box(28 - i * .5, 1.5, 28 - i * .5, M(c, { roughness: .8 }), 0, W.FLOOR - 1.75 - i * 1.5, 0)));
  // bukit jauh berlapis, memudar ke latar
  [['#b9cfae', -30, 9, 1.1], ['#cfd9b6', -38, 13, 2.3], ['#e6dcc0', -48, 18, 4.1]].forEach(([c, z, h, ph], k) => { const s = new THREE.Shape(); s.moveTo(-80, -50); for (let x = -80; x <= 80; x += 2) s.lineTo(x, h * (.55 + .28 * Math.sin(x * .09 + ph) + .17 * Math.sin(x * .21 + ph * 2))); s.lineTo(80, -50); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); m.position.z = z; g.add(m); });
  const RT = mulberry(8), spots = poisson(RT, { count: 11, min: 3.4, area: [-13, 13, -13, -7.6] }); spots.forEach(([x, z], i) => gum(g, x, z, i)); [[-12, -2.5], [-11.6, 3.5]].forEach(([x, z], i) => gum(g, x, z, 20 + i));
  poisson(RT, { count: 16, min: 1.4, area: [-13, 13, -8.4, -6.6] }).forEach(([x, z], i) => fern(g, x, z, i)); poisson(RT, { count: 7, min: 1.8, area: [-13, -9.8, -5, 13] }).forEach(([x, z], i) => fern(g, x, z, 40 + i));
  scatterTufts(g, R, { count: 420, areas: grassAreas }); scatterRocks(g, [[-9.6, 1], [-4, -7], [6, -6.8], [9.7, -7.4], [-9.8, 8]]); scatterReeds(g, R, [[-8.7, -4], [-8.6, 5.5], [-6, -5.7], [-1.5, -5.6], [4.2, -5.7], [10.5, -5.6]]);
  // batu besar + lumut, kayu apung
  const st = (r, sx, sy, sz, x, y, z, c, k) => { const m = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(r, 4), .03, k), M(c, { roughness: .95 })); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  st(1, 3.5, 2.0, 2.2, PX, ROCK - 2.0, PZ, '#9c9890', 1); st(1, 1.3, .9, 1.1, PX - 4.6, -1.05, PZ + .6, '#b0aaa0', 2); st(1, 1.0, .75, .9, PX + 7.6, -1.0, PZ + 2.6, '#8f8b86', 3); st(1, 2.2, 1.6, 1.8, PX + 1, -3.4, PZ + 3.4, '#a59f95', 4);
  const moss = M('#86a856'); const RM = mulberry(66); for (let i = 0; i < 90; i++) { const a = RM() * 6.28, d = .55 + RM() * .35, x = Math.cos(a) * d * 3.5, z = Math.sin(a) * d * 2.2, y = ROCK - 2 + 2 * Math.sqrt(1 - d * d); const m = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(  .07 + RM() * .09, 1), .15, i), moss); m.scale.y = .45; m.position.set(PX + x, y, PZ + z); m.castShadow = m.receiveShadow = true; g.add(m); }
  const log = new THREE.Mesh(new THREE.CylinderGeometry(.42, .5, 6.5, 18), M('#8a6546')); log.rotation.set(.1, .5, Math.PI / 2 - .08); log.position.set(-4.6, -.45, -1.4); log.castShadow = log.receiveShadow = true; g.add(log);
  for (const [x, z, r] of [[-3.4, 7.5, .7], [-5, 6.3, .5], [6.4, 1.6, .75], [7.6, 2.8, .5], [5.2, -2, .6]]) { const l = new THREE.Mesh(new THREE.CircleGeometry(r, 28, .35, Math.PI * 2 - .5), new THREE.MeshStandardMaterial({ color: '#8fbf63', roughness: .8, side: THREE.DoubleSide })); l.rotation.set(-Math.PI / 2, 0, R() * 6); l.position.set(x, -.46, z); g.add(l); }
  const rip = makeRipples(g, { n: 4, y: -.47, x: 0, z: 0, r0: 2.4, r1: 5, color: '#eafff8' }); g.traverse(o => { if (o.geometry && o.geometry.type === 'RingGeometry') o.geometry = new THREE.RingGeometry(.986, 1, 96); });
  const plat = new THREE.Group(), body = buildPlatypus(); body.scale.setScalar(.95); body.position.y = .56; plat.add(body); plat.position.set(PX, ROCK, PZ); plat.rotation.y = .62; g.add(plat);
  return { group: g, plat, body, rip, water, ripM: g.children.filter(o => o.geometry && o.geometry.type === 'RingGeometry') };
}

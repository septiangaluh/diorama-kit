// Papan jalan kota: strata kue lapis, jalan, trotoar, toko, pohon, lampu, mobil, dan pejalan kaki berputar mulus (periode = DUR).
import * as THREE from 'three';
import { mat, mesh, rbox } from './models.js';
import { person, walk, setShoe } from './human.js';
import * as BGU from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry, jitter, cl, lerp } from './engine/rng.js';
export const HX = 9.6, HZ = 8.4, ORANGE = '#ff7a3d';
const canvasTex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
// gabungkan mesh diam per material supaya render ringan
function bake(root) { root.updateMatrixWorld(true); const by = new Map(), out = new THREE.Group(); root.traverse(o => { if (!o.isMesh) return; if (o.material.transparent) return; const k = o.material.uuid + o.castShadow; if (!by.has(k)) by.set(k, { m: o.material, c: o.castShadow, gs: [] }); let q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const n of Object.keys(q.attributes)) if (n !== 'position' && n !== 'normal') q.deleteAttribute(n); q.applyMatrix4(o.matrixWorld); by.get(k).gs.push(q); }); for (const { m, c, gs } of by.values()) out.add(mesh(BGU.mergeGeometries(gs), m, 0, 0, 0, c)); return out; }
export function buildStreet(DUR) {
  const root = new THREE.Group(); let g = new THREE.Group(); const R = mulberry(77);
  ['#2b3a67', '#49c6a5', '#ff9a5c', '#f6e7c8'].forEach((c, i) => g.add(mesh(rbox(2 * HX, .74, 2 * HZ, .3), mat(c), 0, -.62 - 4 * .74 + .37 + (i + .55) * .74, 0)));
  const shT = canvasTex(256, 256, x => { const q = x.createRadialGradient(128, 128, 20, 128, 128, 126); q.addColorStop(0, 'rgba(70,40,20,.6)'); q.addColorStop(.62, 'rgba(70,40,20,.38)'); q.addColorStop(1, 'rgba(90,55,30,0)'); x.fillStyle = q; x.fillRect(0, 0, 256, 256); }), shadow = new THREE.Mesh(new THREE.PlaneGeometry(32, 29), new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, -3.6, .6); root.add(shadow);
  // jalan z -2.1..2.0, trotoar belakang -4.4..-2.1, plaza depan 2.0..8.2
  g.add(mesh(rbox(2 * HX - .3, .3, 2 * HZ - .3, .1), mat('#d9cbb2'), 0, -.32, 0, false));
  g.add(mesh(new THREE.BoxGeometry(2 * HX - .3, .06, 4.1), mat('#55606e'), 0, -.15, -.05, false));
  for (let i = 0; i < 9; i++) g.add(mesh(new THREE.BoxGeometry(1.0, .02, .13), mat('#f6f1e7'), -8.2 + i * 2.05, -.11, -.05, false));
  for (let i = 0; i < 6; i++) g.add(mesh(new THREE.BoxGeometry(.34, .022, 3.5), mat('#f6f1e7'), 3.6 + i * .62, -.105, -.05, false));
  const tile = (z0, z1, cs) => { const n = Math.round((z1 - z0) / 1.03), dz = (z1 - z0) / n; for (let j = 0; j < n; j++) { let x = -HX + .2; while (x < HX - .25) { const w = Math.min(.9 + R() * 1.1, HX - .2 - x); if (w > .15) g.add(mesh(new THREE.BoxGeometry(w - .035, .17, dz - .035), mat(cs[Math.floor(R() * cs.length)]), x + w / 2, -.085, z0 + (j + .5) * dz, false)); x += w; } } };
  tile(2.0, HZ - .2, ['#eadcc2', '#e3d3b6', '#efe3cd', '#dfceb0']); tile(-4.5, -2.1, ['#e6d8be', '#dccbad', '#ebdec6']);
  for (const z of [2.03, -2.13]) g.add(mesh(new THREE.BoxGeometry(2 * HX - .3, .22, .15), mat('#fbf5e6'), 0, -.06, z, false));
  // toko (tanpa tulisan)
  const shops = [[-6.55, 5.2, 4.7, '#f2c9a0', '#d9564a'], [-1.2, 4.9, 6.1, '#bfe0d4', '#2f9d86'], [3.55, 4.1, 4.2, '#f7e2b0', '#e58a2c'], [7.35, 3.2, 5.4, '#c9cdee', '#5a62b8']];
  shops.forEach(([x, w, h, c, a], si) => { const z = -6.3, d = 3.4; g.add(mesh(rbox(w, h, d, .1), mat(c), x, h / 2 - .15, z)); g.add(mesh(rbox(w + .2, .26, d + .2, .08), mat('#fffaf0'), x, h - .1, z));
    const gl = mat('#33506b', { roughness: .25 }), ww = w - 1.7; g.add(mesh(rbox(ww + .16, 1.76, .12, .04), mat('#fffaf0'), x - .5, 1.1, z + d / 2)); g.add(mesh(rbox(ww, 1.6, .14, .03), gl, x - .5, 1.1, z + d / 2 + .02)); g.add(mesh(rbox(.86, 2.0, .14, .03), mat(a), x + w / 2 - .72, 1.0, z + d / 2)); g.add(mesh(new THREE.SphereGeometry(.06, 8, 6), mat('#ffd34d'), x + w / 2 - .98, 1.0, z + d / 2 + .1));
    const n = Math.round((w - .3) / .46), aw = (w - .3) / n; for (let i = 0; i < n; i++) { const s = mesh(new THREE.BoxGeometry(aw, .07, 1.05), mat(i % 2 ? '#fffaf0' : a), x - w / 2 + .15 + (i + .5) * aw, 2.38, z + d / 2 + .46); s.rotation.x = .42; g.add(s); }
    if (h > 4.4) for (let i = 0; i < Math.floor(w / 1.4); i++) { const wx = x - w / 2 + .95 + i * 1.4, wy = 3.45 + (h - 4.7) * .5 + R() * .05; g.add(mesh(rbox(.8, 1.0, .1, .03), mat('#fffaf0'), wx, wy, z + d / 2)); g.add(mesh(rbox(.64, .84, .12, .03), mat(R() > .45 ? '#ffe3a0' : '#4a6580', { roughness: .3 }), wx, wy, z + d / 2 + .02)); }
    if (si === 0) for (let i = 0; i < 4; i++) g.add(mesh(rbox(.2, .12, .36, .05), mat(['#8a93a3', '#5a62b8', '#d9564a', '#7ca06a'][i]), x - 1.9 + i * .75, .62, z + d / 2 + .16)); });
  // pohon di tepi jalan belakang, lampu
  const trees = []; [[-9, -3.0], [-3.75, -4.0], [1.45, -4.0], [5.75, -4.05]].forEach(([x, z], i) => { const r = mulberry(200 + i * 13), t = new THREE.Group(), h = 1.5 + r() * .5; t.add(mesh(new THREE.CylinderGeometry(.09, .15, h, 7), mat('#7a5a3c'), 0, h / 2, 0)); for (const [dx, dz, l] of [[.3, .1, .7], [-.28, .16, .6], [.05, -.3, .65]]) { const br = mesh(new THREE.CylinderGeometry(.03, .06, l, 6), mat('#6b4d33'), dx * .5, h + .15, dz * .5); br.rotation.set(dz * 1.6, 0, -dx * 1.6); t.add(br); } const LC = ['#5f9450', '#74a85f', '#4d8244', '#86b56c'].map(c => mat(c, { roughness: .95 })); for (let k = 0; k < 300; k++) { const u = r() * 2 - 1, a = r() * 6.28, q = Math.sqrt(1 - u * u), R1 = .5 + .42 * r(), lump = 1 + .22 * Math.sin(a * 3 + i) * q; t.add(mesh(jitter(new THREE.IcosahedronGeometry(.075 + r() * .085, 0), .5, i * 99 + k), LC[Math.min(3, Math.floor((u + 1) * 1.2 + r() * 1.6))], Math.cos(a) * q * R1 * lump, h + .62 + u * R1 * .82, Math.sin(a) * q * R1 * lump)); } const bt = bake(t); t.clear(); t.add(bt); t.position.set(x, 0, z); root.add(t); trees.push(t); });
  for (const x of [-7.6, 1.2, 8.4]) { const l = new THREE.Group(); l.add(mesh(new THREE.CylinderGeometry(.05, .08, 3.4, 8), mat('#2b3a67'), 0, 1.7, 0)); l.add(mesh(new THREE.SphereGeometry(.2, 14, 10), mat('#fff3cf', { emissive: '#ffd98a', emissiveIntensity: .5 }), 0, 3.5, 0)); l.position.set(x, 0, 2.3); g.add(l); }
  root.add(bake(g)); g = root;
  // mobil
  // mobil: profil samping diekstrusi, kaca, pelek, lampu, gagang pintu, spion
  const ext = (pts, d, bev, curve) => { const sh = new THREE.Shape(); sh.moveTo(...pts[0]); if (curve) sh.splineThru(pts.slice(1).map(p => new THREE.Vector2(...p))); else pts.slice(1).forEach(p => sh.lineTo(...p)); const q = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 4, curveSegments: 20 }); q.translate(0, 0, -d / 2); return q; };
  const car = c => { const q = new THREE.Group(), pa = new THREE.MeshPhysicalMaterial({ color: c, roughness: .32, clearcoat: .8, clearcoatRoughness: .2 }), gl = mat('#1f2f3d', { roughness: .08, metalness: .2 }), dk = mat('#20242b', { roughness: .7 }), cr = mat('#c9ced4', { metalness: .7, roughness: .3 });
    q.add(mesh(ext([[-1.32, .3], [-1.36, .62], [-1.25, .8], [-.7, .86], [.45, .84], [.95, .76], [1.3, .62], [1.36, .4], [1.3, .24], [0, .2], [-1.25, .22], [-1.32, .3]], 1.06, .07, true), pa));
    q.add(mesh(ext([[-1.0, .84], [-.72, 1.25], [-.35, 1.36], [.15, 1.33], [.45, 1.18], [.82, .82], [0, .8], [-1.0, .84]], .84, .06, true), pa));
    q.add(mesh(ext([[-.8, .92], [-.62, 1.2], [-.3, 1.28], [-.2, 1.28], [-.2, .92]], .985, .01), gl), mesh(ext([[-.12, .92], [-.12, 1.28], [.12, 1.26], [.38, 1.13], [.62, .92]], .985, .01), gl));
    const ws = mesh(rbox(.03, .5, .8, .015), gl, .66, 1.07, 0); ws.rotation.z = .86; q.add(ws); const rw = mesh(rbox(.03, .42, .78, .015), gl, -.9, 1.06, 0); rw.rotation.z = -.6; q.add(rw);
    for (const x of [-.82, .84]) for (const z of [-1, 1]) { const w = mesh(new THREE.TorusGeometry(.19, .075, 12, 30), dk, x, .24, z * .575); q.add(w); const d = mesh(new THREE.CylinderGeometry(.17, .17, .1, 24), cr, x, .24, z * .575); d.rotation.x = Math.PI / 2; q.add(d); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, s = mesh(rbox(.035, .15, .02, .008), dk, x + Math.sin(a + .6) * .09, .24 + Math.cos(a + .6) * .09, z * .632, false); s.rotation.z = -a - .6; q.add(s); } const ar = mesh(new THREE.TorusGeometry(.285, .035, 8, 24, Math.PI), dk, x, .24, z * .6, false); q.add(ar); }
    for (const z of [-.4, .4]) { q.add(mesh(rbox(.06, .12, .24, .03), mat('#fff6dc', { emissive: '#fff0c0', emissiveIntensity: .5, roughness: .2 }), 1.37, .58, z, false)); q.add(mesh(rbox(.05, .12, .2, .02), mat('#c22d2d', { roughness: .25 }), -1.4, .64, z, false)); q.add(mesh(rbox(.1, .09, .1, .03), pa, .52, .95, z * 1.5)); }
    q.add(mesh(rbox(.04, .1, .5, .02), dk, 1.4, .4, 0, false)); for (const z of [-1, 1]) { for (const x of [-.42, .32]) q.add(mesh(rbox(.16, .03, .03, .01), cr, x, .74, z * .605, false)); q.add(mesh(rbox(.012, .5, .01, .004), dk, -.16, .58, z * .603, false)); }
    const o = bake(q), n = new THREE.Group(); o.scale.setScalar(1.16); n.add(o); g.add(n); return n; };
  const cars = [[car('#3fa7a0'), -1.05, 1, 6, .1], [car('#f2efe6'), .95, -1, 5, .55]];
  // pejalan kaki: [lajur z, arah, putaran per video], satu lajur satu kecepatan supaya tidak bertabrakan
  const lanes = [[-3.25, 1, 3], [3.1, -1, 3], [4.1, 1, 4], [5.1, -1, 4], [6.1, 1, 3]], SK = ['#c98f66', '#b97f56', '#d9a67c', '#9a6440'], TP = ['#4e8fc7', '#d9564a', '#7a6bc4', '#f0b93a', '#5b9e74', '#e88fa8', '#e9e2d0', '#3d7f8c'], PT = ['#37435c', '#5b4a3f', '#4a5a4c', '#6b7280'], SC = ['#8a93a3', '#3c6fd1', '#f4f1e8', '#6d8f5a', '#7a55b0', '#2b2f3a', '#d9a7b8', '#46a39a'];
  // penumpang oranye dipilih supaya semuanya ada di papan saat dihitung (lihat cek di video.js)
  const people = [], OR = new Set([0, 4, 5, 11]); let n = 0;
  lanes.forEach(([z, dir, k], li) => { for (let j = 0; j < 3; j++, n++) { const or = OR.has(n), st = [0, 1, 2, 0, 3, 0, 2, 1][n % 8], p = person({ skin: SK[Math.floor(R() * 4)], hair: st === 2 ? ['#7a6bc4', '#e3d6c0', '#3d7f8c'][n % 3] : ['#2a1f1a', '#4a3226', '#1c1817'][n % 3], top: TP[(n * 3 + 1) % 8], pants: PT[Math.floor(R() * 4)], shoeC: or ? ORANGE : SC[n % 8], style: st, s: .9 + R() * .14 }); p.rotation.y = dir * Math.PI / 2; g.add(p); people.push({ p, col: new THREE.Color(or ? ORANGE : SC[n % 8]), z: z + (R() - .5) * .12, dir, k, ph: (j + R() * .35) / 3 + li * .13, or, n, f: 3.3 + R() * .5 }); } });
  const hero = person({ skin: '#d29a6e', hair: '#3a261c', top: '#2f9d86', pants: '#2f3b55', shoeC: ORANGE, style: 0, hi: true, hood: true, s: 1.06 }); g.add(hero);
  const LX = 2 * HX - .8, posAt = (q, t) => { const u = ((q.ph + q.dir * q.k * t / DUR) % 1 + 1) % 1; return { x: (u - .5) * LX, e: cl(Math.min(u, 1 - u) * LX / .7) }; };
  const heroX = t => t < 6.2 ? -2.6 + .9 * t : t < 30 ? 2.98 + .62 * (1 - Math.exp(-(t - 6.2) * 1.45)) : t < 50 ? -2.6 - .9 * 3.73 + .0 : -2.6 - .9 * (DUR - t) ;
  const heroV = t => t < 6.2 ? 1 : t < 8.6 ? Math.exp(-(t - 6.2) * 1.45) : t < 50 ? 0 : cl((t - 50) / .3);
  const OC = new THREE.Color(ORANGE), tmp = new THREE.Color(), fake = (q, t) => cl((t - q.tf) / .22) * (1 - cl((t - 9.05 - (q.n % 5) * .12) / .35));   // ilusi: semua tampak oranye, lalu kembali ke warna asli
  people.forEach(q => { q.tf = 3.75 + ((q.n * 7) % 15) / 15 * .95; });
  const update = t => {
    for (const q of people) { const { x, e } = posAt(q, t); q.x = x; q.on = e; q.p.scale.setScalar(Math.max(.001, e) * (q.s ??= q.p.scale.x)); walk(q.p, x * q.f * .8 * q.dir + q.n); if (!q.or) { const k = t < 12 ? fake(q, t) : 0; setShoe(q.p, tmp.copy(q.col).lerp(OC, k)); const fl = k > 0 && t < 6 ? Math.exp(-(t - q.tf) * 4) : 0; q.p.userData.shoes.forEach(s => { s.userData.up.emissive.set('#ff5a1a'); s.userData.up.emissiveIntensity = fl * .8; }); } q.p.position.x = x; q.p.position.z = q.z; }
    for (const [c, z, dir, k, ph] of cars) { const u = ((ph + dir * k * t / DUR) % 1 + 1) % 1, x = (u - .5) * (2 * HX - 2.4); c.position.set(x, -.1, z); c.rotation.y = dir > 0 ? 0 : Math.PI; c.scale.setScalar(Math.max(.001, cl(Math.min(u, 1 - u) * 16 / 1))); }
    const x = heroX(t), v = heroV(t); walk(hero, (x + 2.6) * 2.75, v); hero.position.x = x; hero.position.z = 7.3; hero.userData.v = v;
    trees.forEach((q, i) => { q.rotation.z = Math.sin(t * 2 * Math.PI * 9 / DUR + i) * .02; });
  };
  return { g, people, hero, update, posAt, trees, shadow };
}

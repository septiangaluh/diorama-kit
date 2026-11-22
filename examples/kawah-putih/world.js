// Diorama Kawah Putih Ciwidey: papan kue lapis lebar (24 x 24), kawah dengan danau putih kehijauan, tebing pucat, hutan pinus, kebun teh berundak,
// jalan setapak + pagar kayu + dek pandang, kabut. Semua prosedural dari kode (tanpa model unduhan). h(x,z) = tinggi medan, dipakai juga oleh penampang cutaway.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry, poisson, cl, lerp } from './engine/rng.js';
export const HALF = 12, CX = -1.2, CZ = -2.0, FLOOR_Y = 3.55, LAKE_Y = 4.2, DEPTH = 3.2, FAC = [7.4, -5.0], STRATA = ['#e0642a', '#8a5a3f', '#6b4d3e', '#5a5f6e'];
const ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const PATH = [[3.6, 11.6], [2.9, 9.5], [1.5, 7.9], [-.2, 6.6], [-1.0, 5.3], [-1.15, 3.9]], DECK = [-1.1, 3.5];
const lin = c => c.map(v => Math.pow(v, 2.2));
function teaW(x, z) { const dx = x - CX, dz = z - CZ, r = Math.hypot(dx, dz), th = Math.atan2(dz, dx); return ss(7.4, 10, r) * ss(.15, .85, Math.cos(th - .8)); }
function h0(x, z) {
  const dx = x - CX, dz = z - CZ, th = Math.atan2(dz, dx), r = Math.hypot(dx, dz) + .34 * Math.sin(3 * th + 1.1) + .24 * Math.sin(5 * th + .4) + .12 * Math.sin(8 * th);
  const dome = .3 + 8.2 * Math.exp(-Math.pow(r / 8.2, 2));
  let y = lerp(FLOOR_Y, dome, ss(3.4, 5.0, r));
  y += .42 * Math.exp(-Math.pow((r - 5.05) / .8, 2));
  y += (.2 * Math.sin(x * .9 + z * .5) + .14 * Math.sin(x * 1.7 - z * 1.3)) * ss(5.6, 9.5, r);
  const q = .26; return lerp(y, Math.round(y / q) * q, teaW(x, z));
}
// teras rata untuk pabrik belerang
export const FACY = h0(FAC[0], FAC[1]) - .1, shelfW = (x, z) => 1 - ss(2.9, 4.0, Math.hypot(x - FAC[0], z - FAC[1]));
export function h(x, z) { const y = h0(x, z), w = shelfW(x, z); return w > 0 ? lerp(y, FACY, w) : y; }
function distPath(x, z) { let best = 99; for (let i = 0; i < PATH.length - 1; i++) { const [ax, az] = PATH[i], [bx, bz] = PATH[i + 1], vx = bx - ax, vz = bz - az, t = cl(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)); best = Math.min(best, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return best; }
const mixc = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
function colorAt(x, z) {
  const dx = x - CX, dz = z - CZ, r = Math.hypot(dx, dz), th = Math.atan2(dz, dx), e = .12, sx = (h(x + e, z) - h(x - e, z)) / (2 * e), sz = (h(x, z + e) - h(x, z - e)) / (2 * e), s = Math.hypot(sx, sz);
  const n = Math.sin(x * 3.1 + z * 2.3) * .03 + Math.sin(x * 7.7 - z * 5.1) * .02;
  const forest = [.30, .52, .28], meadow = [.58, .72, .36], pale = [.92, .90, .82], rock = [.66, .65, .60], tea1 = [.52, .75, .30], tea2 = [.38, .60, .24], beach = [.88, .93, .86], dirt = [.86, .77, .57];
  const hp = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) - .5; }, jx = hp(Math.floor(x / 1.1), Math.floor(z / 1.1)), jf = 1 + jx * .22;
  let c = mixc(forest, meadow, ss(9.5, 12.5, r)); c = [c[0] * jf, c[1] * (1 + jx * .12), c[2] * jf];
  const tw = teaW(x, z); if (tw > .02) c = mixc(c, (() => { const yy = h(x, z), ph = Math.round(yy / .26), j2 = 1 + hp(ph, Math.floor(r * 1.3 + th * 3)) * .3; const t0 = mixc(tea2, tea1, ss(.3, .7, .5 + .5 * Math.sin(ph * 2.1 + Math.sin(th * 3 + ph) * 1.4))); return [t0[0] * j2, t0[1] * (1 + (j2 - 1) * .5), t0[2] * j2]; })(), tw);
  c = mixc(c, r < 6.4 ? pale : rock, ss(.8, 2.0, s) * (r < 8 ? 1 : .55));
  c = mixc(c, beach, 1 - ss(3.9, 4.6, r));
  c = mixc(c, pale, .55 * Math.exp(-Math.pow((r - 5.05) / .5, 2)));
  c = mixc(c, dirt, 1 - ss(.38, .62, distPath(x, z)));
  { const w = shelfW(x, z); if (w > 0) c = mixc(c, [.66, .58, .44], Math.min(1, w * 1.6)); }
  return [cl(c[0] + n), cl(c[1] + n), cl(c[2] + n)];
}
function terrainMesh() {
  const N = 150, S = 2 * HALF / N, pos = [], col = [], idx = [], P = (i, j) => i * (N + 1) + j;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const x = -HALF + j * S, z = -HALF + i * S; pos.push(x, h(x, z), z); col.push(...lin(colorAt(x, z))); }
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) idx.push(P(i, j), P(i + 1, j), P(i, j + 1), P(i, j + 1), P(i + 1, j), P(i + 1, j + 1));
  const skirt = (pts, flip) => { const base = pos.length / 3; pts.forEach(([x, z]) => { pos.push(x, h(x, z), z, x, 0, z); col.push(...lin([.48, .36, .24]), ...lin([.36, .27, .19])); });
    for (let k = 0; k < pts.length - 1; k++) { const a = base + k * 2, b = a + 1, c = a + 2, d = a + 3; flip ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, c, b, d); } };
  const e1 = [], e2 = [], e3 = [], e4 = []; for (let k = 0; k <= N; k++) { const u = -HALF + k * S; e1.push([u, -HALF]); e2.push([u, HALF]); e3.push([-HALF, u]); e4.push([HALF, u]); }
  skirt(e1, true); skirt(e2, false); skirt(e3, false); skirt(e4, true);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .96, metalness: 0 })); m.castShadow = true; m.receiveShadow = true; return m;
}
const radial = (stops, size = 256) => { const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), g = x.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2); stops.forEach(([o, col]) => g.addColorStop(o, col)); x.fillStyle = g; x.fillRect(0, 0, size, size); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
function lakeMesh() {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), g = x.createRadialGradient(S / 2, S / 2, 20, S / 2, S / 2, S / 2);
  g.addColorStop(0, '#9fe3c4'); g.addColorStop(.55, '#c4efd8'); g.addColorStop(.88, '#e2f7ea'); g.addColorStop(1, '#f1faf4'); x.fillStyle = g; x.fillRect(0, 0, S, S);
  const R = mulberry(5); x.globalAlpha = .16; for (let i = 0; i < 70; i++) { x.strokeStyle = R() > .5 ? '#ffffff' : '#4fb09f'; x.lineWidth = 2 + R() * 5; x.beginPath(); const a = R() * 6.28, rr = 40 + R() * 190; x.arc(S / 2, S / 2, rr, a, a + .5 + R() * 1.2); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.CircleGeometry(4.7, 72), new THREE.MeshStandardMaterial({ map: t, roughness: .55, metalness: 0, emissive: '#5ab99a', emissiveIntensity: .32 }));
  m.rotation.x = -Math.PI / 2; m.position.set(CX, LAKE_Y, CZ); m.receiveShadow = true; return m;
}
function pineGeo() {
  const parts = [], paint = (geo, c) => { const n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c[0]; a[i * 3 + 1] = c[1]; a[i * 3 + 2] = c[2]; } geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo; };
  const tr = new THREE.CylinderGeometry(.07, .1, .45, 5); tr.translate(0, .22, 0); parts.push(paint(tr, lin([.36, .24, .15])));
  [[.5, 1.0, .5], [.9, .8, .4], [1.25, .6, .3]].forEach(([y, hh, r], i) => { const c = new THREE.ConeGeometry(r, hh, 7); c.translate(0, y + hh / 2 - .1, 0); parts.push(paint(c, lin([.62 + i * .1, .86, .6]))); });
  return mergeGeometries(parts.map(p => p.toNonIndexed()));
}
export function buildKawah() {
  const g = new THREE.Group(), api = { group: g }, R = mulberry(77);
  // papan kue lapis (tepi membulat) + bayangan lingkaran lembut
  const bw = 2 * HALF + .7, lh = DEPTH / 4; api.board = new THREE.Group(); g.add(api.board);
  STRATA.forEach((c, i) => { const m = new THREE.Mesh(new RoundedBoxGeometry(bw, lh, bw, 4, .3), new THREE.MeshStandardMaterial({ color: c, roughness: .8 })); m.position.set(0, -DEPTH + lh / 2 + i * lh, 0); m.castShadow = m.receiveShadow = true; api.board.add(m); });
  { const sc = document.createElement('canvas'); sc.width = sc.height = 256; const sx = sc.getContext('2d'), gr = sx.createRadialGradient(128, 128, 20, 128, 128, 126); gr.addColorStop(0, 'rgba(60,40,40,.55)'); gr.addColorStop(.62, 'rgba(60,40,40,.32)'); gr.addColorStop(1, 'rgba(60,40,40,0)'); sx.fillStyle = gr; sx.fillRect(0, 0, 256, 256);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(bw * 1.7, bw * 1.7), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = -DEPTH - .02; g.add(sh); api.shadow = sh; }
  api.terrain = terrainMesh(); g.add(api.terrain); api.lake = lakeMesh(); g.add(api.lake);
  // butiran belerang mengapung
  { const m = new THREE.MeshStandardMaterial({ color: '#f1d44c', roughness: .6, emissive: '#6a5a10', emissiveIntensity: .25 }); api.sulfur = new THREE.Group();
    for (let i = 0; i < 34; i++) { const a = R() * 6.28, rr = Math.sqrt(R()) * 3.5, s = new THREE.Mesh(new THREE.SphereGeometry(.07 + R() * .08, 8, 6), m); s.scale.y = .45; s.position.set(CX + Math.cos(a) * rr, LAKE_Y + .03, CZ + Math.sin(a) * rr); api.sulfur.add(s); } g.add(api.sulfur); }
  // pinus (instance)
  { const geo = pineGeo(), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), pts = poisson(R, { count: 150, min: 1.05, area: [-11.5, 11.5, -11.5, 11.5], tries: 4000,
      ok: (x, z) => Math.hypot(x - CX, z - CZ) > 6.6 && teaW(x, z) < .3 && distPath(x, z) > 1.1 && Math.hypot(x - DECK[0], z - DECK[1]) > 1.8 && Math.hypot(x - FAC[0], z - FAC[1]) > 4.0 });
    const im = new THREE.InstancedMesh(geo, mat, pts.length), d = new THREE.Object3D(), c = new THREE.Color(); pts.forEach(([x, z], i) => { const s = .6 + R() * .85, tall = .75 + R() * .9; d.position.set(x, h(x, z) - .05, z); d.scale.set(s, s * tall, s); d.rotation.set((R() - .5) * .22, R() * 6, (R() - .5) * .22); d.updateMatrix(); im.setMatrixAt(i, d.matrix); const k = R(); c.setHSL(k < .22 ? .2 + R() * .04 : .3 + R() * .06, .4 + R() * .25, .26 + R() * .2, THREE.SRGBColorSpace); im.setColorAt(i, c); });
    im.castShadow = true; im.receiveShadow = true; g.add(im); api.pines = im; }
  // pohon meranggas pucat di sekitar tebing (ciri khas Kawah Putih)
  { const parts = [], mk = (geo, col) => { const n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col[0]; a[i * 3 + 1] = col[1]; a[i * 3 + 2] = col[2]; } geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo.toNonIndexed(); };
    const tr = new THREE.CylinderGeometry(.05, .12, 1.5, 5); tr.translate(0, .75, 0); parts.push(mk(tr, lin([.78, .76, .70])));
    [[.7, .5, .9], [1.0, -.6, 1.7], [1.2, 1.1, 3.4], [.45, -1.0, .2]].forEach(([y, a, ry]) => { const b = new THREE.CylinderGeometry(.015, .04, .7, 4); b.translate(0, .35, 0); b.rotateZ(a); b.rotateY(ry); b.translate(0, y, 0); parts.push(mk(b, lin([.8, .78, .72]))); });
    const geo = mergeGeometries(parts), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }), pts = poisson(R, { count: 22, min: 1.0, area: [-9, 7, -10, 6], tries: 3000, ok: (x, z) => { const r = Math.hypot(x - CX, z - CZ); return r > 5.0 && r < 7.0 && distPath(x, z) > 1.0 && Math.hypot(x - DECK[0], z - DECK[1]) > 1.6; } });
    const im = new THREE.InstancedMesh(geo, mat, pts.length), d = new THREE.Object3D(), c = new THREE.Color(); pts.forEach(([x, z], i) => { const s = .8 + R() * .7; d.position.set(x, h(x, z) - .05, z); d.scale.set(s, s * (.8 + R() * .8), s); d.rotation.set((R() - .5) * .35, R() * 6, (R() - .5) * .35); d.updateMatrix(); im.setMatrixAt(i, d.matrix); c.setHSL(.12 + R() * .04, .08 + R() * .1, .62 + R() * .2, THREE.SRGBColorSpace); im.setColorAt(i, c); });
    im.castShadow = true; g.add(im); api.dead = im; }
  // pabrik belerang lama di teras rata dekat danau: atap seng panjang, cerobong, tumpukan belerang, rel lori kecil (hanya muncul di s10)
  { const f = new THREE.Group(), M3 = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, ...o }), wall = M3('#d8c8a4'), zinc = M3('#c3ccd2', { metalness: .35, roughness: .5 }), brick = M3('#9a5a44'), sulfur = M3('#f0cf3a', { emissive: '#5a4a08', emissiveIntensity: .25 }), wood = M3('#7a5a3a'), steel = M3('#55595f', { metalness: .5, roughness: .5 }), stone = M3('#8d8473', { roughness: .95 });
    const top = FACY + .02; api.facY = top;
    const add = (m, x, y, z) => { m.position.set(x, y, z); f.add(m); return m; };
    add(new THREE.Mesh(new THREE.CylinderGeometry(2.85, 2.95, .12, 40), M3('#b9ad92')), 0, -.02, 0);
    add(new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 3.4), wall), -.9, .55, 0);
    const sh = new THREE.Shape(); sh.moveTo(-1.0, 0); sh.lineTo(1.0, 0); sh.lineTo(0, .7); sh.closePath(); const rg = new THREE.ExtrudeGeometry(sh, { depth: 3.7, bevelEnabled: false }); rg.translate(0, 0, -1.85); add(new THREE.Mesh(rg, zinc), -.9, 1.1, 0);
    for (const dz of [-1.0, -.35, .3, .95]) add(new THREE.Mesh(new THREE.BoxGeometry(.04, .5, .36), M3('#4a4036')), -.14, .6, dz);
    add(new THREE.Mesh(new THREE.CylinderGeometry(.17, .27, 3.3, 12), brick), -.45, 1.65, -1.25);
    api.chim = add(new THREE.Object3D(), -.45, 3.35, -1.25);
    add(new THREE.Mesh(new THREE.BoxGeometry(.8, .6, 1.2), wall), -2.1, .3, .4);
    [[.95, -1.0, .55], [1.0, .1, .62], [.8, 1.05, .45]].forEach(([px, pz, r]) => add(new THREE.Mesh(new THREE.ConeGeometry(r, r * 1.1, 10), sulfur), px, r * .55, pz));
    for (const dx of [-.14, .14]) add(new THREE.Mesh(new THREE.BoxGeometry(.06, .05, 4.0), steel), 1.9 + dx, .07, 0);
    for (let k = -5; k <= 5; k++) add(new THREE.Mesh(new THREE.BoxGeometry(.7, .04, .1), wood), 1.9, .035, k * .38);
    add(new THREE.Mesh(new THREE.BoxGeometry(.6, .36, .85), M3('#6a4a30')), 1.9, .3, -.3); add(new THREE.Mesh(new THREE.ConeGeometry(.3, .24, 8), sulfur), 1.9, .6, -.3);
    f.position.set(FAC[0], top, FAC[1]); f.scale.setScalar(.92); f.rotation.y = -.8; f.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); g.add(f); api.factory = f; f.visible = false; }
  // semak cantigi di bibir kawah + batu pucat di tepi danau
  { const bm = [new THREE.MeshStandardMaterial({ color: '#6f9140', roughness: .9, flatShading: true }), new THREE.MeshStandardMaterial({ color: '#a8643f', roughness: .9, flatShading: true })], pts = poisson(R, { count: 46, min: .7, area: [-9, 7, -10, 6], ok: (x, z) => { const r = Math.hypot(x - CX, z - CZ); return r > 5.3 && r < 7 && Math.hypot(x - FAC[0], z - FAC[1]) > 3.8 && distPath(x, z) > .9 && Math.hypot(x - DECK[0], z - DECK[1]) > 1.5; } });
    pts.forEach(([x, z]) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.2 + R() * .18, 0), bm[R() > .72 ? 1 : 0]); m.scale.y = .7; m.position.set(x, h(x, z) + .1, z); m.castShadow = true; g.add(m); });
    const rm = new THREE.MeshStandardMaterial({ color: '#ddd7c6', roughness: .9, flatShading: true });
    for (let i = 0; i < 26; i++) { const a = R() * 6.28, rr = 4.0 + R() * .8, x = CX + Math.cos(a) * rr, z = CZ + Math.sin(a) * rr, m = new THREE.Mesh(new THREE.DodecahedronGeometry(.1 + R() * .2, 0), rm); m.position.set(x, Math.max(h(x, z), LAKE_Y) + .04, z); m.scale.y = .65; m.castShadow = true; g.add(m); } }
  // pagar kayu di sepanjang jalan + dek pandang + pengunjung kecil
  { const wood = new THREE.MeshStandardMaterial({ color: '#9b7048', roughness: .85 }), P = []; for (let i = 0; i < PATH.length - 1; i++) { const [ax, az] = PATH[i], [bx, bz] = PATH[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / .7); for (let k = 0; k < n; k++) P.push([lerp(ax, bx, k / n), lerp(az, bz, k / n)]); }
    const off = (i, side) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [P[i][0] + side * dz / l * .75, P[i][1] - side * dx / l * .75]; };
    for (const side of [1, -1]) { let prev = null; for (let i = 0; i < P.length; i++) { const [x, z] = off(i, side), y = h(x, z); const post = new THREE.Mesh(new THREE.BoxGeometry(.09, .55, .09), wood); post.position.set(x, y + .26, z); post.castShadow = true; g.add(post);
        if (prev) { const [px, py, pz] = prev, mid = new THREE.Vector3((x + px) / 2, y + .42 + (py - y) / 2 + (py - y) * 0, (z + pz) / 2), len = Math.hypot(x - px, y - py, z - pz); const rail = new THREE.Mesh(new THREE.BoxGeometry(.06, .06, len), wood); rail.position.set(mid.x, (y + py) / 2 + .42, mid.z); rail.lookAt(x, y + .42, z); rail.castShadow = true; g.add(rail); }
        prev = [x, y, z]; } }
    const dk = new THREE.Mesh(new RoundedBoxGeometry(2.2, .14, 1.5, 2, .04), new THREE.MeshStandardMaterial({ color: '#b98a55', roughness: .8 })); dk.position.set(DECK[0], h(DECK[0], DECK[1]) + .1, DECK[1]); dk.rotation.y = .1; dk.castShadow = dk.receiveShadow = true; g.add(dk);
    [['#ff7a3d', -1.5, 3.3], ['#4aa3df', -1.0, 3.7], ['#f2c14e', -.6, 3.4], ['#e85a6b', -1.2, 3.1]].forEach(([c, x, z]) => { const p = new THREE.Group(), mm = new THREE.MeshStandardMaterial({ color: c, roughness: .8 });
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(.09, .22, 4, 8), mm); body.position.y = .24; const head = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), new THREE.MeshStandardMaterial({ color: '#f1c9a0', roughness: .8 })); head.position.y = .5; p.add(body, head); p.position.set(x, h(DECK[0], DECK[1]) + .18, z); p.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.add(p); }); }
  // kabut tipis
  api.mist = new THREE.Group(); { const tex = radial([[0, 'rgba(255,255,255,.55)'], [.5, 'rgba(255,255,255,.22)'], [1, 'rgba(255,255,255,0)']]);
    [[-4, 5.4, 6], [3, 6.4, -4], [6, 3.0, 4], [-6, 2.4, -7], [1, 7.4, 0], [8, 3.4, -8], [-8, 3.2, 5]].forEach(([x, y, z], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(7 + (i % 3) * 2, 7 + (i % 3) * 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: .8, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.userData = { x, y, z, ph: i * 1.3 }; api.mist.add(m); }); g.add(api.mist); }
  api.tickMist = t => api.mist.children.forEach(m => { const u = m.userData; m.position.x = u.x + Math.sin(t * .25 + u.ph) * 1.2; m.position.z = u.z + Math.cos(t * .2 + u.ph) * .9; m.material.opacity = .15 + .05 * Math.sin(t * .5 + u.ph); });
  return api;
}
// penampang cutaway pada bidang z = zc (awal CZ). update(zc) menggambar ulang kanvas + bentuk, dipakai sapuan potong dan tutup.
export function buildSection(z0 = CZ) {
  const XL = -HALF - .35, XR = HALF + .35, YB = -DEPTH, YT = 9.2, SC = 100, Wp = Math.round((XR - XL) * SC), Hp = Math.round((YT - YB) * SC);
  const X = x => (x - XL) * SC, Y = y => (YT - y) * SC, c = document.createElement('canvas'); c.width = Wp; c.height = Hp; const x = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ map: tex })), water = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }));
  const api = { mesh, water, z: null, floor: h(CX, CZ), wl: CX, wr: CX, X, Y };
  api.update = (zc) => {
    if (api.z === zc) return; api.z = zc;
    const zs = cl(zc, -HALF, HALF), R = mulberry(9), dz = zc - CZ, hz = u => (u < -HALF || u > HALF) ? 0 : h(u, zs), top = [];
    for (let u = XL; u <= XR + .001; u += .05) top.push([u, hz(u)]);
    const floor = h(CX, zs); let wl = CX, wr = CX;
    if (floor < LAKE_Y) { while (h(wl - .05, zs) < LAKE_Y && wl > -HALF) wl -= .05; while (h(wr + .05, zs) < LAKE_Y && wr < HALF) wr += .05; }
    api.floor = floor; api.wl = wl; api.wr = wr; x.clearRect(0, 0, Wp, Hp);
    x.save(); x.beginPath(); x.moveTo(X(XL), Y(YB)); top.forEach(([u, y]) => x.lineTo(X(u), Y(y))); x.lineTo(X(XR), Y(YB)); x.closePath(); x.clip();
    const layers = [[0, '#86694a'], [.35, '#a8a198'], [1.25, '#8a868d'], [2.6, '#69646f'], [4.2, '#575360']];
    layers.forEach(([d, col]) => { x.beginPath(); x.moveTo(X(XL), Y(YB)); top.forEach(([u, y]) => x.lineTo(X(u), Y(y - d))); x.lineTo(X(XR), Y(YB)); x.closePath(); x.fillStyle = col; x.fill(); });
    STRATA.slice().reverse().forEach((col, i) => { x.fillStyle = col; x.fillRect(X(XL), Y(-i * DEPTH / 4), X(XR) - X(XL), DEPTH / 4 * SC + 1); });
    x.globalAlpha = .22; for (let i = 0; i < 2600; i++) { const px = XL + R() * (XR - XL), py = YB + R() * (YT - YB); x.fillStyle = R() > .5 ? '#000' : '#fff'; x.fillRect(X(px), Y(py), 2 + R() * 3, 2 + R() * 2); } x.globalAlpha = 1;
    x.lineWidth = 3; x.strokeStyle = 'rgba(20,20,30,.32)'; for (const [d] of layers.slice(1)) { x.beginPath(); top.forEach(([u, y], k) => k ? x.lineTo(X(u), Y(y - d)) : x.moveTo(X(u), Y(y - d))); x.stroke(); }
    for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(X(XL), Y(-i * DEPTH / 4)); x.lineTo(X(XR), Y(-i * DEPTH / 4)); x.stroke(); }
    // dapur magma (elipsoid) dan saluran gas (pipa tipis) hanya tampak dekat bidang CZ
    const mx = CX, my = -2.0, kz = Math.sqrt(Math.max(0, 1 - (dz / 2.4) * (dz / 2.4)));
    if (kz > .02) { const g = x.createRadialGradient(X(mx), Y(my), 10, X(mx), Y(my), 3.2 * SC * kz); g.addColorStop(0, '#fff4b0'); g.addColorStop(.35, '#ffb02e'); g.addColorStop(.7, '#f0592b'); g.addColorStop(1, 'rgba(200,50,40,0)'); x.save(); x.translate(X(mx), Y(my)); x.scale(1, .42); x.translate(-X(mx), -Y(my)); x.fillStyle = g; x.beginPath(); x.arc(X(mx), Y(my), 3.2 * SC * kz, 0, 7); x.fill(); x.restore(); }
    const kp = Math.sqrt(Math.max(0, 1 - (dz / .34) * (dz / .34)));
    if (kp > .05) {
      const chan = []; for (let y = my + .2; y <= FLOOR_Y + .05; y += .08) chan.push([CX + Math.sin(y * 2.3) * .16, y]); x.lineCap = 'round'; x.lineJoin = 'round';
      for (const [w, col] of [[.62, '#2a2230'], [.46, '#ffb236'], [.26, '#fff0a8']]) { x.beginPath(); chan.forEach(([u, y], k) => k ? x.lineTo(X(u), Y(y)) : x.moveTo(X(u), Y(y))); x.lineWidth = w * SC * kp; x.strokeStyle = col; x.stroke(); }
      x.lineWidth = 5 * kp; x.strokeStyle = '#ffb236'; [[-.5, .2, -1.4, 1.2], [.4, 1.2, 1.3, 2.0], [.1, 2.4, -.7, 3.0]].forEach(([a, b, c2, d2]) => { x.beginPath(); x.moveTo(X(CX), Y(b + .6)); x.quadraticCurveTo(X(CX + a), Y(b + .2), X(CX + c2), Y(d2 + .1)); x.stroke(); });
    }
    x.restore();
    if (wr > wl) {
      const wg = x.createLinearGradient(0, Y(LAKE_Y), 0, Y(floor)); wg.addColorStop(0, '#eaf7ea'); wg.addColorStop(.5, '#c2ecd2'); wg.addColorStop(1, '#94d9b9');
      x.beginPath(); x.moveTo(X(wl), Y(LAKE_Y)); x.lineTo(X(wr), Y(LAKE_Y)); for (let u = wr; u >= wl; u -= .05) x.lineTo(X(u), Y(h(u, zs))); x.closePath(); x.fillStyle = wg; x.fill();
      x.fillStyle = '#f1d44c'; for (let i = 0; i < 40; i++) { const px = wl + R() * (wr - wl), py = LAKE_Y - R() * .7; if (h(px, zs) < py - .05) { x.globalAlpha = .85; x.beginPath(); x.arc(X(px), Y(py), 3 + R() * 4, 0, 7); x.fill(); } } x.globalAlpha = 1;
      x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 4; x.beginPath(); x.moveTo(X(wl), Y(LAKE_Y)); x.lineTo(X(wr), Y(LAKE_Y)); x.stroke();
    }
    x.lineWidth = 5; x.strokeStyle = '#1d2430'; x.lineJoin = 'round'; x.beginPath(); top.forEach(([u, y], k) => { if (wr > wl && u > wl && u < wr) { if (k) x.moveTo(X(u), Y(y)); return; } k ? x.lineTo(X(u), Y(y)) : x.moveTo(X(u), Y(y)); }); x.stroke();
    tex.needsUpdate = true;
    const shape = new THREE.Shape(); shape.moveTo(XL, YB); top.forEach(([u, y]) => shape.lineTo(u, (wr > wl && u > wl && u < wr) ? LAKE_Y : y)); shape.lineTo(XR, YB); shape.closePath();
    const geo = new THREE.ShapeGeometry(shape), p = geo.attributes.position, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) - XL) / (XR - XL); uv[i * 2 + 1] = (p.getY(i) - YB) / (YT - YB); }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); mesh.geometry.dispose(); mesh.geometry = geo; mesh.position.set(0, 0, zc + .005);
    water.geometry.dispose();
    if (wr > wl) { const ws = new THREE.Shape(); ws.moveTo(wl, LAKE_Y); ws.lineTo(wr, LAKE_Y); for (let u = wr; u >= wl; u -= .05) ws.lineTo(u, h(u, zs)); ws.closePath(); water.geometry = new THREE.ShapeGeometry(ws); } else water.geometry = new THREE.BufferGeometry();
    water.position.set(0, 0, zc + .012);
  };
  api.update(z0); return api;
}

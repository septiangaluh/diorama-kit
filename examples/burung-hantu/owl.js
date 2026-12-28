// Burung hantu prosedural: cangkang berbulu (badan, sayap, kepala) yang bisa dipotong bidang x, plus rangka leher 14 ruas, tengkorak, mata tabung, arteri + penampung darah.
// Koordinat lokal: y ke atas, +z arah wajah. Bidang potong menyimpan x <= c. Ruas, arteri, dan tengkorak dihitung ulang tiap frame dari sudut kepala.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry, cl, lerp } from './engine/rng.js';
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, metalness: 0, ...o });
const table = pts => { const c = new THREE.SplineCurve(pts.map(p => new THREE.Vector2(p[0], p[1]))).getPoints(160); return y => { if (y <= c[0].x) return c[0].y; for (let i = 1; i < c.length; i++) if (y <= c[i].x) return Math.max(.01, lerp(c[i - 1].y, c[i].y, (y - c[i - 1].x) / (c[i].x - c[i - 1].x || 1))); return c[c.length - 1].y; }; };
export const BODY = { y0: -.2, y1: 3.85, kz: .92, r: table([[-.2, .25], [.1, .72], [.6, 1.07], [1.3, 1.31], [2.0, 1.33], [2.7, 1.2], [3.2, 1.02], [3.6, .84], [3.85, .7]]) };
export const HEAD = { y0: 3.3, y1: 5.42, kz: .87, r: table([[3.3, .55], [3.5, 1.0], [3.8, 1.31], [4.2, 1.43], [4.6, 1.35], [4.95, 1.1], [5.2, .8], [5.36, .46], [5.42, .05]]) };
export const AXZ = -.1, EYE = [.48, 4.28, .98], N = 14;

function shell(S, mat) {   // kulit dasar di bawah bulu
  const pts = []; for (let i = 0; i <= 40; i++) { const y = lerp(S.y0, S.y1, i / 40); pts.push(new THREE.Vector2(S.r(y), y)); }
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), mat); m.scale.z = S.kz; m.castShadow = m.receiveShadow = true; return m;
}
function featherGeo(len = 1, wid = .62) {   // bulu: pangkal di titik asal, ujung ke -y, sedikit melengkung, ujung lebih gelap
  const g = new THREE.PlaneGeometry(1, 1, 4, 5), p = g.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = .5 - p.getY(i), w = wid * .5 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, v - .45) / .56, 2))) * (.72 + .28 * Math.min(1, v * 3)); p.setXYZ(i, u * w, -v * len, .07 * (1 - u * u) + .05 * Math.sin(v * 3)); const k = v > .85 ? .62 : 1 - .16 * Math.abs(u) - (Math.abs(u) < .1 ? .14 : 0); col.push(k, k * .98, k * .95); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
const FG = featherGeo();
function coat(S, mat, { rows, size, seed, color, skip = () => false, lift = .2 }) {   // barisan bulu menutup permukaan S
  const R = mulberry(seed), list = [], up = new THREE.Vector3(), n = new THREE.Vector3(), d = new THREE.Vector3(), xx = new THREE.Vector3(), mt = new THREE.Matrix4();
  const ar = [0]; for (let k = 1; k <= 200; k++) { const a = lerp(S.y0 + .1, S.y1 - .005, (k - 1) / 200), b = lerp(S.y0 + .1, S.y1 - .005, k / 200); ar.push(ar[k - 1] + Math.hypot(b - a, S.r(b) - S.r(a))); }   // baris berjarak sama sepanjang lengkung
  for (let i = 0; i < rows; i++) { const y = (() => { const L = ar[200] * i / (rows - 1); let k = 0; while (k < 200 && ar[k] < L) k++; return lerp(S.y0 + .1, S.y1 - .005, k / 200); })(), r = S.r(y), cnt = Math.max(6, Math.round(2 * Math.PI * r / (size * .46)));
    for (let j = 0; j < cnt; j++) { const a = (j + (i % 2) * .5 + (R() - .5) * .35) / cnt * Math.PI * 2, sx = Math.sin(a), cz = Math.cos(a); if (skip(a, y)) continue;
      const e = .05, dr = (S.r(y + e) - S.r(y - e)) / (2 * e), l = Math.hypot(1, dr); n.set(sx / l, -dr / l, cz / l / S.kz).normalize(); d.set(-dr * sx / l, -1 / l, -dr * cz * S.kz / l).normalize().addScaledVector(n, lift + (R() - .5) * .1).normalize();
      up.copy(d).negate(); xx.crossVectors(up, n).normalize(); const nn = new THREE.Vector3().crossVectors(xx, up), s = size * (.85 + R() * .35);
      mt.makeBasis(xx.clone().multiplyScalar(s), up.clone().multiplyScalar(s * 1.15), nn.multiplyScalar(s)); mt.setPosition(sx * r * .985 - d.x * size * .3, y - d.y * size * .3, cz * r * S.kz * .985 - d.z * size * .3); list.push([mt.clone(), color(a, y, R)]); } }
  const im = new THREE.InstancedMesh(FG, mat, list.length); list.forEach(([m, c], i) => { im.setMatrixAt(i, m); im.setColorAt(i, c); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; return im;
}
const C = c => new THREE.Color(c), mix = (a, b, k) => C(a).lerp(C(b), cl(k));
const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

function capStrip(S, mat, rimMat) {   // tutup penampang di x=c: isi daging + tepi kulit, dihitung ulang saat bidang bergeser
  const K = 60, mk = m => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((K + 1) * 6), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((K + 1) * 4), 2)); const id = []; for (let i = 0; i < K; i++) { const a = i * 2; id.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const nn = new Float32Array((K + 1) * 6); for (let i = 0; i < nn.length; i += 3) nn[i] = 1; g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); g.setIndex(id); const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.receiveShadow = true; return q; };
  const inner = mk(mat), rim = mk(rimMat), grp = new THREE.Group(); grp.add(rim, inner);
  grp.userData.update = c => { [[rim, 0, 0], [inner, .075, .004]].forEach(([q, ins, dx]) => { const p = q.geometry.attributes.position, uv = q.geometry.attributes.uv; for (let i = 0; i <= K; i++) { const y = lerp(S.y0 + ins, S.y1 - ins, i / K), r = S.r(y), z = Math.max(0, Math.sqrt(Math.max(0, r * r - c * c)) * S.kz - ins); p.setXYZ(i * 2, c + dx, y, z); p.setXYZ(i * 2 + 1, c + dx, y, -z); uv.setXY(i * 2, (z + 1.5) / 3, (y - S.y0) / (S.y1 - S.y0)); uv.setXY(i * 2 + 1, (-z + 1.5) / 3, (y - S.y0) / (S.y1 - S.y0)); } p.needsUpdate = uv.needsUpdate = true; q.geometry.computeBoundingSphere(); }); };
  return grp;
}

export function buildOwl() {
  const g = new THREE.Group(), bodyG = new THREE.Group(), headG = new THREE.Group(), headIn = new THREE.Group(); g.add(bodyG, headG);
  headG.position.z = AXZ; headIn.position.z = -AXZ; headG.add(headIn);
  const pBody = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 50), pHead = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 50), BP = { clippingPlanes: [pBody], clipShadows: true }, HP = { clippingPlanes: [pHead], clipShadows: true };
  // ── badan
  const fm = { vertexColors: true, side: THREE.DoubleSide, roughness: .88 };
  bodyG.add(shell(BODY, M('#7d5433', BP)));
  bodyG.add(coat(BODY, M('#ffffff', { ...fm, ...BP }), { rows: 20, size: .46, seed: 11, color: (a, y, R) => { const f = Math.cos(a), streak = R() < .24 ? .5 : 0; return mix(mix('#f0d9b2', '#dcae74', cl((y - 1) / 3)), mix('#8c5a33', '#a9713f', R()), cl(.55 - f * 1.1) + streak).multiplyScalar(.9 + R() * .2); } }));
  // ekor
  for (let i = -3; i <= 3; i++) { const t = new THREE.Mesh(FG, M(i % 2 ? '#7d4f2c' : '#9a673a', { ...fm, ...BP })); t.scale.set(.75, 1.7, .8); t.position.set(i * .13, .45, -.85); t.rotation.set(.35, 0, i * .07); t.castShadow = true; bodyG.add(t); }
  // sayap berporos di bahu
  const wings = [1, -1].map(s => { const w = new THREE.Group(), R = mulberry(40 + s), base = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), M('#76492a', BP)); base.scale.set(.2, 1.3, .74); base.position.set(s * .12, -1.12, -.12); base.castShadow = true; w.add(base);
    const im = new THREE.InstancedMesh(FG, M('#ffffff', { ...fm, ...BP }), 117), o = new THREE.Object3D(); let k = 0;
    for (let r = 0; r < 9; r++) for (let c = 0; c < 13; c++) { const u = (c + (r % 2) * .5) / 12.5 * 2 - 1, y = -2.05 + r * .28, hw = .76 * Math.sqrt(Math.max(.02, 1 - Math.pow((y + 1.05) / 1.32, 2))), len = r < 2 ? 1.05 : .62; o.position.set(s * (.02 + .3 * Math.sqrt(Math.max(0, 1 - u * u)) * Math.sqrt(Math.max(.05, 1 - Math.pow((y + 1.0) / 1.4, 2))) - .03), y + .42, -.12 + u * hw); o.rotation.set(-.1 * u, s * (Math.PI / 2 - u * .75), s * .06); o.scale.set(r < 2 ? .5 : .46, len, .6); o.updateMatrix(); im.setMatrixAt(k, o.matrix); im.setColorAt(k++, mix('#5f3b21', '#b98249', R() * .7 + (r % 2) * .3)); }
    im.castShadow = im.receiveShadow = true; im.frustumCulled = false; w.add(im); w.position.set(s * 1.08, 2.98, -.05); w.rotation.z = s * .07; bodyG.add(w); w.userData.s = s; return w; });
  // kaki mencengkeram dahan
  for (const s of [1, -1]) { const leg = new THREE.Mesh(new THREE.SphereGeometry(.27, 16, 12), M('#ecd2a6', BP)); leg.scale.set(1, 1.1, 1.05); leg.position.set(s * .45, .1, .35); bodyG.add(leg); for (let k = -1; k <= 1; k++) { const toe = new THREE.Mesh(new THREE.CapsuleGeometry(.075, .24, 4, 10), M('#e2b04e', BP)); toe.position.set(s * .45 + k * .15, -.07, .6); toe.rotation.x = 1.15; const cl0 = new THREE.Mesh(new THREE.ConeGeometry(.055, .2, 10), M('#2b2430', BP)); cl0.position.set(s * .45 + k * .15, -.2, .75); cl0.rotation.x = 2.7; bodyG.add(toe, cl0); } }
  // ── kepala berbulu
  headIn.add(shell(HEAD, M('#8a5c36', HP)));
  const face = (a, y) => { const aa = Math.abs(((a + Math.PI * 3) % (Math.PI * 2)) - Math.PI); return aa < .82 && y > 3.42 && y < 4.72; };
  headIn.add(coat(HEAD, M('#ffffff', { ...fm, ...HP }), { rows: 17, size: .36, seed: 23, lift: .16, skip: face, color: (a, y, R) => mix(mix('#a56b3b', '#7a4b29', R()), '#e6bd85', R() < .22 ? .7 : cl(Math.cos(a) * .35)).multiplyScalar(.92 + R() * .2) }));
  const discT = tex(256, 256, (x, w) => { const gr = x.createRadialGradient(128, 128, 30, 128, 128, 128); gr.addColorStop(0, '#a8693a'); gr.addColorStop(.4, '#efcf9d'); gr.addColorStop(.82, '#f8e6c4'); gr.addColorStop(.9, '#6b3f22'); gr.addColorStop(1, '#4e2c18'); x.fillStyle = gr; x.fillRect(0, 0, w, w); const R = mulberry(3); for (let i = 0; i < 210; i++) { const a = i / 210 * 6.283, r0 = 46 + R() * 16, r1 = 84 + R() * 30; x.strokeStyle = R() > .45 ? 'rgba(150,92,48,.42)' : 'rgba(255,248,230,.55)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); x.lineTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1); x.stroke(); } });
  const irisT = tex(256, 256, (x, w) => { const gr = x.createRadialGradient(128, 128, 40, 128, 128, 128); gr.addColorStop(0, '#ffdc4a'); gr.addColorStop(.6, '#ff9d1e'); gr.addColorStop(1, '#c4540c'); x.fillStyle = gr; x.fillRect(0, 0, w, w); const R = mulberry(9); for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283; x.strokeStyle = 'rgba(140,50,0,' + (.12 + R() * .22) + ')'; x.lineWidth = 2; x.beginPath(); x.moveTo(128 + Math.cos(a) * 60, 128 + Math.sin(a) * 60); x.lineTo(128 + Math.cos(a) * 122, 128 + Math.sin(a) * 122); x.stroke(); } x.fillStyle = '#0c0a10'; x.beginPath(); x.arc(128, 128, 66, 0, 7); x.fill(); });
  const irisM = p => M('#ffffff', { map: irisT, emissiveMap: irisT, emissive: '#ffffff', emissiveIntensity: .28, roughness: .18, ...p });
  const eyeFront = (r, p) => { const e = new THREE.Group(), cg = new THREE.CircleGeometry(r, 40), q = cg.attributes.position; for (let i = 0; i < q.count; i++) { const d = Math.hypot(q.getX(i), q.getY(i)) / r; q.setZ(i, r * .34 * (1 - d * d)); } cg.computeVertexNormals(); const irm = irisM(p); e.add(new THREE.Mesh(cg, irm)); const rg = new THREE.Mesh(new THREE.TorusGeometry(r, r * .13, 12, 40), M('#21161a', { roughness: .4, ...p })); e.add(rg); const hl = new THREE.Mesh(new THREE.SphereGeometry(r * .15, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffffff', ...p })); hl.position.set(r * .3, r * .34, r * .31); e.add(hl); e.userData.iris = irm; return e; };
  const outEyes = [1, -1].map(s => { const f = new THREE.Group(), dg = new THREE.CircleGeometry(.72, 48), q = dg.attributes.position; for (let i = 0; i < q.count; i++) { const d = Math.hypot(q.getX(i), q.getY(i)) / .72; q.setZ(i, .16 * d * d * (1.6 - d)); } dg.computeVertexNormals(); const disc = new THREE.Mesh(dg, M('#ffffff', { map: discT, roughness: .9, side: THREE.DoubleSide, ...HP })); disc.scale.set(.94, 1.08, 1); disc.receiveShadow = true; f.add(disc);
    const e = eyeFront(.36, HP); e.position.z = .09; f.add(e); const lid = new THREE.Mesh(new THREE.SphereGeometry(.4, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), M('#c08a52', { side: THREE.DoubleSide, ...HP })); lid.scale.z = .62; lid.position.z = .07; f.add(lid); f.userData = { e, lid }; f.position.set(s * .53, 4.2, 1.06); f.rotation.set(-.05, s * .24, s * -.1); headIn.add(f); return f; });
  const beakG = new THREE.ConeGeometry(.15, .5, 16, 6), bp = beakG.attributes.position; for (let i = 0; i < bp.count; i++) { const v = (bp.getY(i) + .25) / .5; bp.setZ(i, bp.getZ(i) * 1.15 - .22 * v * v); } beakG.computeVertexNormals();
  const beak = new THREE.Mesh(beakG, M('#e8b23c', { roughness: .4, ...HP })); beak.rotation.x = Math.PI - .25; beak.position.set(0, 3.93, 1.3); headIn.add(beak);
  for (const s of [1, -1]) { for (let k = 0; k < 4; k++) { const t = new THREE.Mesh(FG, M(k % 2 ? '#6d4224' : '#a36c3c', { ...fm, ...HP })); t.scale.set(.4, .82 - k * .1, .6); t.position.set(s * (.72 + k * .06), 4.8, .42 - k * .1); t.rotation.set(-.15 + Math.PI, 0, s * (.42 + k * .1)); headIn.add(t); }
    const br = new THREE.Mesh(new THREE.CapsuleGeometry(.075, .62, 6, 12), M('#f7e4c0', HP)); br.position.set(s * .42, 4.83, 1.0); br.rotation.set(.1, 0, s * -1.12); headIn.add(br); }
  // ── tutup penampang
  const flesh = tex(512, 700, (x, w, h) => { const gr = x.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#d9806f'); gr.addColorStop(.5, '#e99c88'); gr.addColorStop(1, '#c86a5c'); x.fillStyle = gr; x.fillRect(0, 0, w, h); const R = mulberry(6); for (let i = 0; i < 120; i++) { const yy = R() * h, xx = R() * w; x.strokeStyle = R() > .5 ? 'rgba(255,214,196,.3)' : 'rgba(140,46,42,.2)'; x.lineWidth = 2 + R() * 3; x.beginPath(); x.moveTo(xx, yy); x.quadraticCurveTo(xx + 30, yy + 40, xx + 14, yy + 95); x.stroke(); } });
  const capB = capStrip(BODY, M('#ffffff', { map: flesh, emissiveMap: flesh, emissive: '#ffffff', emissiveIntensity: .14, side: THREE.DoubleSide }), M('#f3dcb8', { side: THREE.DoubleSide })), capH = capStrip(HEAD, M('#ffffff', { map: flesh, emissiveMap: flesh, emissive: '#ffffff', emissiveIntensity: .14, side: THREE.DoubleSide }), M('#f3dcb8', { side: THREE.DoubleSide })); g.add(capB, capH);
  // ── rangka
  const sk = new THREE.Group(); g.add(sk);
  const path = new THREE.CatmullRomCurve3([[0, 1.35, -.5], [0, 1.72, -.2], [0, 2.12, .17], [0, 2.55, .2], [0, 2.92, -.02], [0, 3.22, -.16], [0, 3.55, -.1]].map(p => new THREE.Vector3(...p))), P0 = [], T0 = []; for (let i = 0; i < N; i++) { P0.push(path.getPointAt(i / (N - 1))); T0.push(path.getTangentAt(i / (N - 1))); }
  const vg = (() => { const cy = (r0, r1, h, x, y, z, rx = 0, rz = 0) => { const q = new THREE.CylinderGeometry(r0, r1, h, 14); q.rotateX(rx); q.rotateZ(rz); q.translate(x, y, z); return q; }, sp = (r, x, y, z, a = 1, b = 1, c = 1) => { const q = new THREE.SphereGeometry(r, 12, 10); q.scale(a, b, c); q.translate(x, y, z); return q; };
    return mergeGeometries([cy(.105, .125, .13, 0, 0, 0), sp(.1, 0, .06, 0, 1.05, .5, 1.05), cy(.05, .035, .15, 0, .01, -.16, 1.35), sp(.045, 0, .03, -.24), cy(.045, .045, .13, .13, 0, -.02, 0, 1.4), cy(.045, .045, .13, -.13, 0, -.02, 0, 1.4), sp(.06, .2, .01, -.02, 1, 1.1, 1.1), sp(.06, -.2, .01, -.02, 1, 1.1, 1.1)]); })();
  const vert = P0.map((p, i) => { const m = new THREE.Mesh(vg, M('#f4e8cf', { roughness: .5, emissive: '#ff7a3d', emissiveIntensity: 0 })); m.castShadow = m.receiveShadow = true; m.scale.setScalar(lerp(1.2, .98, i / 13)); sk.add(m); return m; });
  // tengkorak (ikut kepala): tempurung berjendela di sisi +x, otak, mata tabung, cincin tulang, paruh, rahang
  const skull = new THREE.Group(), sIn = new THREE.Group(); skull.position.z = AXZ; sIn.position.z = -AXZ; skull.add(sIn); sk.add(skull);
  const bone = () => M('#f1e4c8', { roughness: .5, side: THREE.DoubleSide }), add = (geo, m, x, y, z, f) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; if (f) f(q); sIn.add(q); return q; };
  add(new THREE.SphereGeometry(.7, 44, 30, 4.35, Math.PI * 2 - 1.7), bone(), 0, 4.3, -.36, q => q.scale.set(1.02, .94, 1));
  const brainM = M('#f29bb0', { roughness: .55, emissive: '#ff3d5e', emissiveIntensity: .05 }), brG = new THREE.SphereGeometry(.56, 48, 36), bq = brG.attributes.position; for (let i = 0; i < bq.count; i++) { const x = bq.getX(i), y = bq.getY(i), z = bq.getZ(i), f = 1 + .045 * Math.sin(x * 17 + 3 * Math.sin(y * 9)) * Math.cos(z * 15 + y * 6); bq.setXYZ(i, x * f, y * f, z * f); } brG.computeVertexNormals(); const brain = add(brG, brainM, 0, 4.32, -.38, q => q.scale.set(1.02, .88, 1.02));
  add(new THREE.ConeGeometry(.2, .62, 18), M('#e8b23c', { roughness: .4 }), 0, 3.98, .82, q => { q.rotation.x = 2.15; });
  for (const s of [1, -1]) add(new THREE.CapsuleGeometry(.045, .72, 6, 12), bone(), s * .26, 3.78, .38, q => { q.rotation.x = 1.42; q.rotation.y = s * -.25; });
  const eyes = [1, -1].map(s => { const e = new THREE.Group(); const prof = [[.02, -.52], [.3, -.48], [.42, -.34], [.44, -.2], [.36, 0], [.3, .16], [.32, .3]].map(p => new THREE.Vector2(p[0], p[1])); const tube = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(40), 40), M('#f7f3ee', { roughness: .3, side: THREE.DoubleSide })); tube.rotation.x = Math.PI / 2; e.add(tube);
    const ring = new THREE.Group(), rm = M('#ffd58a', { roughness: .45, emissive: '#ff7a3d', emissiveIntensity: 0 }); for (let k = 0; k < 15; k++) { const a = k / 15 * Math.PI * 2, pl = new THREE.Mesh(new THREE.BoxGeometry(.155, .055, .3), rm); pl.position.set(Math.cos(a) * .37, Math.sin(a) * .37, .06); pl.rotation.set(0, 0, a + Math.PI / 2); pl.castShadow = true; ring.add(pl); } e.add(ring);
    const f = eyeFront(.31, {}); f.position.z = .3; e.add(f); e.traverse(o => { if (o.isMesh) o.castShadow = true; }); e.position.set(s * .5, 4.28, .62); e.rotation.y = s * .22; e.userData = { ring, rm, tube, front: f }; sIn.add(e); return e; });
  // arteri kiri/kanan, dinding tembus + butir darah berjalan; menggembung di pangkal tengkorak
  const SEG = 90, RAD = 10, artM = new THREE.MeshPhysicalMaterial({ color: '#e5263f', roughness: .25, transparent: true, opacity: .5, clearcoat: .6, depthWrite: false, emissive: '#c4102c', emissiveIntensity: .35 });
  const arts = [1, -1].map(s => { const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SEG + 1) * (RAD + 1) * 3), 3)); const id = []; for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++) { const a = i * (RAD + 1) + j, b = a + RAD + 1; id.push(a, a + 1, b, b, a + 1, b + 1); } gg.setIndex(id); const m = new THREE.Mesh(gg, artM); m.frustumCulled = false; m.renderOrder = 4; sk.add(m); return { s, m }; });
  const NC = 46, cellM = new THREE.MeshStandardMaterial({ color: '#ff5a4a', emissive: '#ff2a2a', emissiveIntensity: .9, roughness: .4 }), cells = arts.map((_, k) => { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), cellM, NC); im.frustumCulled = false; sk.add(im); return im; });
  const RU = .84, resR = (u, res) => .05 + (.05 + .12 * res) * Math.exp(-Math.pow((u - RU) / .055, 2));
  const wA = i => Math.pow(cl(i / (N - 1)), 1.25), rotY = (p, a) => { const c = Math.cos(a), s = Math.sin(a), z = p.z - AXZ; return new THREE.Vector3(p.x * c + z * s, p.y, -p.x * s + z * c + AXZ); };
  const qy = new THREE.Quaternion(), qx = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), mm = new THREE.Matrix4(), qI = new THREE.Quaternion();
  const api = { group: g, wings, vert, eyes, brain, skull, HEADP: pHead, res: null };
  // st: { yaw (rad), bend, cBody, cHead (bidang, lokal), ox (posisi x dunia), res 0..1, hl(i) 0..1, blink, flow (fase), ring 0..1, wing 0..1, brainGlow, t }
  api.update = o => {
    pBody.constant = o.cBody + o.ox; pHead.constant = o.cHead + o.ox; headG.rotation.y = o.yaw; const bOn = o.cBody < 1.32, hOn = o.cHead < 1.42 && o.cHead > -1.42; capB.visible = bOn; capH.visible = hOn; if (bOn) capB.userData.update(o.cBody); if (hOn) capH.userData.update(o.cHead); headG.visible = o.cHead > -1.6; sk.visible = o.cBody < 1.3 || o.cHead < 1.3;
    outEyes.forEach((f, k) => { f.userData.lid.rotation.x = lerp(-1.15, 1.45, o.blink || 0); f.userData.lid.visible = (o.blink || 0) > .03; f.userData.e.userData.iris.emissiveIntensity = .28 + .7 * (o.glow || 0); f.userData.e.visible = k === 0 ? o.cHead > .12 : true; });
    wings.forEach(w => { const s = w.userData.s; w.rotation.z = s * (.07 + .95 * (o.wing || 0)); w.rotation.x = -.25 * (o.wing || 0); });
    const pts = P0.map((p, i) => { const q = p.clone(), b = Math.sin(Math.PI * i / (N - 1)); q.x += (o.bend || 0) * .3 * b; q.z += (o.bend || 0) * .1 * Math.sin(2 * Math.PI * i / (N - 1)); return rotY(q, o.yaw * wA(i)); });
    vert.forEach((m, i) => { m.position.copy(pts[i]); qy.setFromAxisAngle(UP, o.yaw * wA(i)); qx.setFromUnitVectors(UP, T0[i]); m.quaternion.copy(qy).multiply(qx); const h = o.hl ? o.hl(i) : 0; m.material.emissiveIntensity = h * .75; m.scale.setScalar(lerp(1.2, .98, i / 13) * (1 + .16 * h)); });
    skull.rotation.y = o.yaw; eyes.forEach(e => { e.userData.rm.emissiveIntensity = .55 * (o.ring || 0); }); brainM.emissiveIntensity = .05 + .55 * (o.brainGlow || 0);
    arts.forEach(({ s, m }, ai) => { const cp = P0.map((p, i) => { const a = o.yaw * wA(i); const c = pts[i].clone(), off = new THREE.Vector3(s * .2, 0, .07).applyAxisAngle(UP, a); return c.add(off); }); for (const q of [[s * .33, 3.66, .1], [s * .32, 3.86, .02], [s * .24, 4.06, -.1]]) cp.push(rotY(new THREE.Vector3(...q), o.yaw)); const cv = new THREE.CatmullRomCurve3(cp, false, 'centripetal'), pos = m.geometry.attributes.position, ref = new THREE.Vector3(), a1 = new THREE.Vector3(), a2 = new THREE.Vector3();
      for (let i = 0; i <= SEG; i++) { const u = i / SEG, c = cv.getPoint(u), tg = cv.getTangent(u); ref.set(1, 0, .3); a1.crossVectors(tg, ref).normalize(); a2.crossVectors(tg, a1); const r = resR(u, o.res || 0) * (1 + .1 * Math.sin((u * 5 - o.t * 1.6) * 6.283)); for (let j = 0; j <= RAD; j++) { const a = j / RAD * 6.2832; pos.setXYZ(i * (RAD + 1) + j, c.x + (a1.x * Math.cos(a) + a2.x * Math.sin(a)) * r, c.y + (a1.y * Math.cos(a) + a2.y * Math.sin(a)) * r, c.z + (a1.z * Math.cos(a) + a2.z * Math.sin(a)) * r); } }
      pos.needsUpdate = true; m.geometry.computeVertexNormals(); const im = cells[ai];
      for (let k = 0; k < NC; k++) { const u = ((k / NC) + o.t * .16) % 1, c = cv.getPoint(u), rr = resR(u, o.res || 0) * .55, h = Math.sin(k * 91.7) * 43758.5, f = h - Math.floor(h), a = f * 6.283 + o.t; mm.compose(new THREE.Vector3(c.x + Math.cos(a) * rr, c.y + Math.sin(a * 1.7) * rr * .6, c.z + Math.sin(a) * rr), qI, new THREE.Vector3().setScalar(.024 + .014 * f)); im.setMatrixAt(k, mm); } im.instanceMatrix.needsUpdate = true;
      if (s === 1) api.res = cv.getPoint(RU); });
  };
  // titik jangkar label (lokal burung)
  api.at = (name, yaw = 0) => { const R0 = v => rotY(new THREE.Vector3(...v), yaw); return name === 'res' ? api.res.clone() : name.startsWith('v') ? vert[+name.slice(1)].position.clone() : name === 'ring' ? R0([.72, 4.6, .76]) : name === 'tube' ? R0([.82, 4.12, .34]) : name === 'brain' ? R0([.45, 4.4, -.35]) : R0([.55, 4.3, 1.0]); };
  return api;
}

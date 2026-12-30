// Meja peneliti tahun 1799: spesimen platypus di perkamen, benang jahitan semu, lilin, kaca pembesar, gunting, rak buku.
import * as THREE from 'three';
import { mulberry, cl } from './engine/rng.js';
import { M, box } from './engine/palette.js';
import { buildPlatypus } from './hewan.js';
const add = (g, o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); g.add(o); return o; };
const cyl = (a, b, h, m, n = 28) => new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, n), m);
export function buildMeja() {
  const g = new THREE.Group(), R = mulberry(1799), T = -.72;
  for (let i = 0; i < 9; i++) add(g, box(18, .4, 1.12, M(new THREE.Color('#7a4a2b').offsetHSL(0, 0, (R() - .5) * .05), { roughness: .6 })), (R() - .5) * .1, T - .2, -4.5 + i * 1.14);
  add(g, box(18, 1.4, .3, M('#5b341d')), 0, T - 1.1, 5.0); add(g, box(40, 26, .4, M('#4b5a55')), 0, 5, -8.2);
  // rak buku
  const wood = M('#5a3720'), bc = ['#8c3b2e', '#2f5d62', '#b98a3c', '#3c4a7a', '#6b2f4a', '#4e6b3a', '#c9b48a'];
  for (let r = 0; r < 4; r++) { const y = .2 + r * 2.5; add(g, box(17, .2, 1.5, wood), 0, y, -7.1); let x = -8.2; while (x < 8) { if (R() < .1) { x += .7; continue; } const w = .22 + R() * .3, h = 1.3 + R() * .75, b = add(g, box(w, h, 1.0, M(new THREE.Color(bc[R() * 7 | 0]).offsetHSL(0, 0, (R() - .5) * .08))), x + w / 2, y + .1 + h / 2, -7 + R() * .15, 0, 0, R() < .08 ? .12 : 0); for (const q of [.25, .75]) { const s = box(w + .01, .06, 1.02, M('#d8b25a', { roughness: .4, metalness: .4 })); s.position.y = h * (q - .5); b.add(s); } x += w + .03; } }
  for (const x of [-8.5, 8.5]) add(g, box(.3, 12, 1.6, wood), x, 4.5, -7.1);
  // perkamen + sketsa
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const x = c.getContext('2d'); x.fillStyle = '#ead9b0'; x.fillRect(0, 0, 1024, 640); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(120,80,30,${R() * .06})`; x.beginPath(); x.arc(R() * 1024, R() * 640, R() * 60, 0, 7); x.fill(); } x.strokeStyle = 'rgba(80,50,25,.7)'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { x.beginPath(); for (let k = 0; k <= 22; k++) x.lineTo(60 + k * 11 * (.8 + R() * .1), 70 + i * 30 + Math.sin(k * 2.1 + i) * 5); x.stroke(); } x.beginPath(); x.ellipse(800, 520, 110, 45, 0, 0, 7); x.stroke();
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const pm = new THREE.MeshStandardMaterial({ map: tx, roughness: .95, side: THREE.DoubleSide }), sheet = (w, d) => { const q = new THREE.PlaneGeometry(w, d, 24, 16), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const u = Math.abs(p.getX(i) / w * 2), v = Math.abs(p.getY(i) / d * 2); p.setZ(i, .02 + .16 * Math.pow(Math.max(u, v), 10)); } q.computeVertexNormals(); return new THREE.Mesh(q, pm); };
  add(g, sheet(7, 4.4), .1, T + .01, .3, -Math.PI / 2, 0, .22); add(g, sheet(2.6, 1.8), 3.9, T + .03, 2.4, -Math.PI / 2, 0, -.3);
  // lilin
  const can = new THREE.Group(); can.add(cyl(.6, .65, .1, M('#b98a3c', { metalness: .6, roughness: .35 }))); const w1 = cyl(.2, .23, 1.3, M('#f7ecd2', { roughness: .5, emissive: '#ffb35a', emissiveIntensity: .25 })); w1.position.y = .7; can.add(w1); add(g, can, 2.7, T + .05, -2.0);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(.13, 16, 16), new THREE.MeshBasicMaterial({ color: '#ffd98a' })); fl.scale.set(.8, 1.9, .8); fl.position.set(2.7, T + 1.62, -2.0); g.add(fl); const L = new THREE.PointLight('#ffb35a', 60, 30, 1.6); L.position.set(2.7, T + 2.1, -1.6); g.add(L);
  const gs = document.createElement('canvas'); gs.width = gs.height = 128; const gx = gs.getContext('2d'), gr = gx.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(255,200,110,.8)'); gr.addColorStop(1, 'rgba(255,160,60,0)'); gx.fillStyle = gr; gx.fillRect(0, 0, 128, 128); const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gs), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); halo.position.copy(fl.position); g.add(halo);
  // tinta + pena, tumpukan buku
  add(g, cyl(.24, .32, .42, new THREE.MeshPhysicalMaterial({ color: '#1b2440', roughness: .1, clearcoat: 1 })), -3.5, T + .21, -1.7); const pen = new THREE.Mesh(new THREE.ConeGeometry(.16, 2.1, 8), M('#f3ead8')); pen.scale.z = .15; add(g, pen, -3.25, T + 1.3, -1.75, 0, .4, -.28);
  [['#8c3b2e', 2.4, .4], ['#2f5d62', 2.1, .34], ['#b98a3c', 1.8, .3]].reduce((y, [cc, w, h], i) => { add(g, box(w, h, 1.5, M(cc)), -5.0, y + h / 2, -2.8, 0, .2 - i * .22); add(g, box(w - .08, h - .12, 1.44, M('#efe3c6')), -4.95, y + h / 2, -2.76, 0, .2 - i * .22); return y + h; }, T);
  // gunting
  const sc = new THREE.Group(), st = M('#c7ccd2', { metalness: .85, roughness: .28 }); for (const s of [-1, 1]) { const b = new THREE.Group(), bl = new THREE.Mesh(new THREE.ConeGeometry(.1, 1.2, 4), st); bl.scale.z = .25; bl.rotation.z = Math.PI / 2; bl.position.x = -.6; const h = box(.7, .07, .05, st, .35, 0, 0), r = new THREE.Mesh(new THREE.TorusGeometry(.2, .045, 10, 26), st); r.position.set(.85, s * -.12, 0); b.add(bl, h, r); b.userData.s = s; sc.add(b); } add(g, sc, -1.6, T + .1, 2.75, -Math.PI / 2, 0, -.5);
  // kaca pembesar
  const mg = new THREE.Group(), br = M('#c99a45', { metalness: .7, roughness: .3 }); mg.add(new THREE.Mesh(new THREE.TorusGeometry(.62, .07, 14, 48), br)); mg.add(new THREE.Mesh(new THREE.CircleGeometry(.6, 48), new THREE.MeshBasicMaterial({ color: '#dff4ff', transparent: true, opacity: .16, depthWrite: false }))); const hd = cyl(.08, .1, 1.3, wood); hd.position.y = -1.3; mg.add(hd); g.add(mg);
  // spesimen + jahitan
  const sp = buildPlatypus(); sp.rotation.y = .55; g.add(sp); const th = new THREE.MeshStandardMaterial({ color: '#f5e9c8', roughness: .6, emissive: '#c23b2a', emissiveIntensity: .55 }), sti = [];
  for (const [jx, y0, w, h1, dir] of [[-1.66, .05, .45, .37, 1], [1.62, .0, .47, .33, 1]]) for (let i = 0; i < 11; i++) { const a = -1.35 + i * .39, b = a - .0, p = new THREE.Vector3(jx, y0 + Math.cos(b) * h1, Math.sin(b) * w), m = new THREE.Mesh(new THREE.CapsuleGeometry(.021, .34, 4, 8), th); m.position.copy(p); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, Math.cos(a) * 0 + (i % 2 ? .35 : -.35) * -Math.sin(a), (i % 2 ? .35 : -.35) * Math.cos(a)).normalize()); m.userData.k = i; sp.add(m); sti.push(m); }
  const frame = t => { const f = 1 + .12 * Math.sin(t * 11) + .08 * Math.sin(t * 17.3); L.intensity = 60 * f; fl.scale.y = 1.9 * f; halo.scale.setScalar(2.6 * f); sti.forEach(m => { const k = cl((t - 14.55 - m.userData.k * .1) / .18); m.visible = k > 0; m.scale.setScalar(Math.max(.01, k * (1 + .5 * Math.sin(Math.PI * k)))); });
    const u = cl((t - 11.4) / 3.2), e = u * u * (3 - 2 * u); mg.position.set(2.2 - 3.6 * e, 1.15 + .12 * Math.sin(t * 1.7), 1.75); mg.rotation.set(-.35, .1, -.45 + .15 * Math.sin(t * 1.1)); const o = .16 + .14 * Math.sin(t * 5) * cl((t - 14.2) * 3); sc.children.forEach(b => b.rotation.z = b.userData.s * o); };
  return { group: g, sp, mg, halo, frame };
}

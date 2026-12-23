// Dunia ep struk belanja: papan toko (meja kasir, dua tong), struk 3 lapis, dompet, bak bubur kertas.
import * as THREE from 'three';
import { mulberry } from './engine/rng.js';
import { M, box } from './engine/palette.js';
import { roomBoard } from './engine/board.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const SANS = 'InterX, Inter, sans-serif', INK = '#1d2430';
export const rb = (w, h, d, r, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
const cyl = (r0, r1, h, mat, x = 0, y = 0, z = 0, n = 28) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, n), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return Object.assign(t, { cx: x }); }

// ───── posisi penting (dunia)
export const TOP = 2.9, PRN = [1.5, TOP, -1.5], BIN_K = [1.1, 0, 5.0], BIN_R = [5.0, 0, 1.1], BIN_H = 2.7, WAL = [-2.6, TOP + .02, -.55], HOV = [3.4, 6.4, 3.4], VAT = [80, 0, 0];

// ───── lembar kertas: kotak tipis, ujung bergerigi (zig) dan melengkung (curl)
export function sheet(w, l, th, { zig = 0, curl = 0, mats }) {
  const nx = zig ? 20 : 2, g = new THREE.BoxGeometry(w, th, l, nx, 1, 24), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = Math.round((x / w + .5) * nx); if (zig && Math.abs(Math.abs(z) - l / 2) < 1e-4 && k % 2) p.setZ(i, z - Math.sign(z) * zig); p.setY(i, p.getY(i) + curl * Math.pow(z / (l / 2), 2)); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, mats); m.castShadow = m.receiveShadow = true; return m;
}
export function drawReceipt(x, w, h, a) {   // cetakan struk umum, tanpa merek dan tanpa harga
  x.globalAlpha = 1; x.fillStyle = '#fbfaf5'; x.fillRect(0, 0, w, h); x.globalAlpha = a; x.fillStyle = x.strokeStyle = '#20242e'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  x.font = '900 66px ' + SANS; x.fillText('STRUK', w / 2, 118); x.fillText('BELANJA', w / 2, 184); x.lineWidth = 5; const dash = y => { x.setLineDash([16, 12]); x.beginPath(); x.moveTo(44, y); x.lineTo(w - 44, y); x.stroke(); x.setLineDash([]); };
  dash(226); x.font = '700 42px ' + SANS;
  ['Beras', 'Telur', 'Minyak', 'Sabun', 'Roti', 'Susu'].forEach((s, i) => { const y = 292 + i * 70; x.textAlign = 'left'; x.fillText(s, 48, y); x.fillRect(w - 48 - (90 + (i * 37) % 60), y - 26, 90 + (i * 37) % 60, 22); });
  dash(690); x.font = '900 54px ' + SANS; x.fillText('TOTAL', 48, 762); x.fillRect(w - 220, 726, 172, 34); dash(806);
  let bx = 70, i = 0; while (bx < w - 74) { const bw = [5, 11, 7, 15, 5, 9][i % 6]; x.fillRect(bx, 838, bw, 104); bx += bw + [7, 5, 11, 6][i % 4]; i++; } x.globalAlpha = 1;
}
export const RW = 1.0, RL = 2.0;
export function buildReceipt(own = false) {   // tiga lapis: 1 kertas dasar, 2 lapisan peka panas (cetakan), 3 lapisan pelindung bening
  const g = new THREE.Group(), tex = canvasTex(512, 1024, (x, w, h) => drawReceipt(x, w, h, 1)), side = c => M(c, { roughness: .7 });
  const base = sheet(RW, RL, .06, { zig: .05, mats: side('#e6cfa2') });
  const top = M('#ffffff', { map: tex, roughness: .6 }), blue = side('#5fb4f2'), therm = sheet(RW, RL, .035, { zig: .05, mats: [blue, blue, top, blue, blue, blue] });
  const cm = new THREE.MeshPhysicalMaterial({ color: '#a8e6ff', transparent: true, opacity: .0, roughness: .12, metalness: 0, clearcoat: 1, depthWrite: false }), coat = sheet(RW, RL, .03, { zig: .05, mats: cm }); coat.castShadow = false;
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(RW, .03, RL)), new THREE.LineBasicMaterial({ color: '#d8f5ff', transparent: true, opacity: 0 })); coat.add(edge);
  g.add(base, therm, coat); let lastA = 1;
  g.userData = { base, therm, coat, cm, edge, tex, ink(a) { a = Math.round(a * 60) / 60; if (a === lastA) return; lastA = a; drawReceipt(tex.cx, 512, 1024, a); tex.needsUpdate = true; },
    explode(k, coatK = 0) { base.position.y = -.0475 - .78 * k; coat.position.y = .0325 + .78 * k + 1.4 * coatK; cm.opacity = .5 * Math.min(1, k * 3) * (1 - coatK); edge.material.opacity = .95 * Math.min(1, k * 3) * (1 - coatK); } };
  g.userData.explode(0); return g;
}
export function miniReceipt(R) { const mat = M('#fff', { map: canvasTex(256, 512, (x, w, h) => { x.scale(.5, .5); drawReceipt(x, 512, 1024, .9); }), roughness: .7 }), s = M('#efeade'); return sheet(.72, 1.35, .03, { zig: .04, curl: .1, mats: [s, s, mat, s, s, s] }); }

// ───── tong sampah: badan mengecil ke bawah, bibir tebal, label depan
function bin(color, dark, label, icon) {
  const g = new THREE.Group(), w = 2.35, w0 = 1.85, d = 1.9, d0 = 1.5, h = BIN_H, m = M(color, { roughness: .55, side: THREE.DoubleSide });
  // badan dari 4 papan miring
  const quad = (a, b, c, e) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...e], 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); q.computeVertexNormals(); const k = new THREE.Mesh(q, m); k.castShadow = k.receiveShadow = true; return k; };
  const B = (sx, sz) => [sx * w0 / 2, 0, sz * d0 / 2], T = (sx, sz) => [sx * w / 2, h, sz * d / 2];
  g.add(quad(B(-1, 1), B(1, 1), T(1, 1), T(-1, 1)), quad(B(1, 1), B(1, -1), T(1, -1), T(1, 1)), quad(B(1, -1), B(-1, -1), T(-1, -1), T(1, -1)), quad(B(-1, -1), B(-1, 1), T(-1, 1), T(-1, -1)));
  const lip = M(dark, { roughness: .5 }); for (const s of [-1, 1]) { g.add(rb(w + .24, .24, .2, .08, lip, 0, h, s * d / 2)); g.add(rb(.2, .24, d + .24, .08, lip, s * w / 2, h, 0)); }
  g.add(box(w - .36, .05, d - .3, M('#151a22'), 0, h - .75, 0, false, false));
  const tx = canvasTex(512, 512, (x, W, H) => { x.fillStyle = '#f6f1e7'; x.beginPath(); x.roundRect(16, 16, 480, 480, 60); x.fill(); x.lineWidth = 14; x.strokeStyle = INK; x.stroke(); x.fillStyle = INK; x.textAlign = 'center'; x.font = '900 104px ' + SANS; x.fillText(label, 256, 440); icon(x); });
  const lb = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: .8 })), tilt = Math.atan2((d - d0) / 2, h); lb.position.set(0, h * .5, (d + d0) / 4 + .03); lb.rotation.x = tilt; g.add(lb);
  return g;
}
const icPaper = x => { x.lineWidth = 16; x.lineJoin = 'round'; x.strokeStyle = '#2f7fd6'; x.fillStyle = '#dcecff'; for (const [a, b] of [[206, 70], [170, 100]]) { x.beginPath(); x.roundRect(a, b, 150, 200, 16); x.fill(); x.stroke(); } x.lineWidth = 12; for (const y of [150, 190, 230]) { x.beginPath(); x.moveTo(200, y); x.lineTo(290, y); x.stroke(); } };
const icTrash = x => { x.lineWidth = 16; x.lineJoin = 'round'; x.strokeStyle = '#59616e'; x.fillStyle = '#dfe3e8'; x.beginPath(); x.moveTo(176, 120); x.lineTo(196, 316); x.lineTo(316, 316); x.lineTo(336, 120); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(150, 112); x.lineTo(362, 112); x.moveTo(222, 108); x.lineTo(228, 78); x.lineTo(284, 78); x.lineTo(290, 108); x.stroke(); for (const a of [226, 256, 286]) { x.beginPath(); x.moveTo(a, 160); x.lineTo(a, 276); x.stroke(); } };

function person(shirt, skinC, hair, apron) {
  const g = new THREE.Group(), s = M(shirt, { roughness: .85 }), sk = M(skinC, { roughness: .8 }), hr = M(hair, { roughness: .95 }), pant = M('#33415c');
  for (const a of [-1, 1]) g.add(cyl(.2, .2, 1.3, pant, a * .25, .65, 0, 14)); const b = new THREE.Mesh(new THREE.CapsuleGeometry(.52, .95, 6, 18), s); b.position.y = 1.95; b.scale.z = .75; b.castShadow = true; g.add(b);
  const up = new THREE.Group(); up.position.y = 3.15; g.add(up); const hd = new THREE.Mesh(new THREE.SphereGeometry(.46, 24, 18), sk); hd.position.y = .28; hd.castShadow = true; up.add(hd); const hc = new THREE.Mesh(new THREE.SphereGeometry(.5, 24, 14, 0, 7, 0, 1.55), hr); hc.position.set(0, .36, -.05); hc.rotation.x = -.25; hc.castShadow = true; up.add(hc);
  for (const e of [-.16, .16]) { const q = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 8), M('#1a1a1a')); q.position.set(e, .28, .43); up.add(q); }
  const arms = []; for (const a of [-1, 1]) { const p = new THREE.Group(); p.position.set(a * .58, 2.45, 0); const ar = new THREE.Mesh(new THREE.CapsuleGeometry(.14, .8, 4, 10), s); ar.position.y = -.42; ar.castShadow = true; p.add(ar); const h = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 10), sk); h.position.y = -.95; p.add(h); g.add(p); arms.push(p); }
  if (apron) g.add(rb(.72, 1.25, .1, .05, M(apron), 0, 1.75, .41)); return Object.assign(g, { up, arms });
}
export function buildShop() {
  const g = new THREE.Group(), R = mulberry(4211);
  roomBoard(g, R, { H: 7.5, F: 8.5, wallH: 6.6, wallT: .7, win: { x0: 2.6, x1: 6.6, y0: 2.4, y1: 5.4 }, shaft: 6, cake: true });
  // rak barang di dinding belakang
  const wood = M('#b98450', { roughness: .7 }), cols = ['#ff7a3d', '#49c6a5', '#ffd34d', '#4a90d9', '#e85a6b', '#f6f1e7', '#8e6bd1'];
  for (const y of [.35, 1.95, 3.55]) { g.add(box(7.6, .16, 1.3, wood, -2.7, y, -6.75)); let x = -6.3; while (x < .8) { const w = .35 + R() * .45, h = .6 + R() * .7, c = M(cols[Math.floor(R() * 7)], { roughness: .6 }), z = -6.75 + (R() - .5) * .3; if (R() < .4) { const r = w * .42; g.add(cyl(r, r, h, c, x + w / 2, y + .08 + h / 2, z, 18)); g.add(cyl(r * .45, r * .6, .16, M('#f6f1e7'), x + w / 2, y + .16 + h, z, 14)); } else { const b = rb(w, h, .5 + R() * .3, .05, c, x + w / 2, y + .08 + h / 2, z); b.rotation.y = (R() - .5) * .25; g.add(b); } x += w + .1 + R() * .16; } }
  for (const x of [-6.45, 1.05]) g.add(box(.16, 5, 1.3, wood, x, 2.5, -6.75));
  // meja kasir
  g.add(rb(8.6, TOP - .25, 2.5, .12, M('#49c6a5', { roughness: .7 }), -1.4, (TOP - .25) / 2, -1.4)); g.add(rb(9, .25, 2.9, .1, M('#fbf3e2', { roughness: .45 }), -1.4, TOP - .125, -1.4)); for (let i = 0; i < 6; i++) g.add(rb(.95, 1.7, .08, .03, M(i % 2 ? '#3db394' : '#5fd3b4'), -4.95 + i * 1.42, 1.4, -.13));
  // layar kasir + laci
  g.add(rb(1.7, .3, 1.3, .08, M('#39424f'), -.7, TOP + .15, -1.8)); g.add(cyl(.09, .09, .6, M('#59616e'), -.7, TOP + .55, -1.9)); const scr = rb(1.6, 1.05, .12, .06, M('#2b3340'), -.7, TOP + 1.25, -1.85); scr.rotation.x = -.12; g.add(scr);
  { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .85), new THREE.MeshBasicMaterial({ map: canvasTex(280, 170, (x) => { x.fillStyle = '#12344a'; x.fillRect(0, 0, 280, 170); x.fillStyle = '#49c6a5'; x.fillRect(18, 18, 150, 20); x.fillStyle = '#8fd0f0'; for (let i = 0; i < 4; i++) x.fillRect(18, 56 + i * 26, 90 + (i * 43) % 70, 12); x.fillStyle = '#ffd34d'; x.fillRect(190, 110, 72, 42); }) })); p.position.set(0, 0, .065); scr.add(p); }
  // printer struk
  g.add(rb(1.5, .8, 1.35, .14, M('#2f3846', { roughness: .5 }), PRN[0], TOP + .4, PRN[2])); g.add(rb(1.2, .06, .16, .02, M('#0f1318'), PRN[0], TOP + .81, PRN[2] + .1)); g.add(cyl(.06, .06, .05, new THREE.MeshBasicMaterial({ color: '#5dffa6' }), PRN[0] + .5, TOP + .5, PRN[2] + .68)); g.children.at(-1).rotation.x = Math.PI / 2;
  // belanjaan
  g.add(rb(1.2, .85, .8, .08, M('#ff9a5c'), -4.7, TOP + .43, -1.7)); g.add(cyl(.24, .24, .95, M('#4a90d9'), -3.8, TOP + .48, -2.0)); g.add(cyl(.12, .16, .25, M('#f6f1e7'), -3.8, TOP + 1.07, -2.0)); for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.2 + R() * .05, 16, 12), M(['#e8483f', '#f28c28', '#e8483f', '#9ccc4b'][i])); f.position.set(-4.3 + i * .38, TOP + .2, -.75 + (R() - .5) * .25); f.castShadow = true; g.add(f); }
  // orang
  const cashier = person('#f6f1e7', '#d9a06f', '#2a2018', '#ff7a3d'); cashier.position.set(-.6, 0, -4); g.add(cashier);
  const buyer = person('#4a90d9', '#e3b184', '#3a2a20'); buyer.position.set(-4.6, 0, 1.7); buyer.rotation.y = Math.PI * .85; g.add(buyer);
  // tanaman
  { const p = new THREE.Group(); p.position.set(-6.2, 0, 6.4); p.add(cyl(.55, .4, .9, M('#ff7a3d'), 0, .45, 0)); for (let i = 0; i < 13; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.3, 10, 8), M(['#3f9d5d', '#57b96f', '#2f8350'][i % 3])); l.scale.set(.5, 1.9 + R(), .3); const a = R() * 6.28; l.position.set(Math.cos(a) * .35, 1.3 + R() * .5, Math.sin(a) * .35); l.rotation.set(Math.sin(a) * .6, a, -Math.cos(a) * .6); l.castShadow = true; p.add(l); } g.add(p); }
  // karpet kecil di bawah dua tong
  { const c = rb(8.6, .06, 3.4, .03, M('#f6d9a8', { roughness: 1 }), 3.05, .04, 3.05); c.rotation.y = Math.PI / 4; g.add(c); }
  const bk = bin('#2f8be6', '#1f66b3', 'KERTAS', icPaper), br = bin('#7b8492', '#565e6b', 'RESIDU', icTrash);
  for (const [b, p] of [[bk, BIN_K], [br, BIN_R]]) { b.position.set(p[0], .07, p[2]); b.rotation.y = Math.PI / 4; g.add(b); }
  // isi tong kertas
  for (let i = 0; i < 9; i++) { const s = sheet(1.0 + R() * .4, .8 + R() * .4, .03, { curl: .06 + R() * .1, mats: M(['#ffffff', '#f2ead8', '#e4e8ee', '#d9b382'][i % 4]) }); s.position.set((R() - .5) * .9, BIN_H - .55 + i * .05, (R() - .5) * .55); s.rotation.set((R() - .5) * .9, R() * 6, (R() - .5) * .9); bk.add(s); }
  // dompet di meja
  const wallet = new THREE.Group(); wallet.position.set(...WAL); const le = M('#8a4b2a', { roughness: .6 }), li = M('#5f3019', { roughness: .8 }); wallet.add(rb(1.7, .14, 1.15, .06, le, 0, .07, 0)); wallet.add(box(1.5, .03, .95, li, 0, .15, 0)); const flap = new THREE.Group(); flap.position.set(0, .17, -.56); flap.add(rb(1.7, .14, 1.15, .06, le, 0, .07, .56)); flap.add(box(1.5, .03, .95, li, 0, -.005, .56)); const c1 = rb(.8, .03, .5, .02, M('#49c6a5'), -.25, -.03, .5); flap.add(c1); flap.add(rb(.28, .16, .3, .05, M('#ffd34d'), 0, .075, 1.1)); wallet.add(flap); g.add(wallet);
  return { g, bk, br, wallet, flap, cashier, buyer };
}
// kertas lain (s02)
export function paperKinds() {
  const news = M('#fff', { map: canvasTex(384, 512, (x, w, h) => { x.fillStyle = '#e9e4d6'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2d33'; x.font = '900 78px ' + SANS; x.textAlign = 'center'; x.fillText('KORAN', w / 2, 92); x.fillRect(24, 112, w - 48, 7); x.fillStyle = '#9aa0a8'; x.fillRect(24, 140, 160, 130); x.fillStyle = '#6d727b'; for (let i = 0; i < 16; i++) { if (i > 6) x.fillRect(24, 150 + i * 21, 160, 8); x.fillRect(204, 150 + i * 21, 156, 8); } }) });
  const hvs = M('#fff', { map: canvasTex(384, 512, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#7d8794'; for (let i = 0; i < 15; i++) x.fillRect(44, 60 + i * 27, 296 - (i * 61) % 110, 9); }) }), s = M('#ddd8cb');
  const a = sheet(1.3, 1.75, .06, { curl: .08, mats: [s, s, news, s, s, s] }), b = sheet(1.15, 1.6, .03, { curl: .05, mats: [s, s, hvs, s, s, s] }), c = new THREE.Group(), kd = M('#c08d55', { roughness: .95 }); c.add(rb(1.25, .5, 1.25, .03, kd)); c.add(box(.2, .52, 1.27, M('#e3c08a')));
  return { news: a, hvs: b, kardus: c };
}
// ───── bak bubur kertas: kolam kaca, bubur dengan tekstur kanvas hidup, pengaduk
export function buildVat() {
  const g = new THREE.Group(), S = 4.4, HH = 2.5; g.position.set(...VAT);
  g.add(rb(S + 1.4, .5, S + 1.4, .2, M('#2b3a67'), 0, -.3, 0)); g.add(rb(S + 1, .3, S + 1, .12, M('#49c6a5'), 0, .08, 0));
  const mk = () => canvasTex(512, 512, () => {}), tx = [mk(), mk(), mk()], mt = tx.map(t => M('#fff', { map: t, roughness: .85 })), pulp = new THREE.Mesh(new THREE.BoxGeometry(S, HH, S), [mt[1], mt[1], mt[0], mt[1], mt[2], mt[2]]); pulp.position.y = .23 + HH / 2; pulp.receiveShadow = true; g.add(pulp);
  const gl = new THREE.MeshPhysicalMaterial({ color: '#bfe6ff', transparent: true, opacity: .2, roughness: .08, clearcoat: 1, depthWrite: false }), wh = 3.5;
  for (const [w, d, x, z] of [[S + .16, .08, 0, S / 2 + .06], [S + .16, .08, 0, -S / 2 - .06], [.08, S + .16, S / 2 + .06, 0], [.08, S + .16, -S / 2 - .06, 0]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, wh, d), gl); m.position.set(x, .23 + wh / 2, z); m.renderOrder = 4; g.add(m); }
  const fr = M('#f6f1e7', { roughness: .4 }); for (const a of [-1, 1]) { g.add(rb(S + .5, .2, .2, .07, fr, 0, .23 + wh, a * (S / 2 + .08))); g.add(rb(.2, .2, S + .5, .07, fr, a * (S / 2 + .08), .23 + wh, 0)); for (const b of [-1, 1]) g.add(rb(.16, wh, .16, .05, fr, a * (S / 2 + .08), .23 + wh / 2, b * (S / 2 + .08))); }
  const mix = new THREE.Group(); mix.position.set(-1.25, .23 + HH, -1.25); mix.add(cyl(.08, .08, 2.6, M('#aab4c0', { metalness: .6, roughness: .35 }), 0, 1.1, 0)); for (let i = 0; i < 3; i++) { const b = rb(1.15, .16, .28, .06, M('#ff7a3d'), 0, .08, 0); b.geometry.translate(.55, 0, 0); b.rotation.y = i * Math.PI * 2 / 3; mix.add(b); } g.add(mix);
  const R = mulberry(77), fib = [...Array(150)].map(() => ({ x: R() * 512, y: R() * 512, a: R() * 6.28, l: 14 + R() * 30, v: 6 + R() * 14, p: R() * 6.28, c: ['#d9d2bf', '#c9c2b2', '#ffffff', '#b8c6d6'][Math.floor(R() * 4)] }));
  const blob = [...Array(34)].map((_, i) => ({ x: 256 + (R() - .5) * (60 + i * 15), y: 200 + (R() - .5) * (60 + i * 16), t: i / 34, r: 70 + R() * 90, p: R() * 6.28 })), dots = [...Array(110)].map(() => ({ a: R() * 6.28, r: 30 + R() * 330, s: 3 + R() * 6, t: R() * .5, p: R() * 6 }));
  function paint(t, k) {   // k: 0 bersih .. 1 seluruhnya tercemar
    tx.forEach((T, f) => { const x = T.cx, top = f === 0; x.globalAlpha = 1; x.fillStyle = '#f7f3e8'; x.fillRect(0, 0, 512, 512);
      blob.forEach(b => { const q = Math.min(1, Math.max(0, (k - b.t * .7) / .3)); if (q <= 0) return; const X = b.x + Math.sin(t * .7 + b.p) * 14, Y = (top ? b.y + 56 : b.y * 1.15 - 120 + k * 60) + Math.cos(t * .6 + b.p) * 10, r = b.r * (.4 + q * 1.1), g2 = x.createRadialGradient(X, Y, 2, X, Y, r); g2.addColorStop(0, `rgba(226,92,48,${.5 * q})`); g2.addColorStop(1, 'rgba(236,120,60,0)'); x.fillStyle = g2; x.fillRect(X - r, Y - r, 2 * r, 2 * r); });
      x.lineCap = 'round'; fib.forEach(b => { const X = (b.x + t * b.v + f * 90) % 540 - 14, Y = b.y + Math.sin(t * .8 + b.p) * 8, a = b.a + Math.sin(t * .5 + b.p) * .5; x.strokeStyle = b.c; x.lineWidth = 4; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + Math.cos(a + .6) * b.l * .6, Y + Math.sin(a + .6) * b.l * .6, X + Math.cos(a) * b.l, Y + Math.sin(a) * b.l); x.stroke(); });
      dots.forEach(d => { const q = Math.min(1, Math.max(0, (k - d.t) / .4)); if (q <= 0) return; const r = d.r * q, a = d.a + t * .15; x.globalAlpha = .9 * q; x.fillStyle = '#b8321f'; x.beginPath(); x.arc(256 + Math.cos(a) * r, (top ? 256 : 40 + r * .3) + Math.sin(a) * r * (top ? 1 : .8), d.s, 0, 7); x.fill(); }); T.needsUpdate = true; });
  }
  return { g, mix, paint, surf: .23 + HH };
}

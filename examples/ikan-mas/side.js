// Gerbang 3: potongan air samping (akuarium). Satuan unit; kamera ortho samping, permukaan air y=2.5, dasar y=-7.6.
import * as THREE from 'three';
import { makeFish } from './fish.js';
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, metalness: 0, ...o });
const B = (w, h, d, mat, x, y, z, cast = false) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; return m; };
const grad = (stops, w = 8, h = 256) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, h); stops.forEach(([o, col]) => g.addColorStop(o, col)); x.fillStyle = g; x.fillRect(0, 0, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
function mossTex() { const c = document.createElement('canvas'); c.width = 128; c.height = 512; const x = c.getContext('2d'), R = mulberry(5); const gg = x.createLinearGradient(0, 0, 128, 0); gg.addColorStop(0, '#5c7a3a'); gg.addColorStop(.45, '#8aa653'); gg.addColorStop(1, '#4f6b30'); x.fillStyle = gg; x.fillRect(0, 0, 128, 512); for (let k = 0; k < 4; k++) { x.fillStyle = 'rgba(40,60,20,.35)'; x.fillRect(0, 60 + k * 120, 128, 4); } for (let i = 0; i < 110; i++) { x.fillStyle = ['#6a7a30', '#93a14a', '#7d9448'][i % 3]; const r = 4 + R() * 10; x.globalAlpha = .18; x.beginPath(); x.ellipse(R() * 128, R() * 512, r, r * (.6 + R() * .8), R() * 3, 0, 7); x.fill(); } x.globalAlpha = 1; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export const SURF = 2.5, FLOORY = -7.6;
export function buildSide() {
  const g = new THREE.Group(), R = mulberry(21), api = { group: g };
  // dinding belakang air (gradasi biru) dan dasar
  const back = new THREE.Mesh(new THREE.PlaneGeometry(60, SURF - FLOORY), new THREE.MeshBasicMaterial({ map: grad([[0, '#3d6f86'], [.55, '#2b5367'], [1, '#1f3a48']]) })); back.position.set(10, (SURF + FLOORY) / 2, -5); g.add(back);
  // sinar cahaya lembut dari permukaan
  for (const [x, w, o] of [[-1, 2.2, .035], [2.5, 3, .03], [6, 2.4, .025]]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, 9), new THREE.MeshBasicMaterial({ map: grad([[0, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,0)']]), transparent: true, opacity: o, depthWrite: false })); s.position.set(x, SURF - 4.5, -4.8); s.rotation.z = -.18; g.add(s); }
  // permukaan: garis terang tipis + pita cahaya
  g.add(B(60, .07, .2, new THREE.MeshBasicMaterial({ color: '#eefcff' }), 10, SURF, 4.6));
  const band = new THREE.Mesh(new THREE.PlaneGeometry(60, 1.2), new THREE.MeshBasicMaterial({ map: grad([[0, 'rgba(210,245,255,.55)'], [1, 'rgba(210,245,255,0)']]), transparent: true, depthWrite: false })); band.position.set(10, SURF - .6, 4.5); g.add(band);
  // dasar pasir krem + bibir depan, batu putih
  g.add(B(60, .5, 10, M('#e3d3ac'), 10, FLOORY - .25, 0)); g.add(B(60, 1.1, .3, M('#f1e7c7'), 10, FLOORY - 1.05, 5.1)); g.add(B(60, .5, .4, M('#b9ab86'), 10, FLOORY - 1.75, 5.1));
  for (let i = 0; i < 22; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(.18 + R() * .28, 0), M(R() > .4 ? '#f3f0e6' : '#d8d2bf', { flatShading: true })); r.position.set(-6 + R() * 16, FLOORY + .08, -3.5 + R() * 8); r.scale.y = .55; r.castShadow = true; g.add(r); }
  // dinding kaca kiri
  g.add(B(.12, SURF - FLOORY + 1, 10, new THREE.MeshBasicMaterial({ color: '#9fd0e0', transparent: true, opacity: .18, depthWrite: false }), -6.4, (SURF + FLOORY) / 2 - .4, 0));
  // dermaga: dek, balok, tiang berlumut, cincin kawat, boots
  const deck = new THREE.Group(); g.add(deck);
  for (let i = 0; i < 11; i++) deck.add(B(.62, .5, 5, M(i % 2 ? '#e9bd80' : '#dfb176'), -9.4 + i * .76, 3.8, 0, true));
  for (const bx of [-8.6, -5.6, -2.0]) deck.add(B(.5, .55, 4.4, M('#8a5f35'), bx, 3.12, 0, true)); deck.add(B(8.4, .1, 4.7, M('#5e3f22'), -5.4, 3.12 - .3, 0));
  deck.add(B(8.4, .35, 4.6, M('#b9854f'), -5.4, 3.35, 0, true));
  const moss = mossTex(); moss.wrapS = moss.wrapT = THREE.RepeatWrapping;
  for (const px of [-5.6, -3.4]) { const pz = -1.8; const p = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, 3.15 - FLOORY, 20), new THREE.MeshStandardMaterial({ map: moss, roughness: .9 })); p.position.set(px, (3.15 + FLOORY) / 2, pz); p.castShadow = true; g.add(p);
    for (let k = 0; k < 4; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.38, .04, 6, 24), M('#e8d9b5')); t.rotation.x = Math.PI / 2; t.position.set(px, 2.95 - k * .13, pz); g.add(t); } }
  for (const dx of [-.55, .55]) { g.add(B(.95, 1.35, .95, M('#6b9a52'), -4.6 + dx * 1.2, 4.05 + .68, 0, true)); g.add(B(1.05, .42, 1.25, M('#557f3f'), -4.6 + dx * 1.2, 4.05 + .2, .1, true)); const t = new THREE.Mesh(new THREE.TorusGeometry(.38, .07, 8, 18), M('#334a2f')); t.rotation.x = Math.PI / 2; t.position.set(-4.6 + dx * 1.2, 4.05 + 1.37, 0); g.add(t); }
  // rumput air
  const blade = M('#5fc177'); for (const [x, n] of [[-4.5, 5], [-6.0, 4], [2.4, 5], [7.8, 4]]) for (let i = 0; i < n; i++) { const h = 1.6 + R() * 2.2, s = new THREE.Mesh(new THREE.ConeGeometry(.12, h, 4), blade); s.position.set(x + (R() - .5) * 1.0, FLOORY + h / 2, -1 + R() * 2); s.rotation.z = (R() - .5) * .35; g.add(s); }
  // ikan utama
  const fish = makeFish(); const S = 8.4; fish.group.scale.setScalar(S); fish.group.position.set(-3.3, -3.9, 0.2); g.add(fish.group); api.fish = fish; api.S = S;
  // ikan kecil samar di belakang
  api.small = []; const sm = new THREE.Group(); api.smallGroup = sm; const f0 = makeFish(); f0.setCut(0);
  for (const [x, y, z, s, flip] of [[5.6, -1.3, -3, 2.0, 1], [-1.0, -6.2, -3, 1.7, 0], [7.4, -5.6, -3, 2.1, 1]]) {
    const f = f0.group.clone(); f.scale.setScalar(s); f.position.set(x, y, z); if (flip) f.rotation.y = Math.PI;
    f.traverse(o => { if (o.isMesh && o.material && o.material.isMeshStandardMaterial) { o.material = o.material.clone(); o.material.vertexColors = false; o.material.needsUpdate = true; o.material.color = new THREE.Color('#c9a050').multiplyScalar(.8); } });
    sm.add(f); api.small.push(f);
  }
  // gelembung
  api.bubbles = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.07 + (i % 4) * .035, 12, 8), new THREE.MeshBasicMaterial({ color: '#dff4fb', transparent: true, opacity: .45, depthWrite: false })); m.userData = { x: -3.9 + (i % 5) * .22, y0: -3.2 + (i * .53) % 5.4, sp: .5 + (i % 4) * .15 }; g.add(m); api.bubbles.push(m); }
  // kaca depan: tint air sangat tipis menutupi ikan
  const tint = new THREE.Mesh(new THREE.PlaneGeometry(60, SURF - FLOORY), new THREE.MeshBasicMaterial({ color: '#5d9db4', transparent: true, opacity: .07, depthWrite: false })); tint.position.set(10, (SURF + FLOORY) / 2, 4.9); tint.renderOrder = 9; g.add(tint);
  return api;
}

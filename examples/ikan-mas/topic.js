// Topik: ikan mas. Daftar bagian organ (antarmuka penyedia aset), badan terbelah, dan jangkar anatomi.
import * as THREE from 'three';
import { buildBladder, buildGills, buildSpine, centers, S as OS } from './organs.js';
import { top, bot, cyU, ryU, hw, YMAX, YMIN } from './fish.js';
export { OS };
export const ys = u => -bot(u) + .6 * (top(u) + bot(u));
export const yl = u => -bot(u) + .42 * (top(u) + bot(u));
// Bagian yang dibongkar. Ganti `sumber` ke { type:'glb', url, targetSize } bila model asli tersedia; adegan tidak perlu diubah.
export const PARTS = [
  { id: 'spine', nama: 'Tulang belakang', posisiAsal: [centers.spine[0], centers.spine[1], 0], offsetExplode: [0, 2.6, 1.4], rotAwal: 0, titikKamera: { d: 8, az: .3, el: .2, dx: -.4, dy: -.2 }, sumber: { type: 'procedural', build: buildSpine } },
  { id: 'bladder', nama: 'Gelembung renang', posisiAsal: [centers.bladder[0], centers.bladder[1], 0], offsetExplode: [.5, -.1, 3.4], rotAwal: 0, titikKamera: { d: 11.5, az: .3, el: .16 }, sumber: { type: 'procedural', build: buildBladder } },
  { id: 'gills', nama: 'Insang', posisiAsal: [centers.gills[0], centers.gills[1], 0], offsetExplode: [-1.1, .9, 3.0], rotAwal: -.6, titikKamera: { d: 8.6, az: .36, el: .14 }, sumber: { type: 'procedural', build: buildGills } },
];
// Koordinat anatomi pada ikan (untuk label di adegan samping), lokal ikan.
export const ORG = { weber: [.261, ys(.261) - .037 - .0128], bladder: [.4, ys(.4) - .075], lateral: [.64, yl(.64)], eye: [.075, cyU(.075) + ryU(.075) * .28] };
export const orgZ = n => n === 'eye' ? hw(.075) : 0;
// Badan ikan 3D oranye, separuh dekat dibuang; penampang = otot oranye daging dengan garis chevron W + rongga gelap (tanpa ilustrasi organ).
export function cutBody(fish) {
  fish.group.scale.setScalar(OS); fish.setCut(1); fish.cap.visible = false;
  const BLw = .8, w = 2000, h = Math.round(w * (YMAX - YMIN) / BLw), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'), PX = u => u / BLw * w, PY = y => (YMAX - y) / (YMAX - YMIN) * h;
  const g = x.createLinearGradient(0, PY(.3), 0, PY(-.03)); g.addColorStop(0, '#e4782f'); g.addColorStop(.55, '#f58c42'); g.addColorStop(1, '#f9a35c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(255,238,212,.7)'; x.lineWidth = 4; for (let k = 0; k < 40; k++) { const u0 = .2 + k * .0155, mid = ys(u0 + .02); x.beginPath(); x.moveTo(PX(u0 - .02), PY(top(u0) - .01)); x.lineTo(PX(u0 + .012), PY(mid + .02)); x.lineTo(PX(u0 - .02), PY(-bot(u0) + .01)); x.stroke(); }
  x.save(); x.filter = 'blur(10px)'; x.beginPath(); for (let i = 0; i <= 30; i++) { const u = .2 + .4 * i / 30, y = ys(u) - .035 - .02 * Math.sin(i / 30 * Math.PI); i ? x.lineTo(PX(u), PY(y)) : x.moveTo(PX(u), PY(y)); } for (let i = 30; i >= 0; i--) { const u = .2 + .4 * i / 30, y = -bot(u) + .018 + .02 * Math.sin(i / 30 * Math.PI); x.lineTo(PX(u), PY(y)); } x.closePath(); x.fillStyle = 'rgba(90,36,26,.82)'; x.fill(); x.restore();
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const outl = []; for (let i = 0; i <= 80; i++) { const u = BLw * i / 80; outl.push(new THREE.Vector2(u, top(u))); } for (let i = 80; i >= 0; i--) { const u = BLw * i / 80; outl.push(new THREE.Vector2(u, -bot(u))); }
  const sg = new THREE.ShapeGeometry(new THREE.Shape(outl), 1), p = sg.attributes.position, uv = sg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / BLw, (p.getY(i) - YMIN) / (YMAX - YMIN));
  const capm = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ map: tx, color: '#bcbcbc', roughness: .85, side: THREE.DoubleSide })); capm.position.z = .002; fish.group.add(capm);
  capm.material.clippingPlanes = fish.cap.material.clippingPlanes;   // tutup potongan ikut disapu bidang potong (animasi)
  fish.cutTo = r => { fish.setCut(r); fish.cap.visible = false; capm.visible = r > .001; };
  return fish;
}

// Diorama kamar (contoh #2 "HP cepat panas"): papan ruangan, meja kerja, kursi, lampu, cangkir, buku, tanaman, rak, stopkontak, charger + kabel, ponsel yang sedang diisi.
import * as THREE from 'three';
import { mulberry } from './engine/rng.js';
import { M, box } from './engine/palette.js';
import { roomBoard, deskWork, chairOffice, deskLamp, mug, bookStack, pottedPlant, wallOutlet, charger, shelfWall } from './engine/props.js';
import { assembledPhone } from './phone.js';
export const H = 9, DESK = { x: 4.6, z: -7.4, w: 7, d: 3, h: 2.7 }, PHONE = { x: 3.4, z: -7.1, s: .4 };
export function buildWorld(opts = {}) {
  const g = new THREE.Group(), R = mulberry(23), api = { group: g };
  const rb = roomBoard(g, R, { H, F: H, wallH: 8.5, wallT: .9, win: { x0: -5.6, x1: -.8, y0: 3.4, y1: 7.0 }, shaft: 7, cake: !!opts.cake });
  deskWork(g, R, DESK); const top = DESK.h;
  g.add(box(4.6, .04, 3.4, M('#4a6f8f', { roughness: 1 }), 4.2, .02, -3.9, false, true)); chairOffice(g, R, { x: 3.9, z: -4.4, rot: .35 });
  deskLamp(g, R, { x: 7.3, y: top, z: -8.2, rot: -.6 });
  mug(g, R, { x: 6.0, y: top, z: -6.5 }); bookStack(g, R, { x: 1.9, y: top, z: -8.1, n: 4 }); pottedPlant(g, R, { x: -7.6, y: 0, z: -7.6 });
  shelfWall(g, R, { x: -H + .5, y: 3.6, z: -3.0, len: 4.6, levels: 2 });
  g.add(box(1.6, .9, 1.2, M('#c9683c', { roughness: .8 }), -7.5, .45, 4.2)); pottedPlant(g, R, { x: -7.5, y: .9, z: 4.2 });   // peti kayu kecil + tanaman kedua
  // sofa kecil di dinding kiri, poster kosong di dinding belakang, keranjang, karpet bundar
  { const sofa = new THREE.Group(); sofa.position.set(-7.6, 0, -.6); g.add(sofa); const fab = M('#7e8f78', { roughness: .95 }), fab2 = M('#6d7e68', { roughness: .95 });
    sofa.add(box(2.0, .55, 4.4, fab, 0, .55, 0)); sofa.add(box(.5, 1.3, 4.4, fab2, -.75, 1.35, 0)); for (const s of [-1, 1]) sofa.add(box(2.0, .95, .45, fab2, 0, .95, s * 2.1));
    for (const [z, c] of [[-1.0, '#e0a21b'], [1.1, '#d6dde2']]) { const p = box(.2, .7, .7, M(c, { roughness: .9 }), -.4, 1.2, z); p.rotation.set(0, 0, -.25); sofa.add(p); } }
  { const fr = new THREE.Group(); fr.position.set(5.4, 5.6, -H + .06); g.add(fr); fr.add(box(2.4, 3.2, .1, M('#3d3a36'), 0, 0, 0, false)); fr.add(box(2.0, 2.8, .06, M('#f7f5ef', { roughness: .9 }), 0, 0, .05, false)); }
  { const bk = new THREE.Mesh(new THREE.CylinderGeometry(.8, .65, .9, 18, 1, true), new THREE.MeshStandardMaterial({ color: '#c9a36a', roughness: .9, side: THREE.DoubleSide })); bk.position.set(1.0, .45, 4.8); bk.castShadow = true; g.add(bk); const bo = new THREE.Mesh(new THREE.CircleGeometry(.6, 16), M('#8a6a3c')); bo.rotation.x = -Math.PI / 2; bo.position.set(1.0, .05, 4.8); g.add(bo); }
  { const rug = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, .05, 40), M('#c76a4a', { roughness: 1 })); rug.position.set(-1.6, .025, 3.2); rug.receiveShadow = true; g.add(rug); const r2 = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, .06, 40), M('#efe3cf', { roughness: 1 })); r2.position.set(-1.6, .03, 3.2); g.add(r2); }
  wallOutlet(g, { x: 7.6, y: 3.7, z: -H });
  const ph = assembledPhone(PHONE.s, { shell: !!opts.shell }); ph.position.set(PHONE.x, top + .06, PHONE.z); ph.rotation.y = Math.PI / 2 + .12; g.add(ph); api.phone = ph;
  ph.traverse(o => { if (o.isMesh) o.castShadow = true; });
  charger(g, R, { wall: [7.6, 3.7, -H], end: [PHONE.x + 1.55, top + .1, PHONE.z + .08], deskY: top });
  api.room = rb; return api;
}

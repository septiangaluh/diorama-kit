// Diorama kolam (contoh ikan mas): papan 4 lapis, kolam, dermaga L, boots, joran, pondok, kursi, ember, kotak pancing. Benda alam dari engine/props.js.
import * as THREE from 'three';
import { mulberry } from './engine/rng.js';
import { M, box } from './engine/palette.js';
import { pondBoard } from './engine/board.js';
import { scatterTrees, scatterTufts, scatterRocks, scatterReeds } from './engine/props.js';
export const BOARD = 12, PX0 = -7, PX1 = 12, PZ0 = -7, PZ1 = 12, FLOOR = -3.6, WATER = -.55;   // papan [-12,12]; kolam x,z ∈ [-7,12]
export function buildWorld() {
  const g = new THREE.Group(), R = mulberry(11), api = { group: g };
  const { grassAreas } = pondBoard(g, R, { BOARD, PX0, PX1, PZ0, PZ1, FLOOR, WATER });
  // ───── dermaga L, papan bergaris, tiang masuk air
  const DX = 3.2, DZ0 = -7.2, DZ1 = 4.6, DW = 2.5, DY = .5;
  const dock = new THREE.Group(); g.add(dock);
  const n = Math.round((DZ1 - DZ0) / .42);
  for (let i = 0; i < n; i++) { const z = DZ0 + .21 + i * .42, c = new THREE.Color(R() > .5 ? '#e9bd80' : '#e2b476').offsetHSL(0, 0, (R() - .5) * .04); dock.add(box(DW, .12, .36, M(c, { roughness: .8 }), DX, DY, z)); }
  for (const sx of [-1, 1]) dock.add(box(.14, .22, DZ1 - DZ0, M('#c08a55'), DX + sx * (DW / 2 - .1), DY - .15, (DZ0 + DZ1) / 2));
  for (const z of [-5.6, -2.4, .8, 4.0]) for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, DY - FLOOR + .1, 10), M('#7b6a3a')); p.position.set(DX + sx * (DW / 2 - .22), (DY + FLOOR) / 2 - .05, z); p.castShadow = p.receiveShadow = true; dock.add(p);
    const a = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, 1.0, 10), M('#5f6b2f')); a.position.set(p.position.x, WATER - .35, z); dock.add(a); }
  for (const dx of [-.5, .5]) { dock.add(box(.62, 1.35, .62, M('#6b9a52'), DX + dx, DY + .06 + .68, -5.4)); const t = new THREE.Mesh(new THREE.TorusGeometry(.26, .06, 8, 16), M('#334a2f')); t.rotation.x = Math.PI / 2; t.position.set(DX + dx, DY + .06 + 1.37, -5.4); dock.add(t); dock.add(box(.7, .3, .9, M('#557f3f'), DX + dx, DY + .06 + .15, -5.25)); }
  // joran
  const rod = new THREE.Group(); rod.position.set(DX - .6, DY + .06, 3.6); dock.add(rod);
  rod.add(box(.08, .55, .08, M('#2d2930'), 0, .28, 0, false)); rod.add(box(.08, .08, 1.8, M('#2d2930'), 0, .55, .9, false)); rod.add(box(.32, .3, .32, M('#d1393a'), 0, .5, .1, false));
  const FLX = DX - .6, FLZ = 3.6 + 1.8;
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(FLX, DY + .6, FLZ), new THREE.Vector3(FLX, WATER, FLZ)]), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .85 })); g.add(line);
  const fl = new THREE.Group(); fl.position.set(FLX, WATER, FLZ); g.add(fl); const f1 = new THREE.Mesh(new THREE.SphereGeometry(.17, 14, 10, 0, 7, 0, 1.6), M('#f4f4f0')); const f2 = new THREE.Mesh(new THREE.SphereGeometry(.17, 14, 10, 0, 7, 1.6, 1.6), M('#d9383a')); f1.position.y = f2.position.y = .05; fl.add(f1, f2); api.float = fl;
  for (const [r, op] of [[.45, .7], [.8, .4]]) { const rg = new THREE.Mesh(new THREE.RingGeometry(r, r + .035, 40), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false })); rg.rotation.x = -Math.PI / 2; rg.position.set(FLX, WATER + .02, FLZ); rg.renderOrder = 5; g.add(rg); }
  // teratai
  for (const [x, z, r] of [[-1.5, 6, .75], [7.5, 7, .7], [1.2, 9.5, .65], [8.8, 2.2, .6], [-4, 1.5, .5]]) { const l = new THREE.Mesh(new THREE.CircleGeometry(r, 28, .35, Math.PI * 2 - .5), new THREE.MeshStandardMaterial({ color: '#b9d075', roughness: .8, side: THREE.DoubleSide })); l.rotation.x = -Math.PI / 2; l.rotation.z = R() * 6; l.position.set(x, WATER + .03, z); l.receiveShadow = true; g.add(l); }
  // tanaman air: batang hijau tipis dari dasar sampai dekat permukaan
  const stemM = M('#5fa56a', { transparent: true, opacity: .8 });
  for (const [x, z] of [[0, 2.5], [6.6, 5.5], [-3.5, 8]]) for (let i = 0; i < 4; i++) { const h = 2 + R() * 1.1, s = new THREE.Mesh(new THREE.CylinderGeometry(.03, .06, h, 5), stemM); s.position.set(x + (R() - .5) * .6, FLOOR + h / 2, z + (R() - .5) * .6); s.rotation.set((R() - .5) * .25, 0, (R() - .5) * .25); g.add(s); }
  // ───── pondok kayu
  const hut = new THREE.Group(); hut.position.set(7.5, 0, -9.3); g.add(hut);
  hut.add(box(5.4, .3, 4.4, M('#e9bd80'), 0, .35, 0)); for (const [px, pz] of [[-2.4, -1.9], [2.4, -1.9], [-2.4, 1.9], [2.4, 1.9]]) hut.add(box(.2, 3.1, .2, M('#d8a868'), px, 1.9, pz));
  const roof = new THREE.Mesh(new THREE.BoxGeometry(6.2, .14, 5.2), M('#dcb787', { roughness: .8 })); roof.position.set(0, 3.55, 0); roof.rotation.z = .12; roof.castShadow = true; hut.add(roof);
  hut.add(box(5.6, 1.2, .1, M('#cfa870'), 0, 2.9, -2.1));
  // pohon: Poisson disk, hindari kolam, dermaga, pondok, props
  const okTree = (x, z) => !(x > PX0 - 1.5 && z > PZ0 - 1.5) && !(x > 1.0 && x < 5.4 && z < -5) && !(x > 3.8 && x < 11.6 && z < -6 && z > -12) && !(Math.hypot(x + 1.6, z + 9) < 2 || Math.hypot(x - 1, z + 8) < 1.8);
  scatterTrees(g, { seed: 77, count: 9, min: 3.1, area: [-11, 11, -11, 11], ok: okTree });
  const DXg = DX; scatterTufts(g, R, { count: 240, areas: grassAreas, skip: (x, z) => (Math.abs(x - DXg) < 1.6 && z > -8.5 && z < 5) || (x > 3.5 && x < 11.5 && z < -6.5 && z > -11.7) });
  scatterRocks(g, [[-9.5, 0], [-3, -8.5], [9.8, -8], [-8, 6.5], [2.2, -8.5], [-10.3, -7]]);
  // ───── props: kursi kemah lipat, ember merah, kotak pancing, reed di tepi
  const chair = new THREE.Group(); chair.position.set(-1.6, 0, -9.0); chair.rotation.y = .5; g.add(chair);
  const FR = M('#3a3f48', { roughness: .5, metalness: .3 }), CL = M('#3b6fc4', { roughness: .8 });
  for (const [sx, sz] of [[-.5, -.4], [.5, -.4], [-.5, .45], [.5, .45]]) { const l = box(.07, .85, .07, FR, sx, .45, sz); l.rotation.z = sx * .15; chair.add(l); }
  chair.add(box(1.15, .08, .95, CL, 0, .82, .02)); const back = box(1.15, .8, .08, CL, 0, 1.25, -.45); back.rotation.x = -.12; chair.add(back);
  chair.add(box(.07, .07, .95, FR, -.58, .86, 0)); chair.add(box(.07, .07, .95, FR, .58, .86, 0)); chair.add(box(.07, .95, .07, FR, -.55, 1.1, -.48)); chair.add(box(.07, .95, .07, FR, .55, 1.1, -.48));
  const bucket = new THREE.Group(); bucket.position.set(.7, 0, -8.3); g.add(bucket);
  const bk = new THREE.Mesh(new THREE.CylinderGeometry(.34, .26, .55, 20), M('#d6373a', { roughness: .6 })); bk.position.y = .3; bk.castShadow = true; bucket.add(bk);
  const bin = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .02, 20), M('#7b1d20')); bin.position.y = .57; bucket.add(bin);
  const bh = new THREE.Mesh(new THREE.TorusGeometry(.3, .02, 6, 18, Math.PI), M('#2d2930')); bh.position.y = .57; bucket.add(bh);
  const tb = new THREE.Group(); tb.position.set(1.55, 0, -7.7); tb.rotation.y = -.3; g.add(tb);
  tb.add(box(.9, .4, .5, M('#e08a2e', { roughness: .6 }), 0, .22, 0)); tb.add(box(.94, .1, .54, M('#b8631b'), 0, .46, 0)); tb.add(box(.3, .06, .06, M('#2d2930'), 0, .56, 0));
  const reedM = M('#5e9a49', { roughness: .8 });
  scatterReeds(g, R, [[-6.6, -3], [-6.7, 2.5], [-6.5, 6.5], [-4.5, -6.6], [1.2, -6.6], [8.2, -6.6], [11.6, 0]]);
  for (const [x, z, w, d] of [[PX0, (PZ0 + PZ1) / 2, .22, PZ1 - PZ0], [(PX0 + PX1) / 2, PZ0, PX1 - PX0, .22]]) g.add(box(w, .5, d, M('#6a4f36'), x, -.3, z, false));
  api.rod = rod; api.dock = { x: DX, z0: DZ0, z1: DZ1, y: DY };
  return api;
}

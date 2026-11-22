// Papan diorama berlapis (rumput, tanah, tanah liat, dasar gelap) dengan lubang kolam dan kolom air.
// Urutan panggilan R dijaga supaya hasil tetap identik dengan prototipe.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { M, box, PAL } from './palette.js';
export function pondBoard(g, R, P) {
  const { BOARD, PX0, PX1, PZ0, PZ1, FLOOR, WATER } = P, { GRASS, SOIL, CLAY, BASE, GRAVEL } = { ...PAL, ...(P.colors || {}) };
  g.add(box(2 * BOARD, 1.0, 2 * BOARD, M(BASE), 0, FLOOR - .5, 0));
  g.add(box(PX1 - PX0, .12, PZ1 - PZ0, M(GRAVEL), (PX0 + PX1) / 2, FLOOR + .06, (PZ0 + PZ1) / 2, false, true));
  for (let i = 0; i < 80; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(.14 + R() * .22, 0), M(R() > .5 ? '#e4e2d6' : '#cbbf9e', { flatShading: true })); r.position.set(PX0 + 1 + R() * (PX1 - PX0 - 2), FLOOR + .12, PZ0 + 1 + R() * (PZ1 - PZ0 - 2)); r.scale.y = .6; r.castShadow = r.receiveShadow = true; g.add(r); }
  const strips = [[-BOARD, PX0, -BOARD, BOARD], [PX0, BOARD, -BOARD, PZ0]], grassAreas = [];
  for (const [x0, x1, z0, z1] of strips) { const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    g.add(box(w, 1.8, d, M(CLAY), cx, FLOOR + 1.0 + .9, cz)); g.add(box(w, 1.5, d, M(SOIL), cx, -.3 - .75, cz)); g.add(box(w, .3, d, M(GRASS), cx, -.15, cz)); grassAreas.push([x0, x1, z0, z1]); }
  const wx = PX1 - PX0, wz = PZ1 - PZ0, wh = WATER - FLOOR, wy = (WATER + FLOOR) / 2, wcx = (PX0 + PX1) / 2, wcz = (PZ0 + PZ1) / 2;
  const wmat = new THREE.MeshPhysicalMaterial({ color: PAL.WATER, transparent: true, opacity: .42, roughness: .15, metalness: 0, side: THREE.DoubleSide, depthWrite: false });
  const water = new THREE.Mesh(new THREE.BoxGeometry(wx, wh, wz), wmat); water.position.set(wcx, wy, wcz); water.renderOrder = 3; g.add(water);
  const surf = new THREE.Mesh(new THREE.PlaneGeometry(wx, wz), new THREE.MeshBasicMaterial({ color: '#d6ebe6', transparent: true, opacity: .2, depthWrite: false })); surf.rotation.x = -Math.PI / 2; surf.position.set(wcx, WATER + .01, wcz); surf.renderOrder = 4; g.add(surf);
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(wx, wh, wz)), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8 })); edge.position.copy(water.position); g.add(edge);
  return { grassAreas, water };
}

// Papan RUANGAN: lantai kayu papan bergaris, dinding belakang (z=-H) dan kiri (x=-H) terpotong rendah dan tebal, jendela di dinding belakang.
// Sisi papan = lantai kayu, beton, dasar gelap. Tanpa air. P: { H, F (batas depan), wallH, wallT, win:{x0,x1,y0,y1}, colors }.
export function roomBoard(g, R, P) {
  const { H, F = H + 1, wallH = 8.5, wallT = .9, win = { x0: -1.2, x1: 3.6, y0: 3.4, y1: 7.0 } } = P, C = { wood: ['#c99a63', '#d3a971', '#bf8f59', '#caa06a'], woodBase: '#7d5a3a', concrete: '#aeb0ad', base: '#3f3a34', wallB: '#e9dfcd', wallL: '#e0e4dc', cap: '#f6f1e6', trim: '#fbf8f1', ...(P.colors || {}) };
  const span = H + F, cx = (F - H) / 2;
  const cake = !!P.cake, CK = { strata: ['#2b3a67', '#49c6a5', '#ff9a5c', '#f6e7c8'], wallB: '#f4ead8', wallL: '#d9efe6', cap: '#fffaf0', trim: '#fffaf0', ...(P.cakeColors || {}) };
  if (cake) { Object.assign(C, { wallB: CK.wallB, wallL: CK.wallL, cap: CK.cap, trim: CK.trim }); }
  const rbox = (w, h, d, r, mat, x, y, z) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; };
  if (cake) {   // strata berwarna seperti kue lapis, tepi membulat besar, papan berdiri di atas bayangan lingkaran lembut
    const sw = span + wallT, lh = .78, y0 = -.34 - 4 * lh;   // 4 lapis di bawah lantai kayu
    CK.strata.forEach((c, i) => g.add(rbox(sw, lh, sw, .34, M(c, { roughness: .8 }), cx - wallT / 2, y0 + lh / 2 + i * lh, cx - wallT / 2)));
    g.add(rbox(sw, .3, sw, .12, M(C.woodBase, { roughness: .8 }), cx - wallT / 2, -.2, cx - wallT / 2));
    const sc = document.createElement('canvas'); sc.width = sc.height = 256; const sx = sc.getContext('2d'), gr = sx.createRadialGradient(128, 128, 20, 128, 128, 126); gr.addColorStop(0, 'rgba(70,40,20,.62)'); gr.addColorStop(.62, 'rgba(70,40,20,.42)'); gr.addColorStop(1, 'rgba(90,55,30,0)'); sx.fillStyle = gr; sx.fillRect(0, 0, 256, 256);
    const st = new THREE.CanvasTexture(sc), R0 = sw * .82, sh = new THREE.Mesh(new THREE.PlaneGeometry(2 * R0, 2 * R0), new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.set(cx - wallT / 2, y0 - .02, cx - wallT / 2 + .6); sh.renderOrder = 1; g.add(sh);
  } else {
  g.add(box(span + wallT, 1.0, span + wallT, M(C.base), cx - wallT / 2, -2.4, cx - wallT / 2));
  g.add(box(span + wallT, 1.6, span + wallT, M(C.concrete, { roughness: .95 }), cx - wallT / 2, -1.1, cx - wallT / 2));
  g.add(box(span + wallT, .3, span + wallT, M(C.woodBase), cx - wallT / 2, -.18, cx - wallT / 2, false, true)); }   // sedikit lebih rendah dari papan supaya tidak z-fighting
  // papan lantai: baris sejajar x, tiap baris terpotong jadi 2-4 potongan berbeda panjang dan warna
  const rowW = .86; let z = -H;
  while (z < F - (cake ? .35 : .05)) { const w = Math.min(rowW, F - (cake ? .32 : 0) - z); let x = -H - (R() * .8); const cuts = [];
    while (x < F) { const len = 3 + R() * 5.5; cuts.push([x, Math.min(F, x + len)]); x += len; }
    for (const [a, b] of cuts) { const x0 = Math.max(-H, a), x1 = cake ? Math.min(b, F - .32 - Math.max(0, .75 - (F - (z + w)) ) * .0) : b; if (x1 - x0 < .3) continue; const c = new THREE.Color(C.wood[Math.floor(R() * C.wood.length)]).offsetHSL((R() - .5) * .01, 0, (R() - .5) * .05);
      g.add(box(x1 - x0 - .03, .3, w - .04, M(c, { roughness: .75 }), (x0 + x1) / 2, -.15, z + w / 2, false, true)); }
    z += rowW; }
  // dinding: belakang punya lubang jendela (4 balok), kiri utuh. Tebal terlihat di bagian atas yang terpotong.
  const wy = wallH / 2, wb = M(C.wallB, { roughness: .95 }), wl = M(C.wallL, { roughness: .95 }), cap = M(C.cap, { roughness: .9 }), tr = M(C.trim, { roughness: .6 });
  const zb = -H - wallT / 2, xl = -H - wallT / 2, bx = cake ? (w, h, d, mat, x, y, z, cast = true) => rbox(w, h, d, Math.min(.07, w / 3, h / 3, d / 3), mat, x, y, z) : box;
  const back = (x0, x1, y0, y1) => { const w = x1 - x0, h = y1 - y0; g.add(bx(w, h, wallT, wb, (x0 + x1) / 2, (y0 + y1) / 2, zb)); };
  back(-H - wallT, win.x0, 0, wallH); back(win.x1, F, 0, wallH); back(win.x0, win.x1, 0, win.y0); back(win.x0, win.x1, win.y1, wallH);
  g.add(bx(F + H + wallT, .12, wallT, cap, cx - wallT / 2, wallH + .06, zb, false)); g.add(bx(wallT, wallH, F + H + wallT, wl, xl, wy, cx - wallT / 2)); g.add(bx(wallT, .12, F + H + wallT, cap, xl, wallH + .06, cx - wallT / 2, false));
  // pelipit bawah
  g.add(box(F + H, .32, .12, tr, cx, .16, -H + .06, false)); g.add(box(.12, .32, F + H, tr, -H + .06, .16, cx, false));
  // kusen jendela putih, kaca tipis, sekat tengah, ambang
  const ww = win.x1 - win.x0, wh = win.y1 - win.y0, wcx = (win.x0 + win.x1) / 2, wcy = (win.y0 + win.y1) / 2, zf = -H - .12;
  for (const [w, h, x, y] of [[ww + .3, .18, wcx, win.y0 - .06], [ww + .3, .18, wcx, win.y1 + .06], [.18, wh, win.x0 - .06, wcy], [.18, wh, win.x1 + .06, wcy], [.1, wh, wcx, wcy], [ww, .1, wcx, wcy + .3]]) g.add(box(w, h, .3, tr, x, y, zf, false));
  g.add(box(ww + .7, .14, .6, tr, wcx, win.y0 - .12, -H + .1, false));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ color: '#d9efff', transparent: true, opacity: .16, depthWrite: false })); glass.position.set(wcx, wcy, -H - .35); g.add(glass);
  // berkas cahaya: dua bidang miring dari jendela ke lantai, memudar
  const gt = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,244,214,0)'); gr.addColorStop(1, 'rgba(255,244,214,.9)'); x.fillStyle = gr; x.fillRect(0, 0, 4, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const reach = P.shaft ?? 8;
  for (const [dx, op] of [[0, .16], [.35, .1]]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(ww * .8, Math.hypot(win.y1 - .3, reach)), new THREE.MeshBasicMaterial({ map: gt, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); pl.position.set(wcx + dx, (win.y1 + .3) / 2, -H + reach / 2); pl.rotation.x = Math.atan2(reach, -(win.y1 - .3)); pl.renderOrder = 6; g.add(pl); }
  return { win, wallH };
}

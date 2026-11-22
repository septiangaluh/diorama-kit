// Props ruangan (semua memakai benih R pemanggil; ukuran, warna, sudut berbeda tiap panggilan). Diekspor ulang dari props.js.
import * as THREE from 'three';
import { jitter } from './rng.js';
import { M, box } from './palette.js';
const pick = (R, a) => a[Math.floor(R() * a.length)];
export function deskWork(g, R, { x, z, w = 7, d = 3, h = 2.7, color = '#b98450' }) {
  const wood = M(new THREE.Color(color).offsetHSL((R() - .5) * .02, 0, (R() - .5) * .05), { roughness: .7 }), leg = M('#4a3a2c', { roughness: .8 });
  g.add(box(w, .26, d, wood, x, h - .13, z)); g.add(box(w - .5, .14, d - .5, M('#8b6238'), x, h - .33, z, false));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(box(.26, h - .26, .26, leg, x + sx * (w / 2 - .3), (h - .26) / 2, z + sz * (d / 2 - .3)));
  g.add(box(w - .8, .6, .12, M('#7b5532'), x, h - .7, z - d / 2 + .3, false));
  g.add(box(1.9, .55, .08, M('#a8764a'), x + w / 2 - 1.6, h - .62, z + d / 2 - .26, false)); g.add(box(.5, .08, .08, M('#c9ced4', { metalness: .8, roughness: .35 }), x + w / 2 - 1.6, h - .62, z + d / 2 - .2, false));
  return { top: h };
}
export function chairOffice(g, R, { x, z, rot = 0, seat = '#3d6cb0' }) {
  const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = rot; g.add(c); const fr = M('#2f343c', { roughness: .45, metalness: .5 }), cu = M(new THREE.Color(seat).offsetHSL(0, 0, (R() - .5) * .06), { roughness: .85 });
  c.add(box(.16, 1.0, .16, fr, 0, .95, 0));
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + R() * .2, arm = box(.14, .1, 1.05, fr, Math.sin(a) * .52, .42, Math.cos(a) * .52); arm.rotation.y = a; c.add(arm); const wh = new THREE.Mesh(new THREE.SphereGeometry(.14, 10, 8), M('#16181c')); wh.position.set(Math.sin(a) * 1.0, .14, Math.cos(a) * 1.0); c.add(wh); }
  c.add(box(1.55, .26, 1.5, cu, 0, 1.52, 0)); const bk = box(1.5, 1.7, .22, cu, 0, 2.5, .72); bk.rotation.x = -.1; c.add(bk);
  for (const s of [-1, 1]) { c.add(box(.1, .1, 1.1, fr, s * .86, 2.05, .1)); c.add(box(.1, .55, .1, fr, s * .86, 1.78, -.4)); }
  return c;
}
export function deskLamp(g, R, { x, y, z, rot = 0, color = '#e2e6ea' }) {
  const l = new THREE.Group(); l.position.set(x, y, z); l.rotation.y = rot; g.add(l); const m = M(color, { roughness: .4, metalness: .6 }), a1 = .35 + R() * .3, a2 = -.9 - R() * .4;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.5, .56, .12, 24), m); base.position.y = .06; l.add(base);
  const arm1 = new THREE.Group(); arm1.position.y = .12; arm1.rotation.z = a1; l.add(arm1); arm1.add(box(.09, 1.6, .09, m, 0, .8, 0));
  const arm2 = new THREE.Group(); arm2.position.y = 1.6; arm2.rotation.z = a2 - a1; arm1.add(arm2); arm2.add(box(.09, 1.5, .09, m, 0, .75, 0));
  const head = new THREE.Group(); head.position.y = 1.5; head.rotation.z = -.5 - R() * .4; arm2.add(head);
  const sh = new THREE.Mesh(new THREE.ConeGeometry(.5, .5, 20, 1, true), new THREE.MeshStandardMaterial({ color: m.color, roughness: .4, metalness: .6, side: THREE.DoubleSide })); sh.position.y = .1; sh.rotation.x = Math.PI; head.add(sh);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff3c9' })); bulb.position.y = -.05; head.add(bulb);
  return l;
}
export function mug(g, R, { x, y, z }) {
  const col = pick(R, ['#d6373a', '#f0efe9', '#3d78c4', '#e0a21b']), m = new THREE.Mesh(new THREE.CylinderGeometry(.3, .27, .52, 20), M(col, { roughness: .35 })); m.position.set(x, y + .26, z); m.castShadow = true; g.add(m);
  const cof = new THREE.Mesh(new THREE.CylinderGeometry(.26, .26, .02, 20), M('#3a2517', { roughness: .3 })); cof.position.set(x, y + .5, z); g.add(cof);
  const h = new THREE.Mesh(new THREE.TorusGeometry(.17, .045, 8, 14, Math.PI), M(col, { roughness: .35 })); h.position.set(x + .3, y + .26, z); h.rotation.z = -Math.PI / 2; g.add(h); return m;
}
export function bookStack(g, R, { x, y, z, n = 4 }) {
  let yy = y;
  for (let i = 0; i < n; i++) { const w = 1.1 + R() * .5, d = .8 + R() * .3, h = .14 + R() * .16, c = new THREE.Color().setHSL(R(), .35 + R() * .3, .38 + R() * .2), b = box(w, h, d, M(c, { roughness: .8 }), x + (R() - .5) * .18, yy + h / 2, z + (R() - .5) * .18); b.rotation.y = (R() - .5) * .35; g.add(b);
    const pg = box(w - .06, h - .05, d - .04, M('#f1ead8'), b.position.x + .03, b.position.y, b.position.z, false); pg.rotation.y = b.rotation.y; g.add(pg); yy += h; }
  return yy;
}
export function pottedPlant(g, R, { x, y, z }) {
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.42, .32, .5, 16), M(pick(R, ['#c9683c', '#e8e1d2', '#7d8b6a']), { roughness: .8 })); pot.position.set(x, y + .25, z); pot.castShadow = true; g.add(pot);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(.38, .38, .04, 14), M('#3a2a1c')); soil.position.set(x, y + .5, z); g.add(soil); const n = 7 + Math.floor(R() * 4);
  for (let i = 0; i < n; i++) { const a = R() * 6.28, h = .5 + R() * .7, lf = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(.22 + R() * .12, 0), .1, i + 3), M(new THREE.Color('#5f9b4c').offsetHSL((R() - .5) * .05, 0, (R() - .5) * .1), { flatShading: true })); lf.scale.set(1, .5 + R() * .4, .7); lf.position.set(x + Math.cos(a) * (.12 + R() * .18), y + .55 + h, z + Math.sin(a) * (.12 + R() * .18)); lf.rotation.set(R() * 3, R() * 3, R() * 3); lf.castShadow = true; g.add(lf);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(.015, .02, h, 5), M('#4f8a3f')); st.position.set((x + lf.position.x) / 2, y + .55 + h / 2, (z + lf.position.z) / 2); g.add(st); }
}
export function wallOutlet(g, { x, y, z }) {
  g.add(box(.62, .86, .08, M('#f3f0e8', { roughness: .5 }), x, y, z + .04, false));
  for (const dy of [-.18, .18]) { g.add(box(.34, .3, .04, M('#e4e0d4'), x, y + dy, z + .1, false)); for (const dx of [-.07, .07]) g.add(box(.035, .1, .02, M('#2a2a2a'), x + dx, y + dy, z + .13, false)); }
}
// kabel: spline Catmull-Rom dengan kendur alami (menggantung antar titik kontrol; meja/lantai jadi batas bawah)
export function sagPoints(R, a, b, { sag = .3, n = 6, floor = -1e9, r = .03 }) {
  const pts = []; for (let i = 0; i <= n; i++) { const t = i / n, p = new THREE.Vector3().lerpVectors(a, b, t); p.y -= sag * Math.sin(Math.PI * t) * (.8 + R() * .4); p.x += (R() - .5) * .08; p.z += (R() - .5) * .08; p.y = Math.max(p.y, floor + r); pts.push(p); } return pts;
}
export function cable(g, pts, { r = .04, color = '#f2f2ee' } = {}) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 12, r, 8), M(color, { roughness: .5 })); m.castShadow = true; g.add(m); return m; }
// charger: adaptor dicolok ke stopkontak dinding, kabel menggantung ke meja lalu ke ujung ponsel. wall: [x,y,z] di permukaan dinding.
export function charger(g, R, { wall, end, deskY }) {
  const [wx, wy, wz] = wall, ad = box(.52, .78, .42, M('#f6f6f3', { roughness: .4 }), wx, wy - .05, wz + .38, true); g.add(ad); g.add(box(.2, .1, .3, M('#cfd2d6', { metalness: .8, roughness: .3 }), wx, wy - .5, wz + .38, false));
  const a = new THREE.Vector3(wx, wy - .45, wz + .38), mid = new THREE.Vector3(wx - .6 - R() * .5, deskY + .04, wz + 1.6 + R() * .4), e = new THREE.Vector3(...end);
  const p1 = sagPoints(R, a, mid, { sag: .25, n: 4, floor: deskY, r: .04 }), p2 = sagPoints(R, mid, new THREE.Vector3(e.x + (R() - .5) * .8, deskY + .04, e.z + 1.3), { sag: 0, n: 5, floor: deskY, r: .04 }), p3 = sagPoints(R, p2[p2.length - 1], e, { sag: .05, n: 3, floor: deskY, r: .04 });
  cable(g, [...p1, ...p2.slice(1), ...p3.slice(1)], { r: .04 }); return { adapter: ad };
}
export function shelfWall(g, R, { x, y, z, len = 4, levels = 2, depth = .9 }) {
  const wood = M('#b98450', { roughness: .75 });
  for (let l = 0; l < levels; l++) { const yy = y + l * 1.9; g.add(box(depth, .14, len, wood, x, yy, z)); let zz = z - len / 2 + .2;
    while (zz < z + len / 2 - .4 && R() > .1) { if (R() < .65) { const w = .12 + R() * .18, hh = .8 + R() * .5, c = new THREE.Color().setHSL(R(), .4 + R() * .3, .35 + R() * .25), b = box(.62, hh, w, M(c, { roughness: .8 }), x, yy + .07 + hh / 2, zz + w / 2); b.rotation.z = (R() - .5) * .04; g.add(b); zz += w + .02; }
      else { const bw = .7 + R() * .5; g.add(box(.6, .5 + R() * .3, bw, M(pick(R, ['#e0a21b', '#d6dde2', '#7ca06a']), { roughness: .8 }), x, yy + .07 + .3, zz + bw / 2)); zz += bw + .1; } } }
  for (const s of [-1, 1]) g.add(box(depth, 1.9 * levels - .1, .1, wood, x, y + (1.9 * levels - .1) / 2 - .05, z + s * (len / 2 - .05), false));
}

// Kawah Putih Ciwidey: video penuh 54,75 s (waktu = waktu pada mp3 narasi). Satu adegan 3D kontinu: papan 1x -> zoom ke danau -> papan terbelah (cutaway) ->
// gas naik -> stempel pH -> butiran belerang -> warna air berubah -> papan menutup, pabrik belerang (sepia) -> tips -> zoom keluar.
import { createStage, THREE, lerp } from './engine/stage.js';
import { makeAO } from './engine/post.js';
import { getTheme } from './engine/theme.js';
import { project } from './engine/camera.js';
import { buildKawah, buildSection, h, CX, CZ, FLOOR_Y, LAKE_Y, FAC, DEPTH, HALF, PATH } from './world.js';
import { CAPTIONS } from './script.js';
const st = createStage(), { W, H, Q, rd, sc } = st, TH = getTheme('bongkar'), DUR = 54.75; window.DUR = DUR; st.hud = 'v';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, seg = (t, a, b) => sm((t - a) / (b - a)), eoB = (x, s = 1.7) => { x = cl(x); const c = s + 1; return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
rd.toneMappingExposure = .92;
const wrap = new THREE.Group(); sc.add(wrap);
const kw = buildKawah(), sec = buildSection(); wrap.add(kw.group);
// ───── penampang + bagian depan yang bergeser
const planeM = new THREE.Plane(new THREE.Vector3(0, 0, -1), 1e4);
kw.shadow.userData.noFront = true; kw.mist.userData.noFront = true;
kw.group.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => { m.clippingPlanes = [planeM]; m.clipShadows = true; }); });
wrap.add(sec.mesh); wrap.add(sec.water); sec.water.material.clippingPlanes = null;
const tintM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, clippingPlanes: [planeM] }), tint = new THREE.Mesh(new THREE.CircleGeometry(4.7, 64), tintM); tint.rotation.x = -Math.PI / 2; tint.position.set(CX, LAKE_Y + .015, CZ); wrap.add(tint);
// ───── gas: gelembung kecil naik di jalur gas, pecah di permukaan danau jadi uap kuning tipis; panas; butiran belerang
const fx = new THREE.Group(); wrap.add(fx);
const bubM = new THREE.MeshBasicMaterial({ color: '#fff3c0', transparent: true, opacity: .9 }), bubG = new THREE.SphereGeometry(1, 10, 8), NB = 90, bubs = [];
for (let i = 0; i < NB; i++) { const m = new THREE.Mesh(bubG, bubM); const r = (n) => { const v = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); }; m.userData = { ph: r(1), sp: .32 + r(2) * .26, rad: .045 + Math.pow(r(3), 2) * .12, wob: r(4) * 6.28, dx: (r(5) - .5) * 2 }; fx.add(m); bubs.push(m); }
const radialTex = (c0, c1) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, c0); g.addColorStop(1, c1); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const vapTex = radialTex('rgba(255,244,170,.75)', 'rgba(255,244,170,0)'), vaps = [];
for (let i = 0; i < 22; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: vapTex, transparent: true, depthWrite: false, opacity: 0 })); s.userData = { ph: i / 22, x: (Math.sin(i * 2.7)) * 2.4, sp: .22 + (i % 5) * .03 }; fx.add(s); vaps.push(s); }
const glow = new THREE.Mesh(new THREE.PlaneGeometry(10, 7), new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 4, 128, 128, 128); g.addColorStop(0, 'rgba(255,190,80,.9)'); g.addColorStop(.4, 'rgba(255,100,40,.45)'); g.addColorStop(1, 'rgba(255,60,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .6 }));
glow.position.set(CX, -1.6, CZ + .04); fx.add(glow);
const sulM = new THREE.MeshBasicMaterial({ color: '#f1d44c' }), suls = []; for (let i = 0; i < 40; i++) { const r = n => { const v = Math.sin((i + 1) * 91.7 + n * 17.3) * 43758.5453; return v - Math.floor(v); }; const m = new THREE.Mesh(bubG, sulM); m.userData = { x: CX + (r(1) - .5) * (sec.wr - sec.wl - .8), y: sec.floor + .5 + r(2) * (LAKE_Y - sec.floor - .8), rad: .07 + r(3) * .09, ph: r(4) * 6.28 }; fx.add(m); suls.push(m); }
// pabrik belerang: asap
const smokes = []; for (let i = 0; i < 9; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex('rgba(235,225,210,.7)', 'rgba(235,225,210,0)'), transparent: true, depthWrite: false, opacity: 0 })); s.userData = { ph: i / 9 }; wrap.add(s); smokes.push(s); }
const surf = new THREE.Group(); wrap.add(surf); const rippleM = [], steamS = [], stTex = radialTex('rgba(255,255,255,.65)', 'rgba(255,255,255,0)');
for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 48), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, clippingPlanes: [planeM], side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.userData = { ph: i / 7, x: CX + Math.sin(i * 2.1) * 2.2, z: CZ + Math.cos(i * 1.7) * 2.0 }; surf.add(m); rippleM.push(m); }
for (let i = 0; i < 16; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: stTex, transparent: true, depthWrite: false, opacity: 0 })); s.userData = { ph: i / 16, x: Math.sin(i * 2.9) * 3, z: Math.cos(i * 1.3) * 2.6, sp: .3 + (i % 4) * .05 }; surf.add(s); steamS.push(s); }
// angkot menuju kawah (s03): berjalan di jalan setapak dari bawah ke dek
const angkot = new THREE.Group(); { const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, clippingPlanes: [planeM], ...o }), add = (g, m, x, y, z) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; angkot.add(q); return q; };
  const OR = '#f26a21', BL = '#2f5fa8';
  add(new THREE.BoxGeometry(.64, .3, 1.35), M(OR), 0, .25, 0); add(new THREE.BoxGeometry(.62, .42, .42), M(OR), 0, .61, .46); add(new THREE.BoxGeometry(.64, .16, .1), M('#27323d'), 0, .68, .67); add(new THREE.BoxGeometry(.66, .05, 1.38), M(OR), 0, .92, -.02);
  for (const sx of [-.3, .3]) for (const z of [-.6, -.25, .1]) add(new THREE.BoxGeometry(.04, .42, .04), M(OR), sx, .68, z);
  for (const z of [-.45, -.05]) { add(new THREE.BoxGeometry(.5, .09, .3), M(BL), 0, .45, z); add(new THREE.BoxGeometry(.5, .26, .06), M(BL), 0, .6, z - .14); }
  for (const [x, z] of [[-.32, .4], [.32, .4], [-.32, -.4], [.32, -.4]]) { const w = add(new THREE.CylinderGeometry(.13, .13, .1, 12), M('#1d2430'), x, .13, z); w.rotation.z = Math.PI / 2; } angkot.scale.setScalar(1.2); wrap.add(angkot); }
const pathLen = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1])), pathTot = pathLen.reduce((a, b) => a + b, 0);
const carPos = t => pathAt(.84 * sm(cl((t - 4.9) / 3.9)));
function carSm(t, n = 4, st = .15) { let sx = 0, sz = 0, sy = 0, c = 0; for (let k = -n; k <= n; k++) { const [x, z] = carPos(t + k * st); sx += x; sz += z; sy += h(x, z); c++; } return [sx / c, sz / c, sy / c]; }
let lastHead = 0;
function pathAt(u) { let d = u * pathTot, i = 0; while (i < pathLen.length - 1 && d > pathLen[i]) { d -= pathLen[i]; i++; } const k = d / pathLen[i], a = PATH[i], b = PATH[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, b[0] - a[0], b[1] - a[1]]; }
// penumpang turun dari angkot: muncul (pop) lalu menyebar ke bibir kawah
const walkers = []; { const cols = ['#ff7a3d', '#4aa3df', '#f2c14e', '#e85a6b', '#49c6a5', '#8e6bd1', '#f6f1e7'], skin = new THREE.MeshStandardMaterial({ color: '#f1c9a0', roughness: .8, clippingPlanes: [planeM] });
  for (let i = 0; i < 7; i++) { const g = new THREE.Group(), body = new THREE.Mesh(new THREE.CapsuleGeometry(.09, .22, 4, 8), new THREE.MeshStandardMaterial({ color: cols[i], roughness: .8, clippingPlanes: [planeM] })), head = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), skin); body.position.y = .24; head.position.y = .5; g.add(body, head); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.visible = false; wrap.add(g);
    const a = (90 + (i % 2 ? 1 : -1) * (14 + i * 8)) * Math.PI / 180; walkers.push({ g, i, tx: CX + Math.cos(a) * 5.1, tz: CZ + Math.sin(a) * 5.1 }); } }
// ───── cahaya + latar
const key = new THREE.DirectionalLight('#fff0dc', 2.6); key.position.set(-14, 22, 18); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); key.shadow.bias = -.0006; key.shadow.normalBias = .03; sc.add(key);
sc.add(new THREE.HemisphereLight('#d7e6ff', '#8f7d62', .95)); const rim = new THREE.DirectionalLight('#a9c8ff', .7); rim.position.set(14, 10, -16); sc.add(rim);
const hot = new THREE.PointLight('#ff7a3d', 0, 18, 1.6); hot.position.set(CX, FLOOR_Y + 1.6, CZ + 1.5); sc.add(hot);
function bgCut() {
  const Wd = 512, Hh = 1024, b = document.createElement('canvas'); b.width = Wd; b.height = Hh; const x = b.getContext('2d'), g = x.createLinearGradient(0, 0, 0, Hh); [[0, '#0d1638'], [.5, '#14224d'], [1, '#2a1a45']].forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, Wd, Hh);
  const rg = x.createRadialGradient(256, 860, 10, 256, 860, 460); rg.addColorStop(0, 'rgba(255,122,61,.55)'); rg.addColorStop(.5, 'rgba(255,90,60,.2)'); rg.addColorStop(1, 'rgba(255,90,60,0)'); x.fillStyle = rg; x.fillRect(0, 0, Wd, Hh);
  x.fillStyle = 'rgba(190,180,255,.10)'; for (let yy = 20; yy < Hh; yy += 36) for (let xx = 20 + (((yy - 20) / 36) % 2) * 18; xx < Wd; xx += 36) { x.beginPath(); x.arc(xx, yy, 1.7, 0, 7); x.fill(); }
  const im = x.getImageData(0, 0, Wd, Hh), d = im.data; let s0 = 1234567; const r = () => { s0 = (s0 * 1664525 + 1013904223) >>> 0; return s0 / 4294967296; }; for (let i = 0; i < d.length; i += 4) { const n = (r() - .5) * 255 * .05; d[i] += n; d[i + 1] += n; d[i + 2] += n; } x.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(b); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const BG_ROOM = TH.bg.room(), BG_CUT = bgCut(), bgC = document.createElement('canvas'); bgC.width = 512; bgC.height = 1024; const bgX = bgC.getContext('2d'), bgT = new THREE.CanvasTexture(bgC); bgT.colorSpace = THREE.SRGBColorSpace; let lastBg = -1;
function mixBg(p) { if (Math.abs(p - lastBg) < 1e-4) return; lastBg = p; bgX.globalAlpha = 1; bgX.drawImage(BG_ROOM.image, 0, 0, 512, 1024); bgX.globalAlpha = p; bgX.drawImage(BG_CUT.image, 0, 0, 512, 1024); bgX.globalAlpha = 1; bgT.needsUpdate = true; }
const TILT = [[0, 5, .5], [2.4, 5, .5], [4.9, 2, .56], [11.3, 2, .56], [12.9, 3, .5], [39.2, 3, .5], [40.7, 1.5, .52], [50.3, 1.5, .5], [53, 5, .52], [54.75, 5, .52]];
function tiltAt(t) { let i = 0; while (i < TILT.length - 2 && t >= TILT[i + 1][0]) i++; const [t0, s0, c0] = TILT[i], [t1, s1, c1] = TILT[i + 1], p = sm((t - t0) / (t1 - t0)); return [lerp(s0, s1, p), lerp(c0, c1, p)]; }
// ───── kamera
const cam = new THREE.OrthographicCamera(-10, 10, 10, -10, 5, 220), fy0 = kw.facY;
function setCam({ tx, ty, tz, vw, az, el, fy }, YS, DIST = 90) {
  const VH = vw * H / W, a = az * Math.PI / 180, e = el * Math.PI / 180, y = ty * YS; cam.left = -vw / 2; cam.right = vw / 2; cam.top = VH * fy; cam.bottom = -VH * (1 - fy); cam.updateProjectionMatrix();
  cam.position.set(tx + DIST * Math.cos(e) * Math.sin(a), y + DIST * Math.sin(e), tz + DIST * Math.cos(e) * Math.cos(a)); cam.lookAt(tx, y, tz); cam.updateMatrixWorld();
}
const K = (tx, ty, tz, vw, az, el, fy) => ({ tx, ty, tz, vw, az, el, fy });
const W0 = K(0, 2.2, 0, 38, 45, 58, .46), W1 = K(0, 2.2, 0, 36.5, 45, 58, .46), C0 = K(CX + .1, 4.1, CZ + .5, 11.2, 40, 50, .47), C1 = K(CX + .1, 4.1, CZ + .5, 10.4, 38, 48, .47);
const X0 = K(CX + .8, 2.6, CZ, 18, 14, 15, .47), X0b = K(CX + .4, 1.4, CZ, 14.5, 14, 14, .47), X1 = K(CX + .5, 3.2, CZ, 14.5, 14, 15, .47), X2 = K(CX + .6, 3.9, CZ, 14, 14, 15, .45), X3 = K(CX + .6, 4.3, CZ, 12, 14, 15, .40), X4 = K(CX + .4, 4.1, CZ, 9.5, 14, 15, .42), X5 = K(CX + .5, 4.1, CZ, 11, 14, 24, .42);
const C2 = K(CX, 4.3, CZ, 14.5, 72, 40, .46), C3 = K(CX, 4.6, CZ, 13, 100, 30, .46), C4 = K(CX + .2, 4.3, CZ + .2, 8.5, 58, 22, .46), C5 = K(CX + .3, 4.1, CZ, 8.5, 28, 13, .45);
const F0 = K(FAC[0], fy0 + .9, FAC[1], 10.5, 45, 30, .40), T0 = K(-1.8, 4.3, 1.4, 11, 44, 30, .27);
const KEYS = [[0, W0], [2.6, W1], [4.9, C0], [9.8, C4], [11.3, C5], [12.9, X0], [15.4, X0b], [18.7, X1], [21.0, X2], [23.2, X2], [24.5, X3], [29.3, X3], [31.4, X4], [34.9, X4], [36.0, X5], [39.2, X5], [40.7, F0], [44.2, F0], [45.4, T0], [50.3, T0], [53.0, W0], [DUR, W0]];
function camAt(t) {
  let i = 0; while (i < KEYS.length - 2 && t >= KEYS[i + 1][0]) i++; let [t0, a] = KEYS[i]; const [t1, b] = KEYS[i + 1]; if (i === 1) t0 = 2.67;
  const lin = (t - t0) / (t1 - t0), p = (t0 >= 4.9 && t1 <= 11.3) ? .5 * cl(lin) + .5 * sm(lin) : sm(lin), o = {}; for (const k in a) o[k] = lerp(a[k], b[k], p);
  const wf = seg(t, 5.0, 5.8) * (1 - seg(t, 10.0, 10.9)); if (wf > 0) { const [cx0, cz0, cy0] = carSm(t, 6, .15), dk = seg(t, 8.9, 10.0), px = lerp(cx0, -1.4, dk), pz = lerp(cz0, 2.6, dk), f = K(px, cy0 + .4, pz, lerp(7, 9, dk), 38 + 6 * Math.sin(t * .5), 26, .5); for (const k in o) o[k] = lerp(o[k], f[k], wf); }
  return o;
}
// ───── pos-proses
const post = makeAO(rd, sc, cam, W, H, { ao: Q.get('ao') !== '0', radius: .6, thickness: 2, scale: 1.2, hide: [kw.mist, ...smokes, ...steamS] });
const cutAt = t => seg(t, 11.3, 12.9) - seg(t, 39.0, 40.4);
const TINT = [[0, '#3f9fe6', 0], [35.0, '#3f9fe6', 0], [35.8, '#3f9fe6', .82], [36.8, '#3f9fe6', .82], [37.4, '#eafff0', .7], [38.0, '#eafff0', .7], [38.6, '#9a7448', .88], [39.0, '#9a7448', .88], [39.5, '#9a7448', 0], [DUR, '#9a7448', 0]];
function tintAt(t) { let i = 0; while (i < TINT.length - 2 && t >= TINT[i + 1][0]) i++; const [t0, c0, a0] = TINT[i], [t1, c1, a1] = TINT[i + 1], p = sm((t - t0) / (t1 - t0)); return [new THREE.Color(c0).lerp(new THREE.Color(c1), p), lerp(a0, a1, p)]; }
const gasAt = t => t < 12.8 ? 0 : t < 15.2 ? .35 * seg(t, 12.8, 13.8) : t < 18.9 ? lerp(.35, 1, seg(t, 15.2, 16.4)) : t < 23.2 ? lerp(1, .8, seg(t, 18.9, 23)) : t < 29.3 ? .7 : t < 35 ? .45 : t < 39 ? .3 : 0;
const bubbleY = (k, Y0 = -1.55) => lerp(Y0, LAKE_Y, k);
let SC_ = { camera: null };
function onFrame(t) {
  const cutP = cutAt(t), YS = lerp(1, 1.25, cutP); wrap.scale.y = YS;
  const c = camAt(t); setCam(c, YS); SC_.camera = c;
  const cutOn = cutP > .001, zc = lerp(HALF + .36, CZ, cutP); planeM.constant = cutOn ? zc : 1e4; sec.update(zc); sec.mesh.visible = sec.water.visible = cutOn; fx.visible = cutP > .92;
  const bgP = seg(cutP, .15, .7); mixBg(bgP); sc.background = bgT;
  if (post.gtao) post.gtao.enabled = !cutOn; { const [ts, tc] = tiltAt(t); post.tilt.str.value = ts; post.tilt.center.value = tc; post.tilt.width.value = .3; post.tilt.haze.value = .1; post.tilt.hazeCol.value.set(bgP > .5 ? '#1a2350' : '#f0dcc4'); }
  kw.tickMist(t); kw.mist.visible = cutP < .5; kw.mist.children.forEach(m => m.material.opacity *= (1 - seg(cutP, .1, .5)) * (1 + .5 * seg(t, 48.3, 49.6) * (1 - seg(t, 50.2, 50.6))));
  kw.sulfur.children.forEach((s, i) => { s.position.y = LAKE_Y + .03 + Math.sin(t * .8 + i) * .008; });
  // cahaya panas di kawah (s03 "masih menyimpan panas")
  hot.intensity = 16 * seg(t, 8.4, 10.0) * (1 - seg(t, 11.5, 12.6));
  // warna air
  const [tc, ta] = tintAt(t); tintM.color.copy(tc); tintM.opacity = ta; sec.water.material.color.copy(tc); sec.water.material.opacity = ta;
  // gas
  const gI = gasAt(t), nOn = Math.floor(NB * gI); bubs.forEach((m, i) => { const u = m.userData; if (i >= nOn) { m.visible = false; return; } const k = (t * u.sp * .5 + u.ph) % 1, y = bubbleY(k), inCh = y < sec.floor, wob = Math.sin(k * 16 + u.wob) * (inCh ? .09 : .28);
    const chx = CX + Math.sin(y * 2.3) * .16 + (inCh ? u.dx * .1 : u.dx * (.15 + (y - sec.floor) / (LAKE_Y - sec.floor) * 1.0)); m.position.set(chx + wob * .4, y, CZ + .07); const pop = k > .96 ? 1 + (k - .96) * 25 : 1; m.scale.setScalar(u.rad * (.6 + .5 * k) * pop * (.8 + .4 * gI)); m.visible = true; });
  vaps.forEach(s => { const u = s.userData, k = (t * u.sp + u.ph) % 1; s.position.set(CX + u.x * (.6 + k * .4), LAKE_Y + .1 + k * 1.5, CZ + .1); s.scale.setScalar(.7 + k * 1.6); s.material.opacity = Math.sin(Math.PI * k) * .6 * cl(gI * 1.3) * (cutOn ? 1 : 0); s.visible = s.material.opacity > .02; });
  glow.material.opacity = .45 + .2 * Math.sin(t * 3.1) * (.4 + gI * .6) + .12 * gI; glow.scale.setScalar(1 + .06 * Math.sin(t * 2.3));
  { const [px, pz] = carSm(t, 2, .15), tc = Math.min(t, 8.3), q0 = carSm(tc - .4, 2, .15), q1 = carSm(tc + .4, 2, .15), mv = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]); if (mv > 1e-3) lastHead = Math.atan2(q1[0] - q0[0], q1[1] - q0[1]); angkot.visible = t > 4.6 && cutP < .9; angkot.position.set(px, h(px, pz) + .02, pz); angkot.rotation.y = lastHead; }
  { const [cx0, cz0] = carPos(t); walkers.forEach(w => { const t0 = 8.9 + w.i * .13, k = cl((t - t0) / 1.5), e = sm(k), x = lerp(cx0 + (w.i - 3) * .06, w.tx, e), z = lerp(cz0 + .1, w.tz, e); w.g.visible = t > t0 && cutP < .9; w.g.position.set(x, h(x, z) + .02 + (k > 0 && k < 1 ? Math.abs(Math.sin(t * 10 + w.i)) * .05 : 0), z); w.g.scale.setScalar(1.5 * eoB(cl((t - t0) / .3))); }); }
  // s03: riak dan uap panas di permukaan danau sebelum potong
  { const sA = seg(t, 7.4, 8.4) * (1 - seg(cutP, .05, .4)); surf.visible = sA > .01;
    rippleM.forEach(m => { const u = m.userData, k = (t * .6 + u.ph) % 1; m.position.set(u.x, LAKE_Y + .04, u.z); m.scale.setScalar(.25 + k * 1.7); m.material.opacity = Math.sin(Math.PI * k) * .75 * sA; });
    steamS.forEach(s => { const u = s.userData, k = (t * u.sp + u.ph) % 1; s.position.set(CX + u.x * (.5 + .5 * k), LAKE_Y + .2 + k * 2.8, CZ + u.z * .8); s.scale.setScalar(.8 + k * 2.2); s.material.opacity = Math.sin(Math.PI * k) * .45 * sA * seg(t, 8.2, 9.4); s.visible = s.material.opacity > .02; }); }
  // butiran belerang di dalam air (s08)
  const sP = seg(t, 30.4, 31.8) * (1 - seg(t, 39.0, 39.3)); suls.forEach((m, i) => { const u = m.userData; m.visible = sP > .02 && cutOn; m.position.set(u.x + Math.sin(t * .6 + u.ph) * .12, u.y + Math.sin(t * .8 + u.ph * 2) * .1, CZ + .06); m.scale.setScalar(u.rad * eoB(sP) * 1.3); });
  // pabrik belerang
  const fP = eoB(seg(t, 39.9, 40.6)) * (1 - seg(t, 44.1, 44.5)); kw.factory.visible = fP > .01; kw.factory.scale.setScalar(Math.max(.001, fP * .92)); kw.factory.updateMatrixWorld(true); const chp = new THREE.Vector3(); kw.chim.getWorldPosition(chp);
  smokes.forEach(s => { const u = s.userData, k = (t * .25 + u.ph) % 1, fx0 = kw.factory.position, a = -.5; s.position.set(chp.x + Math.sin(k * 5 + u.ph * 9) * .15, chp.y + .3 + k * 2.2, chp.z); s.scale.setScalar(.7 + k * 1.7); s.material.opacity = Math.sin(Math.PI * k) * .55 * fP; s.visible = s.material.opacity > .02; });
}
st.use({ cam, post, onFrame });
// ───── HUD
const TRAIL = ['Jawa Barat', 'Ciwidey', 'Kawah Putih', 'Danau'];
const P3 = (x, y, z) => { const v = project(cam, W, H, new THREE.Vector3(x, y * wrap.scale.y, z)); return v; };
const SANS = 'InterX, Inter, sans-serif', PAL = TH.pal;
function trailIdx(t) { return t < 2.67 ? 0 : t < 4.9 ? 1 : t < 12.2 ? 2 : t < 39.4 ? 3 : t < 50.4 ? 2 : 0; }
function icon(x, kind, cx, cy, s) {
  x.save(); x.translate(cx, cy); x.scale(s, s); x.lineJoin = 'round'; x.lineCap = 'round'; x.lineWidth = 5; x.strokeStyle = PAL.ink;
  if (kind === 'mask') { x.strokeStyle = '#fff'; x.lineWidth = 6; x.beginPath(); x.moveTo(-34, -6); x.quadraticCurveTo(-52, -6, -50, 12); x.moveTo(34, -6); x.quadraticCurveTo(52, -6, 50, 12); x.stroke(); x.strokeStyle = PAL.ink; x.lineWidth = 5; x.fillStyle = '#8fd0f0'; x.beginPath(); x.roundRect(-36, -20, 72, 46, 14); x.fill(); x.stroke(); x.lineWidth = 3; for (const yy of [-8, 2, 12]) { x.beginPath(); x.moveTo(-26, yy); x.lineTo(26, yy); x.stroke(); } }
  else if (kind === 'clock') { x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, 34, 0, 7); x.fill(); x.stroke(); x.strokeStyle = PAL.orange; x.lineWidth = 8; x.beginPath(); x.arc(0, 0, 24, -1.57, 1.0); x.stroke(); x.strokeStyle = PAL.ink; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -20); x.moveTo(0, 0); x.lineTo(14, 8); x.stroke(); }
  else { x.fillStyle = '#b9c7d6'; x.beginPath(); x.arc(-16, 0, 18, 0, 7); x.arc(6, -10, 22, 0, 7); x.arc(26, 2, 16, 0, 7); x.fill(); x.fillRect(-20, 0, 48, 18); x.beginPath(); x.roundRect(-34, 0, 76, 18, 9); x.fill(); x.strokeStyle = '#4aa3df'; x.lineWidth = 6; for (const xx of [-16, 2, 20]) { x.beginPath(); x.moveTo(xx, 26); x.lineTo(xx - 6, 40); x.stroke(); } }
  x.restore();
}
function tipCard(x, i, text, kind, t0, t) {
  const a = cl((t - t0) / .15), pop = eoB((t - t0) / .35); if (a <= 0) return; const w = 800, hh = 122, X = 54, Y = 1056 + i * (hh + 12); x.save(); x.globalAlpha = a; x.translate(X + w / 2, Y + hh / 2); x.scale(.9 + .1 * pop, .9 + .1 * pop); x.translate(-(X + w / 2), -(Y + hh / 2));
  x.shadowColor = 'rgba(20,25,40,.4)'; x.shadowBlur = 20; x.shadowOffsetY = 7; x.beginPath(); x.roundRect(X, Y, w, hh, 22); x.fillStyle = PAL.paper; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 3; x.strokeStyle = PAL.ink; x.stroke();
  x.beginPath(); x.arc(X + 50, Y + hh / 2, 26, 0, 7); x.fillStyle = PAL.orange; x.fill(); x.lineWidth = 3; x.stroke(); x.fillStyle = PAL.paper; x.font = '900 32px ' + SANS; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i + 1), X + 50, Y + hh / 2 + 2);
  icon(x, kind, X + 140, Y + hh / 2, .72); x.textAlign = 'left'; x.fillStyle = PAL.ink; x.font = '800 36px ' + SANS; const words = text.split(' '), lines = [''], maxW = 540; x.textBaseline = 'alphabetic';
  words.forEach(wd => { const t2 = (lines[lines.length - 1] + ' ' + wd).trim(); if (x.measureText(t2).width > maxW) lines.push(wd); else lines[lines.length - 1] = t2; }); lines.forEach((ln, k) => x.fillText(ln, X + 205, Y + hh / 2 + 12 - (lines.length - 1) * 21 + k * 44)); x.restore();
}
const HOOK = { kicker: 'KENAPA', title: ['KAWAH', 'PUTIH'], ribbon: 'bisa berubah warna?', times: [.76, 1.04, 1.38], tOut: 2.75, outDur: .45, style: Q.get('hook') || 'B' };
function drawHUD(t, hx) {
  hx.clearRect(0, 0, W, H); const c = SC_.camera, zoom = Math.max(1, Math.round(41 / c.vw)), idx = trailIdx(t);
  // sepia singkat (s10)
  const sp = seg(t, 39.6, 40.2) * (1 - seg(t, 44.0, 44.5)); if (sp > .01) { hx.save(); hx.globalAlpha = sp * .34; hx.fillStyle = '#8a5a2a'; hx.fillRect(0, 0, W, H); const g = hx.createRadialGradient(W / 2, H * .45, 300, W / 2, H * .45, 1150); g.addColorStop(0, 'rgba(40,20,0,0)'); g.addColorStop(1, 'rgba(40,20,0,.75)'); hx.globalAlpha = sp * .8; hx.fillStyle = g; hx.fillRect(0, 0, W, H); hx.restore(); }
  TH.zoom(hx, { zoom, trail: TRAIL, idx, crumb: [TRAIL[0], TRAIL[idx]] }, Math.min(t, 1) + 1);
  // cincin penanda danau (s01-s02)
  if (t < 5.0) { const a = cl((t - 2.4) / .6) * (1 - seg(t, 4.4, 4.9)), ctr = P3(CX, LAKE_Y, CZ), px = P3(CX + 3.9, LAKE_Y, CZ), pz = P3(CX, LAKE_Y, CZ + 3.9), rx = Math.hypot(px[0] - ctr[0], px[1] - ctr[1]) + 18, rz = Math.hypot(pz[0] - ctr[0], pz[1] - ctr[1]) + 18, pulse = 1 + .05 * Math.sin(t * 5);
    hx.save(); hx.globalAlpha = a; hx.translate(ctr[0], ctr[1]); hx.rotate(.0); hx.setLineDash([22, 14]); hx.lineDashOffset = -t * 40; hx.lineWidth = 9; hx.strokeStyle = PAL.paper; hx.beginPath(); hx.ellipse(0, 0, rx * pulse, rz * pulse * .98, 0, 0, 7); hx.stroke(); hx.lineWidth = 4.5; hx.strokeStyle = PAL.orange; hx.stroke(); hx.setLineDash([]); hx.restore();
    const pw = 250, X = ctr[0] - pw / 2, Y = ctr[1] - rz - 70; hx.save(); hx.globalAlpha = a * cl((t - 2.7) / .3); hx.shadowColor = 'rgba(20,25,40,.35)'; hx.shadowBlur = 12; hx.shadowOffsetY = 4; hx.beginPath(); hx.roundRect(X, Y, pw, 56, 28); hx.fillStyle = PAL.paper; hx.fill(); hx.shadowColor = 'transparent'; hx.lineWidth = 3; hx.strokeStyle = PAL.ink; hx.stroke(); hx.fillStyle = PAL.ink; hx.font = '800 30px ' + SANS; hx.textAlign = 'center'; hx.textBaseline = 'middle'; hx.fillText('Air danau', ctr[0], Y + 29); hx.restore(); }
  // label cutaway
  const LB = [
    { title: 'Masih menyimpan panas', sub: 'dapur magma di bawah danau', t0: 9.2, t1: 11.2, an: [CX + .3, LAKE_Y, CZ], bx: 60, uy: 1150, at: 'r' },
    { n: 1, t0: 12.9, t1: 18.9, title: 'Dapur magma', sub: 'sumber panas di bawah gunung', an: [CX - 1.6, -2.0, CZ], bx: 54, uy: 1330, at: 'r' },
    { n: 2, t0: 14.2, t1: 19.4, title: 'Jalur gas belerang', sub: 'dari perut gunung ke dasar danau', an: [CX, .2, CZ], bx: 1026, uy: 1060, at: 'l', right: true },
    { n: 3, t0: 21.7, t1: 23.9, title: 'Air asam', sub: 'danau kawah, pH sangat rendah', an: [CX + 2.2, LAKE_Y - .4, CZ], bx: 560, uy: 560, at: 'l' },
    { title: 'Butiran belerang', sub: 'mengapung di dalam air', t0: 30.5, t1: 34.8, an: [CX + .9, LAKE_Y - .5, CZ], bx: 560, uy: 700, at: 'l' },
  ];
  for (const L of LB) if (t >= L.t0 && t < L.t1) { const an = P3(L.an[0], L.an[1], L.an[2]), SCL = .82, w0 = TH.measure(L.title, L.sub) || 470, ww = w0 * SCL, X = L.right ? 1026 - ww : Math.min(L.bx, 1026 - ww); hx.save(); hx.globalAlpha = cl((L.t1 - t) / .3); TH.label(hx, { ax: an[0], ay: an[1], bx: X, uy: L.uy, attach: L.at, title: L.title, sub: L.sub, num: L.n, w: w0, scale: SCL }, t - L.t0); hx.restore(); }
  // stempel pH (s07)
  if (t >= 24.65 && t < 29.35) { hx.save(); hx.globalAlpha = cl((29.35 - t) / .3); TH.fact(hx, { top: 'pH', big: '< 0,5', small: '', sub: 'air biasa: pH 7', src: 'Sumber: Sriwana dkk. 2000, J. Volcanol. Geotherm. Res.', cx: 700, cy: 470, r: 190, srcX: 620, srcY: 720 }, t - 24.65); hx.restore(); }
  // lencana warna air (s09)
  if (t >= 35.2 && t < 39.2) { const a = cl((t - 35.2) / .3) * cl((39.2 - t) / .3), cols = ['#4fb0ee', '#cfeee0', '#a07c4e'], on = t < 37.0 ? 0 : t < 38.3 ? 1 : 2, X = 540, Y = 1270; hx.save(); hx.globalAlpha = a; hx.shadowColor = 'rgba(20,25,40,.4)'; hx.shadowBlur = 14; hx.shadowOffsetY = 5; hx.beginPath(); hx.roundRect(X - 210, Y - 46, 420, 92, 46); hx.fillStyle = PAL.paper; hx.fill(); hx.shadowColor = 'transparent'; hx.lineWidth = 3; hx.strokeStyle = PAL.ink; hx.stroke();
    cols.forEach((cc, i) => { const cxx = X - 120 + i * 120, r = i === on ? 28 : 20; hx.beginPath(); hx.arc(cxx, Y, r, 0, 7); hx.fillStyle = cc; hx.fill(); hx.lineWidth = 3; hx.strokeStyle = PAL.ink; hx.stroke(); if (i < 2) { hx.beginPath(); hx.moveTo(cxx + 38, Y); hx.lineTo(cxx + 82, Y); hx.lineWidth = 3; hx.stroke(); } }); hx.restore(); }
  // pita Zaman Belanda (s10)
  if (t >= 42.2 && t < 44.4) { const a = cl((t - 42.2) / .25) * cl((44.4 - t) / .25), pop = eoB((t - 42.2) / .4); hx.save(); hx.globalAlpha = a; hx.translate(660, 450); hx.rotate(-.05); hx.scale(.85 + .15 * pop, .85 + .15 * pop); hx.shadowColor = 'rgba(20,25,40,.45)'; hx.shadowBlur = 18; hx.shadowOffsetY = 8; hx.beginPath(); hx.roundRect(-290, -70, 580, 140, 14); hx.fillStyle = PAL.paper; hx.fill(); hx.shadowColor = 'transparent'; hx.lineWidth = 4; hx.strokeStyle = PAL.ink; hx.stroke(); hx.fillStyle = PAL.orange; hx.fillRect(-290, -70, 18, 140);
    hx.textAlign = 'center'; hx.textBaseline = 'alphabetic'; hx.fillStyle = PAL.ink; hx.font = '900 56px ' + SANS; hx.fillText('ZAMAN BELANDA', 10, 8); hx.fillStyle = PAL.mute; hx.font = '600 28px ' + SANS; hx.fillText('pabrik belerang di Kawah Putih', 10, 50); hx.restore(); }
  // tips (s11)
  if (t >= 44.6 && t < 50.45) { const hide = 1 - seg(t, 50.2, 50.45); hx.save(); hx.globalAlpha = hide; tipCard(hx, 0, 'Pakai masker', 'mask', 44.6, t); tipCard(hx, 1, 'Jangan lama-lama di tepi kawah', 'clock', 46.5, t); tipCard(hx, 2, 'Hindari saat hujan dan berkabut', 'rain', 48.4, t); hx.restore(); }
  // ajakan komentar (s12)
  if (t >= 53.5) { const pop = eoB((t - 53.5) / .4), X = 540, Y = 1230; hx.save(); hx.translate(X, Y); hx.scale(pop, pop); hx.shadowColor = 'rgba(20,25,40,.4)'; hx.shadowBlur = 16; hx.shadowOffsetY = 6; hx.beginPath(); hx.roundRect(-90, -56, 180, 112, 34); hx.moveTo(-40, 54); hx.lineTo(-62, 92); hx.lineTo(-8, 56); hx.fillStyle = PAL.paper; hx.fill(); hx.shadowColor = 'transparent'; hx.lineWidth = 4; hx.strokeStyle = PAL.ink; hx.stroke(); for (let i = -1; i <= 1; i++) { hx.beginPath(); hx.arc(i * 42, 0, 11 + 3 * Math.sin(t * 6 + i), 0, 7); hx.fillStyle = PAL.orange; hx.fill(); } hx.restore(); }
  // judul hook s01 (menggantikan caption bawah s01)
  if (t < 3.3) TH.hookTitle(hx, HOOK, t);
  // caption
  for (const ph of CAPTIONS) if (ph.t0 > .5 && t >= ph.t0 && t < ph.t1) { const a = cl((ph.t1 - t) / .12); hx.save(); hx.globalAlpha = a; TH.caption(hx, ph.words.map(q => ({ ...q, t: q.t - ph.t0 })), t - ph.t0, { y: 1500, cx: 500, maxW: 860 }); hx.restore(); }
}
st.start({ draw: drawHUD });

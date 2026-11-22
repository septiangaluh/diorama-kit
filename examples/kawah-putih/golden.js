// Kawah Putih Ciwidey, frame emas. scene=world|close|cut|stamp, hud=a|b|c|d. Tema 'bongkar'.
import { createStage, THREE, lerp } from './engine/stage.js';
import { makeAO } from './engine/post.js';
import { getTheme } from './engine/theme.js';
import { makeDust } from './engine/anim.js';
import { project } from './engine/camera.js';
import { buildKawah, buildSection, h, CX, CZ, LAKE_Y } from './world.js';
const st = createStage(), { W, H, Q, rd, sc } = st, SCENE = st.scene || 'world', TH = getTheme(Q.get('theme') || 'bongkar'), CUT = SCENE === 'cut' || SCENE === 'stamp';
rd.toneMappingExposure = .92;
const YS = CUT ? 1.7 : 1, wrap = new THREE.Group(); wrap.scale.y = YS; sc.add(wrap);
const kw = buildKawah(); wrap.add(kw.group);
const cam = new THREE.OrthographicCamera(-10, 10, 10, -10, 5, 200);
function setCam({ target, vw, az, el, fy = .45, DIST = 80 }) {
  const VH = vw * H / W, a = az * Math.PI / 180, e = el * Math.PI / 180; cam.left = -vw / 2; cam.right = vw / 2; cam.top = VH * fy; cam.bottom = -VH * (1 - fy); cam.updateProjectionMatrix();
  cam.position.set(target[0] + DIST * Math.cos(e) * Math.sin(a), target[1] + DIST * Math.sin(e), target[2] + DIST * Math.cos(e) * Math.cos(a)); cam.lookAt(target[0], target[1], target[2]); cam.updateMatrixWorld();
}
// cahaya
const key = new THREE.DirectionalLight('#fff0dc', 2.6); key.position.set(-14, 22, 18); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); key.shadow.bias = -.0006; key.shadow.normalBias = .03; sc.add(key);
sc.add(new THREE.HemisphereLight('#d7e6ff', '#8f7d62', .95)); const rim = new THREE.DirectionalLight('#a9c8ff', .7); rim.position.set(14, 10, -16); sc.add(rim);
// latar
function bgCut() {
  const Wd = 512, Hh = 1024, b = document.createElement('canvas'); b.width = Wd; b.height = Hh; const x = b.getContext('2d'), g = x.createLinearGradient(0, 0, 0, Hh); [[0, '#0d1638'], [.5, '#14224d'], [1, '#2a1a45']].forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, Wd, Hh);
  const rg = x.createRadialGradient(256, 860, 10, 256, 860, 460); rg.addColorStop(0, 'rgba(255,122,61,.55)'); rg.addColorStop(.5, 'rgba(255,90,60,.2)'); rg.addColorStop(1, 'rgba(255,90,60,0)'); x.fillStyle = rg; x.fillRect(0, 0, Wd, Hh);
  x.fillStyle = 'rgba(190,180,255,.10)'; for (let yy = 20; yy < Hh; yy += 36) for (let xx = 20 + (((yy - 20) / 36) % 2) * 18; xx < Wd; xx += 36) { x.beginPath(); x.arc(xx, yy, 1.7, 0, 7); x.fill(); }
  const im = x.getImageData(0, 0, Wd, Hh), d = im.data; let s0 = 1234567; const r = () => { s0 = (s0 * 1664525 + 1013904223) >>> 0; return s0 / 4294967296; }; for (let i = 0; i < d.length; i += 4) { const n = (r() - .5) * 255 * .05; d[i] += n; d[i + 1] += n; d[i + 2] += n; } x.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(b); t.colorSpace = THREE.SRGBColorSpace; return t;
}
sc.background = SCENE === 'world' ? TH.bg.room() : (CUT ? bgCut() : TH.bg.close());
// penampang
let sec = null, fx = null;
if (CUT) {
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, -1), CZ * -1 * -1); plane.constant = CZ * -1;   // simpan z <= CZ
  plane.normal.set(0, 0, -1); plane.constant = CZ;                                                   // -z + CZ >= 0  <=>  z <= CZ
  kw.group.traverse(o => { if (o.isMesh) { [].concat(o.material).forEach(m => { m.clippingPlanes = [plane]; m.clipShadows = true; }); } });
  sec = buildSection(); wrap.add(sec.mesh); kw.mist.visible = false; kw.shadow.visible = true;
  fx = new THREE.Group(); wrap.add(fx);
  const bm = new THREE.MeshBasicMaterial({ color: '#fff6c8', transparent: true, opacity: .9 }), gm = new THREE.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: .8 });
  fx.bubbles = []; for (let i = 0; i < 26; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.08 + (i % 4) * .035, 10, 8), i % 3 ? bm : gm); b.userData = { ph: i / 26, dx: Math.sin(i * 2.1) * .18, sp: .35 + (i % 5) * .05 }; fx.add(b); fx.bubbles.push(b); }
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(10, 7), new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 4, 128, 128, 128); g.addColorStop(0, 'rgba(255,190,80,.9)'); g.addColorStop(.4, 'rgba(255,100,40,.45)'); g.addColorStop(1, 'rgba(255,60,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .6 }));
  glow.position.set(CX, -1.6, CZ + .04); fx.add(glow);
}
const dust = makeDust(sc, { n: 110, box: [30, 16, 20], center: [0, 3, 0], size: .12, color: SCENE === 'world' ? '#ffffff' : '#d6c8ff', opacity: SCENE === 'world' ? .0 : .45, speed: .1 });
// kamera per adegan
const POSE = {
  world: { target: [0, .6, 0], vw: 41, az: 45, el: 33, fy: .45 },
  close: { target: [CX, 1.6, CZ + .5], vw: 13, az: 36, el: 40, fy: .45 },
  cut: { target: [CX + 1.0, .9 * YS, CZ], vw: 18, az: 14, el: 15, fy: .47 },
  stamp: { target: [CX + .6, 1.6 * YS, CZ], vw: 12, az: 14, el: 15, fy: .40 },
}[SCENE];
setCam(POSE);
const post = makeAO(rd, sc, cam, W, H, { ao: Q.get('ao') !== '0' && !CUT, radius: .6, thickness: 2, scale: 1.2, hide: [kw.mist] });
post.tilt.str.value = SCENE === 'world' ? 9 : 4; post.tilt.center.value = SCENE === 'world' ? .55 : .48; post.tilt.hazeCol.value.set(SCENE === 'world' ? '#f0dcc4' : '#1a2350');
function onFrame(t) {
  kw.tickMist(t); dust.update(t); kw.sulfur.children.forEach((s, i) => { s.position.y = LAKE_Y + .03 + Math.sin(t * .8 + i) * .008; });
  if (fx) fx.bubbles.forEach(b => { const u = b.userData, k = (t * u.sp * .5 + u.ph) % 1, y = -1.0 + k * (LAKE_Y + .1 - -1.0); b.position.set(CX + u.dx * (.4 + k) + Math.sin(k * 14 + u.ph * 9) * .05, y, CZ + .08); b.scale.set(1.3 + k * .6, (1.3 + k * .6) / YS, 1.3 + k * .6); });
}
st.use({ cam, post, onFrame });
// HUD
const TRAIL = ['Jawa Barat', 'Ciwidey', 'Kawah Putih', 'Danau'];
const WORDS = {
  a: [['Kenapa', 0], ['air', .2], ['Kawah', .4, 1], ['Putih', .6, 1], ['bisa', .9, 0, 1], ['berubah', 1.1], ['warna?', 1.3, 1]],
  b: [['Kawah', 0, 1], ['Putih', .2, 1], ['ada', .5, 0, 1], ['di', .7], ['Gunung', .9], ['Patuha,', 1.1], ['Ciwidey.', 1.4]],
  c: [['Kita', 0], ['potong', .2, 1], ['ke', .5], ['bawah.', .7, 1], ['Di', 1.0, 0, 1], ['dasar', 1.2], ['danau,', 1.4], ['ada', 1.6], ['jalur', 1.8, 1], ['gas.', 2.0, 1]],
  d: [['Peneliti', 0], ['pernah', .3], ['mengukur', .6], ['pH-nya', .9, 1], ['di', 1.2, 0, 1], ['bawah', 1.4], ['nol', 1.6], ['koma', 1.8], ['lima.', 2.0, 1]],
};
const ZOOM = { a: [1, 0], b: [8, 2], c: [6, 3], d: [12, 3] };
const toW = a => a.map(([w, t, key, nl]) => ({ w, t, key: !!key, nl: !!nl }));
const P3 = (x, y, z) => { const v = project(cam, W, H, new THREE.Vector3(x, y, z)); return v; };
function drawHUD(t, hx) {
  hx.clearRect(0, 0, W, H); const k = HS(); const tt = 2.4; if (!k) return;
  const [z, idx] = ZOOM[k]; TH.zoom(hx, { zoom: z, trail: TRAIL, idx, crumb: [TRAIL[0], TRAIL[idx]] }, tt);
  TH.caption(hx, toW(WORDS[k]), 2.6, { y: k === 'a' || k === 'b' ? 1500 : 1500, cx: 500, maxW: 860 });
  if (k === 'c') {
    const A = [['Air asam', 'danau kawah, pH sangat rendah', P3(CX + 2.2, (LAKE_Y - .4) * YS, CZ), 2], ['Jalur gas belerang', 'dari perut gunung ke dasar danau', P3(CX, -.35 * YS, CZ), 3], ['Dapur magma', 'sumber panas di bawah gunung', P3(CX - 1.6, -2.0 * YS, CZ), 1]];
    const pos = [[560, 560], [0, 1060], [54, 1330]];
    A.forEach(([title, sub, an, n], i) => { const w = TH.measure(title, sub); const [bx, uy] = pos[i], SCL = .82, ww = (w || 470) * SCL, X = i === 1 ? 1026 - ww : i === 2 ? 54 : Math.min(bx, 1026 - ww); TH.label(hx, { ax: an[0], ay: an[1], bx: X, uy, attach: i === 2 ? 'r' : 'l', title, sub, num: i === 0 ? 3 : i === 1 ? 2 : 1, w: w || undefined, scale: SCL }, tt); });
  }
  if (k === 'd') TH.fact(hx, { top: 'pH', big: '< 0,5', small: '', sub: 'air biasa: pH 7', src: 'Sumber: Sriwana dkk. 2000, J. Volcanol. Geotherm. Res.', cx: 700, cy: 470, r: 190, srcX: 620, srcY: 720 }, tt);
}
const HS = () => st.hud;
st.start({ draw: drawHUD });

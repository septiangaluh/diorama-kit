import { createStage, THREE } from './engine/stage.js';
import { makeAO } from './engine/post.js';
import { getTheme, PAL } from './engine/theme.js';
import { makeDust } from './engine/anim.js';
import { project } from './engine/camera.js';
import { buildWorld, PL, TB } from './world.js';
import { buildPerson } from './body.js';
const st = createStage(), { W, H, Q, rd, sc } = st, SC = st.scene || 'world', IN = SC === 'cut' || SC === 'brain', TH = getTheme('bongkar');
const cam = new THREE.OrthographicCamera(-10, 10, 10, -10, 1, 200);
function setCam({ target, vw, az, el, px = 470, py = 830, D = 60 }) { const VH = vw * H / W, a = az * Math.PI / 180, e = el * Math.PI / 180; cam.left = -vw * px / W; cam.right = vw * (1 - px / W); cam.top = VH * py / H; cam.bottom = -VH * (1 - py / H); cam.updateProjectionMatrix(); cam.position.set(target[0] + D * Math.cos(e) * Math.sin(a), target[1] + D * Math.sin(e), target[2] + D * Math.cos(e) * Math.cos(a)); cam.lookAt(...target); cam.updateMatrixWorld(); }
const POSE = { world: { target: [0, 1.6, 0], vw: 20.5, az: 45, el: 32, px: 500, py: 780 }, close: { target: [.15, 3.4, -.9], vw: 7.6, az: 24, el: 22, px: 490 }, cut: { target: [0, 2.35, 0], vw: 7.7, az: 9, el: 7 }, brain: { target: [0, 4.9, 0], vw: 3.3, az: 28, el: 18, py: 800 } }[SC]; setCam(POSE);
rd.toneMappingExposure = IN ? 1.0 : .95; sc.background = IN ? TH.bg.close() : TH.bg.room();
const key = new THREE.DirectionalLight('#fff0dc', IN ? 2.6 : 2.7); key.position.set(IN ? -5 : -7, IN ? 9 : 20, IN ? 12 : 12); key.castShadow = true; key.shadow.mapSize.set(4096, 4096); const S = IN ? 5 : 14; Object.assign(key.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 1, far: 60 }); key.shadow.bias = -.0005; key.shadow.normalBias = .02; key.shadow.radius = 4; sc.add(key);
sc.add(new THREE.HemisphereLight(IN ? '#cfd8ff' : '#fff4e4', IN ? '#5a3a6a' : '#a98a6c', IN ? .9 : 1.15)); const rim = new THREE.DirectionalLight(IN ? '#8fa8ff' : '#ffe2c0', IN ? 2.6 : .8); rim.position.set(9, 7, IN ? -9 : 10); sc.add(rim);
let wd = null, pp = null, post, serot = [];
if (!IN) { wd = buildWorld(); sc.add(wd.group); wd.person.set({ sleep: SC === 'close' ? .72 : .35 }); if (SC === 'close') wd.person.head.rotation.set(.12, .1, .13); }
else { pp = buildPerson({ arms: 'bust', legs: false }); sc.add(pp.group); pp.set({ open: 1, sleep: .72, lift: .62, out: 1 });
  // alas kue lapis
  [['#f6f1e7', 1.42, .16], ['#ff7a3d', 1.5, .2], ['#49c6a5', 1.58, .2], ['#1d2430', 1.66, .22]].reduce((y, [c, r, h]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 80), new THREE.MeshStandardMaterial({ color: c, roughness: .7 })); m.position.y = y - h / 2; m.receiveShadow = m.castShadow = true; sc.add(m); return y - h; }, -.12);
  if (SC === 'brain') { const col = { s: '#ffd34d', m: '#8f7bff' }; for (let i = 0; i < 34; i++) { const s = i % 3 !== 2, m = new THREE.Mesh(new THREE.SphereGeometry(.035 + (i % 4) * .008, 18, 14), new THREE.MeshStandardMaterial({ color: s ? col.s : col.m, emissive: s ? '#c98a00' : '#4a35d8', emissiveIntensity: .9, roughness: .3 })); m.userData = { a: i * 2.4, sp: .12 + (i % 5) * .02, ph: i * .618 % 1, h: Math.sin(i * 5.1) }; sc.add(m); serot.push(m); } } }
const dust = makeDust(sc, { n: 90, box: [14, 14, 8], center: [0, 2.5, 0], size: IN ? .05 : .08, color: IN ? '#d6c8ff' : '#fff', opacity: IN ? .5 : .25, speed: .1 });
post = makeAO(rd, sc, cam, W, H, { ao: !IN && Q.get('ao') !== '0', radius: .5, thickness: 2, scale: 1.1, hide: wd ? wd.hide : [], msaa: true });
post.tilt.str.value = SC === 'world' ? 5 : 6; post.tilt.center.value = 1 - 830 / H; post.tilt.width.value = .3; post.tilt.haze.value = .15; post.tilt.hazeCol.value.set(IN ? '#1c1a48' : '#f0dcc4');
function onFrame(t) { if (wd) wd.tick(t + 3); dust.update(t); serot.forEach(m => { const u = m.userData, k = (t * u.sp + u.ph) % 1, r = .62 + k * .55; m.position.set(Math.cos(u.a + k) * r * 1.0, 4.98 + u.h * (.35 + k * .4), Math.sin(u.a + k) * r + .05); }); }
st.use({ cam, post, onFrame });
const SANS = 'InterX, Inter, sans-serif', P3 = (x, y, z) => project(cam, W, H, new THREE.Vector3(x, y, z));
// lencana tahap Y 260-340: angka zoom + nama tahap
function badge(x, z, name) { x.save(); x.font = '800 38px ' + SANS; const w = x.measureText(name).width + 178, X = 480 - w / 2; x.shadowColor = 'rgba(20,25,40,.35)'; x.shadowBlur = 16; x.shadowOffsetY = 6; x.beginPath(); x.roundRect(X, 262, w, 76, 38); x.fillStyle = PAL.paper; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 4; x.strokeStyle = PAL.ink; x.stroke(); x.beginPath(); x.roundRect(X + 8, 270, 112, 60, 30); x.fillStyle = PAL.orange; x.fill(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 36px ' + SANS; x.fillStyle = '#fff'; x.fillText(z + 'x', X + 64, 302); x.textAlign = 'left'; x.font = '800 38px ' + SANS; x.fillStyle = PAL.ink; x.fillText(name, X + 140, 302); x.restore(); }
function mark(x, px, py) { x.save(); x.font = '700 24px ' + SANS; x.textAlign = 'center'; x.globalAlpha = .35; x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 5; x.shadowOffsetY = 2; x.fillStyle = '#fff'; x.fillText('@dijelaskeun', px, py); x.restore(); }
const cap = (x, a) => { x.save(); x.font = '900 68px ' + SANS; const tw = a.reduce((s, [w]) => s + x.measureText(w).width + 34, -34), kf = Math.min(1, 800 / tw); x.translate(500, 1456); x.scale(kf, kf); x.translate(-500, -1456); x.shadowColor = 'rgba(15,20,35,.4)'; x.shadowBlur = 10; x.shadowOffsetY = 4; TH.caption(x, a.map(([w, key]) => ({ w, t: 0, key: !!key })), 3, { y: 1456, cx: 500, maxW: 9999 }); x.restore(); };
const zf = v => Math.max(1, Math.round(20.5 / v));
// partikel terluar di sisi kiri (-1) atau kanan (1) untuk jangkar label
const pick = (vio, sd) => serot.filter((_, i) => (i % 3 === 2) === !!vio).map(m => project(cam, W, H, m.position)).filter(p => p[1] > 560 && p[0] < 910).sort((a, b) => sd * (b[0] - a[0]))[0];
function draw(t, x) {
  x.clearRect(0, 0, W, H); const k = st.hud, L = (o, a, bx, uy, attach, num) => TH.label(x, { ax: a[0], ay: a[1], bx, uy, attach, ...o, num, scale: .72 }, 3);
  if (k === 'a') { TH.hookTitle(x, { kicker: 'KENAPA', title: ['HABIS MAKAN'], ribbon: 'mata langsung berat?', times: [.1, .3], cx: 490, cy: 921, maxW: 800, tOut: 99, scrim: .16 }, 3); badge(x, 1, 'Meja makan'); mark(x, 490, 1180); }
  if (k === 'b') { badge(x, zf(POSE.vw), 'Porsi jumbo'); cap(x, [['mata'], ['langsung'], ['berat', 1]]); mark(x, 250, 640); }
  if (k === 'c') { badge(x, zf(POSE.vw), 'Dalam tubuh'); L({ title: 'Otak', sub: 'mengatur kantuk' }, P3(.45, 5.0, .4), 660, 520, 'l', 1); L({ title: 'Aliran darah', sub: 'membawa gula' }, P3(-.14, 1.75, .75), 44, 760, 'r', 2); L({ title: 'Lambung', sub: 'mencerna' }, P3(.68, 1.1, .85), 690, 960, 'l', 3); L({ title: 'Usus', sub: 'menyerap gula' }, P3(-.4, .5, .85), 44, 1130, 'r', 4); cap(x, [['ke'], ['sistem'], ['pencernaan', 1]]); mark(x, 700, 1250); }
  if (k === 'd') { badge(x, zf(POSE.vw), 'Otak'); L({ title: 'Serotonin', sub: 'rasa tenang' }, pick(0, -1), 60, 500, 'l', 1); L({ title: 'Melatonin', sub: 'rasa kantuk' }, pick(1, 1), 650, 500, 'r', 2); cap(x, [['memproduksi'], ['serotonin', 1]]); mark(x, 200, 1000); }
}
st.start({ draw });

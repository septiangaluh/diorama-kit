// Contoh #2 "Kenapa HP cepat panas". scene=room | explode. HUD: &hud=a|b|c|d. Dirakit dari ./engine (disalin oleh dk.py sync).
import { createStage, THREE, HD, eio, cl, lerp } from './engine/stage.js';
import { makeAO } from './engine/post.js';
import { gradBG } from './engine/palette.js';
import { dioramaCam } from './engine/camera.js';
import { makeExplain } from './engine/explain.js';
import { makePlacer, placeStack } from './engine/labels.js';
import { buildParts } from './engine/subject.js';
import { buildWorld, PHONE, DESK } from './world.js';
import { PARTS, HEAT, FACT } from './topic.js';
import { getTheme } from './engine/theme.js';
import { buildVideo } from './video.js';
import { buildSinematik } from './sinematik.js';
const st = createStage(), { W, H, Q, rd, sc } = st, SCENE = st.scene || 'room', HS = st.hud;
const TH = getTheme(Q.get('theme') || 'bongkar');
let ZOOM = 1, post, cam, onFrame, exp = null, vid = null;
if (SCENE === 'video') { vid = await buildVideo(st, TH); st.hud = 'video'; cam = vid.cam; post = vid.post; onFrame = vid.onFrame; }
else if (SCENE === 'sinematik') { vid = await buildSinematik(st, TH); st.hud = 'video'; cam = vid.cam; post = vid.post; onFrame = vid.onFrame; }
else if (SCENE === 'room') {
  rd.toneMappingExposure = 1.0; sc.background = TH.bg.room();
  const wd = buildWorld({ cake: TH.board.cake }); sc.add(wd.group);
  sc.add(new THREE.HemisphereLight('#eef2ff', '#9a8a72', 1.15));
  const sun = new THREE.DirectionalLight('#fff0d4', 2.6); sun.position.set(-4, 24, -12); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 4; sc.add(sun);
  const fill = new THREE.DirectionalLight('#ffe8d0', 1.1); fill.position.set(14, 14, 18); sc.add(fill);
  const dc = dioramaCam({ W, H, EL: 36, AZ: 45, DIST: 70 }); cam = dc.cam;
  { const hide = []; sc.traverse(o => { if (o.material && !o.isInstancedMesh && (o.material.transparent || o.isLine || o.material.transmission)) hide.push(o); }); post = makeAO(rd, sc, cam, W, H, { ao: Q.get('ao') !== '0', hide, radius: .6, thickness: 2, scale: 1.2 }); }
  if (TH.name === 'bongkar') post.tilt.hazeCol.value.set('#f3dfc7');
  const px = PHONE.x, py = DESK.h + .2, pz = PHONE.z;
  onFrame = t => { const p = dc.pose(t / 4, { vw: [28.6, 4.6], from: [-.5, 2.5, -1], to: [px, py, pz], zmax: 6 }), k = p.k;
    post.tilt.str.value = lerp(16, 3, k); post.tilt.center.value = lerp(.5, .55, k); post.tilt.width.value = lerp(.13, .3, k); post.tilt.haze.value = lerp(.4, .08, k); ZOOM = p.zoom; };
} else {
  const body = { group: new THREE.Group() }, parts = await buildParts(PARTS);
  exp = makeExplain(st, { defs: PARTS, parts, body, ex: +(Q.get('ex') ?? 1), focus: Q.get('focus') || '', baseZoom: 6, az: +(Q.get('az') ?? .9), el: +(Q.get('el') ?? .42), guideMode: 'corners', fit: 'orbit', fitMx: 1.0, fitMy: 1.9, shiftY: 40, heat: HEAT, heatOn: Q.get('heat') !== '0', heatI: +(Q.get('hi') ?? 1), focusOthers: 'hide',
    bg: TH.bg.close(), envIntensity: +(Q.get('ei') ?? 1.0), exposure: 1.15 });
  cam = exp.cam; post = exp.post; onFrame = t => { exp.onFrame(t); ZOOM = exp.zoom; };
}
st.use({ cam, post, onFrame });
const TRAIL = ['Kamar', 'Meja', 'HP', 'Chip'];
function drawHUD(t, hx, S) {
  if (vid) { vid.draw(t, hx, S); return; }
  if (TH.name === 'bongkar') hx.clearRect(0, 0, W, H); else S.begin(hx); const h = t + S.ho;
  if (HS === 'a') { TH.zoom(hx, { zoom: 1, trail: TRAIL, idx: 0, crumb: ['KAMAR', 'HP SEDANG DICHARGE'] }, h);
    { const v = new THREE.Vector3(PHONE.x, DESK.h + .3, PHONE.z).project(cam), X = (v.x + 1) / 2 * W, Y = (1 - v.y) / 2 * H, pu = (h % 1.6) / 1.6; hx.save(); hx.strokeStyle = 'rgba(255,122,61,' + (.95 - pu * .95) + ')'; hx.lineWidth = 6; hx.beginPath(); hx.arc(X, Y, 20 + pu * 70, 0, 7); hx.stroke(); hx.restore(); }
    TH.caption(hx, [{ w: 'HP', t: .1 }, { w: 'kamu', t: .3 }, { w: 'panas', t: .5, key: true }, { w: 'waktu', t: .8 }, { w: 'dicas', t: 1.0, key: true }, { w: 'sambil', t: 1.3 }, { w: 'main', t: 1.5 }, { w: 'game?', t: 1.7 }], h, { y: 1500, cx: 500, maxW: 860 }); }
  if (HS === 'b') { TH.zoom(hx, { zoom: Math.round(ZOOM), trail: TRAIL, idx: 1, crumb: ['KAMAR', 'HP DI MEJA'] }, h);
    { const v = new THREE.Vector3(PHONE.x, DESK.h + .3, PHONE.z).project(cam), X = (v.x + 1) / 2 * W, Y = (1 - v.y) / 2 * H, w = TH.measure('HP dicas', 'kabel masuk stopkontak'); TH.label(hx, { ax: X, ay: Y, bx: 54, uy: 760, attach: 'r', title: 'HP dicas', sub: 'kabel masuk stopkontak', w: w || undefined }, h - .3); }
    TH.caption(hx, [{ w: 'Yuk,', t: .1 }, { w: 'kita', t: .3 }, { w: 'bongkar', t: .5, key: true }, { w: 'isinya.', t: .8 }], h, { y: 1500 }); }
  if (HS === 'c' && exp) { TH.zoom(hx, { zoom: 6, trail: TRAIL, idx: 2, crumb: ['HP', 'DIBONGKAR'] }, h);
    const hl = exp.hulls(), T = { pcb: ['Chip', 'otak HP, paling panas', 1], battery: ['Baterai', 'kantong Li-ion', 2], heat: ['Pendingin', 'lempeng tembaga', 3] };
    const pl = placeStack(Object.keys(T).map(k => ({ key: k, poly: hl[k], title: T[k][0], sub: T[k][1], w: TH.measure(T[k][0], T[k][1]) })), { yMin: 450, yMax: 1430, scale: .78, ptrMid: TH.name === 'bongkar' });
    Object.keys(pl).sort((a, b) => T[a][2] - T[b][2]).forEach((k, i) => TH.label(hx, { ...pl[k], num: T[k][2] }, h - .2 - i * .35));
    TH.caption(hx, [{ w: 'Kerja', t: .2 }, { w: 'keras', t: .4 }, { w: 'artinya', t: .6 }, { w: 'panas.', t: .8, key: true }], h, { y: 1560 }); }
  if (HS === 'd' && exp) { TH.zoom(hx, { zoom: Math.round(ZOOM), trail: ['Kamar', 'Meja', 'HP', 'Baterai'], idx: 3, crumb: ['HP', 'BATERAI'] }, h);
    TH.fact(hx, { top: 'DISIMPAN PENUH', big: '40 °C', small: 'sisa 65%', sub: 'setelah 1 tahun', src: 'Sumber: Battery University, BU-808', cx: 540, cy: 1020, cy2: 1020 }, h - .1); }
}
st.start({ draw: drawHUD });

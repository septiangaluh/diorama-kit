// Contoh topik "ikan mas". scene=fish | world | side | organs. HUD: &hud=a|b|c|d|o1|o2|o3|o4. Dirakit dari ./engine (disalin oleh dk.py sync).
import { createStage, THREE, HD, eio, cl, lerp } from './engine/stage.js';
import { makePost } from '/core/three/post.js';
import { makeAO } from './engine/post.js';
import { gradBG } from './engine/palette.js';
import { dioramaCam } from './engine/camera.js';
import { makeExplain } from './engine/explain.js';
import { makePlacer } from './engine/labels.js';
import { buildParts } from './engine/subject.js';
import { makeFish } from './fish.js';
import { buildWorld } from './world.js';
import { buildSide } from './side.js';
import { PARTS, ORG, orgZ, cutBody } from './topic.js';
import { buildDemo } from './demo.js';
const st = createStage(), { W, H, Q, rd, sc } = st, SCENE = st.scene || 'fish', HS = st.hud;
let ZOOM = 1, proj = null, post, cam, onFrame, exp = null;
const lights = (hs, ks, rs) => { sc.add(new THREE.HemisphereLight('#dff0ff', '#2c4552', hs)); const key = new THREE.DirectionalLight('#fff0d8', ks); key.position.set(-6, 14, 18); sc.add(key); const rim = new THREE.DirectionalLight('#8fd0ff', rs); rim.position.set(8, 4, -10); sc.add(rim); };
let demo = null;
if (SCENE === 'demo') {
  demo = await buildDemo(st); st.hud = 'demo'; cam = demo.cam; post = demo.post; onFrame = demo.onFrame;
} else if (SCENE === 'fish') {
  rd.toneMappingExposure = 1.05; sc.background = gradBG([[0, '#2e4f60'], [1, '#1d3340']]);
  const VW = 12.4, VH = VW * H / W; cam = new THREE.OrthographicCamera(-VW / 2, VW / 2, VH / 2, -VH / 2, .1, 100); cam.position.set(0, 0, 30); cam.lookAt(0, 0, 0);
  lights(1.6, 2.4, 1.1);
  const S = 10, fish = makeFish(); fish.group.scale.setScalar(S); fish.group.position.set(-S * .5, -1.5, 0); sc.add(fish.group);
  { const pts = []; for (let i = -9; i <= 9; i++) pts.push(i, -14, -5, i, 14, -5); for (let j = -14; j <= 14; j++) pts.push(-9, j, -5, 9, j, -5); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); sc.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#7fb0c4', transparent: true, opacity: .07 }))); }
  const bub = []; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.05 + (i % 4) * .03, 12, 8), new THREE.MeshBasicMaterial({ color: '#cfeaf5', transparent: true, opacity: .35 })); m.userData = { x: -5.5 + ((i * 37) % 11), y0: -8 + ((i * 53) % 16), sp: .3 + (i % 5) * .12 }; sc.add(m); bub.push(m); }
  post = makePost(rd, sc, cam, W, H, { ssaa: 2, ao: false }); post.dof.aper = 0; post.bloom.strength = .12; post.vig.uniforms.amt.value = .28;
  onFrame = t => { fish.group.updateMatrixWorld(); fish.setCut(eio(cl((t - 1) / .9))); fish.group.rotation.z = Math.sin(t * 1.1) * .012; fish.group.position.y = -1.5 + Math.sin(t * .9) * .05;
    for (const m of bub) m.position.set(m.userData.x + Math.sin(t * m.userData.sp * 3 + m.userData.y0) * .15, ((m.userData.y0 + t * m.userData.sp * 1.5 + 9) % 18) - 9, -3); };
} else if (SCENE === 'side') {
  rd.toneMappingExposure = 1.05; sc.background = gradBG([[0, '#27475a'], [.4, '#1d3745'], [1, '#12222b']]);
  const VW = 13, VH = VW * H / W, EL = 7 * Math.PI / 180, D = 60; cam = new THREE.OrthographicCamera(-VW / 2, VW / 2, VH / 2, -VH / 2, 10, 120);
  cam.position.set(0, D * Math.sin(EL), D * Math.cos(EL)); cam.lookAt(0, 0, 0);
  lights(1.5, 2.2, .9);
  const sd = buildSide(); sc.add(sd.group);
  { // ikan latar: render terpisah lalu blur 2D, ditempel sebagai plane di belakang ikan utama
    const sc2 = new THREE.Scene(); sc2.add(new THREE.HemisphereLight('#dff0ff', '#2c4552', 1.1)); const k2 = new THREE.DirectionalLight('#fff0d8', 1.4); k2.position.set(-6, 14, 18); sc2.add(k2); sc2.add(sd.smallGroup);
    rd.setClearColor(0x000000, 0); rd.setRenderTarget(null); rd.clear(); rd.render(sc2, cam);
    const c2 = document.createElement('canvas'); c2.width = W; c2.height = H; const x2 = c2.getContext('2d'); x2.filter = 'blur(' + (+(Q.get('bl') ?? 9)) + 'px)'; x2.drawImage(st.cv, 0, 0); x2.filter = 'none';
    const tx2 = new THREE.CanvasTexture(c2); tx2.colorSpace = THREE.SRGBColorSpace; const hh = VH / Math.cos(EL);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(VW, hh), new THREE.MeshBasicMaterial({ map: tx2, transparent: true, opacity: .75, depthWrite: false, toneMapped: false })); pl.position.set(0, -3.8 * Math.tan(EL), -3.8); sc.add(pl); rd.setClearColor(0x000000, 1);
  }
  post = makePost(rd, sc, cam, W, H, { ssaa: 2, ao: false }); post.dof.aper = 0; post.bloom.strength = .1; post.vig.uniforms.amt.value = .3;
  proj = (u, y, z = 0) => { sd.fish.group.updateMatrixWorld(); cam.updateMatrixWorld(); const v = sd.fish.group.localToWorld(new THREE.Vector3(u, y, z)).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
  onFrame = t => { const f = sd.fish; f.group.updateMatrixWorld(); f.setCut(eio(cl((t - 1) / .9))); f.group.rotation.z = Math.sin(t * 1.1) * .01;
    for (const m of sd.bubbles) m.position.set(m.userData.x + Math.sin(t * 2 + m.userData.y0) * .12, 2.3 - ((2.3 - m.userData.y0 + t * m.userData.sp * 1.4) % 5.6), 0.4); };
} else if (SCENE === 'organs') {
  const body = cutBody(makeFish()), parts = await buildParts(PARTS);
  exp = makeExplain(st, { defs: PARTS, parts, body, rigPos: [-4, -.6, 0], ex: +(Q.get('ex') ?? 1), focus: Q.get('focus') || '', ra: +(Q.get('ra') ?? 0), baseZoom: 12, bg: gradBG([[0, '#1f4458'], [.5, '#17323f'], [1, '#0f212b']]), envIntensity: +(Q.get('ei') ?? .8) });
  cam = exp.cam; post = exp.post; onFrame = t => { exp.onFrame(t); ZOOM = exp.zoom; };
} else {
  rd.toneMappingExposure = 1.0; sc.background = gradBG([[0, '#5b6b78'], [.5, '#98a6b2'], [1, '#c9d3da']]);
  const wd = buildWorld(); sc.add(wd.group);
  const fishes = []; { const f0 = makeFish(); f0.setCut(0); for (const [x, y, z, ry, s] of [[6.2, -2.6, -1.6, .4, 4.0], [-1.5, -2.9, 5, 2.6, 3.2], [8, -3.0, 8, 1.1, 3.4]]) {
    const f = f0.group.clone(); f.scale.setScalar(s); f.position.set(x, y, z); f.rotation.y = ry;
    f.traverse(o => { if (o.isMesh && o.material && o.material.isMeshStandardMaterial) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .85; o.material.color = new THREE.Color('#e9a35f'); } });
    const sh = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .22, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.scale.set(s * .42, s * .13, 1); sh.position.set(x + Math.cos(ry) * s * .35, -3.46, z - Math.sin(ry) * s * .35); sh.renderOrder = 2;
    sc.add(f, sh); fishes.push(f, sh); } }
  sc.add(new THREE.HemisphereLight('#e8f0ff', '#8f9a78', 1.25));
  const sun = new THREE.DirectionalLight('#fff1d8', 2.7); sun.position.set(-14, 26, 16); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 4; sc.add(sun);
  const rim = new THREE.DirectionalLight('#9fc8ff', .7); rim.position.set(16, 8, -12); sc.add(rim);
  const dc = dioramaCam({ W, H, EL: 36, AZ: 45, DIST: 70 }); cam = dc.cam;
  sc.fog = new THREE.Fog('#b4c0cb', dc.DIST - 2, dc.DIST + 75);
  { const hide = []; sc.traverse(o => { if (o.material && !o.isInstancedMesh && (o.material.transparent || o.isLine)) hide.push(o); }); post = makeAO(rd, sc, cam, W, H, { ao: Q.get('ao') !== '0', hide, radius: .6, thickness: 2, scale: 1.2 }); }
  onFrame = t => { const p = dc.pose(t, { vw: [31, 10], from: [0, 7.5, 0], to: [3.3, -.9, -.6], zmax: 4 }), k = p.k;
    post.tilt.str.value = lerp(11, 2.5, k); post.tilt.center.value = lerp(.52, .55, k); post.tilt.width.value = lerp(.16, .3, k); post.tilt.haze.value = lerp(.3, .1, k);
    ZOOM = p.zoom; wd.float.position.y = -.55 + Math.sin(t * 2) * .03; };
}
st.use({ cam, post, onFrame });
const ORGP = n => proj ? proj(ORG[n][0], ORG[n][1], orgZ(n)) : null;
function drawHUD(t, hx, S) {
  if (demo) { demo.draw(t, hx, S); return; }
  hx.clearRect(0, 0, W, H); const h = t + S.ho, cite = 'Sumber: ... (placeholder, diganti dari FACTS.md)', assets = S.assets;
  if (HS === 'a') { HD.scrim(hx, 300, 800, .55, h); HD.breadcrumb(hx, 'KOLAM', 'DARI ATAS', h); HD.zoomCounter(hx, Math.max(1, ZOOM), h); HD.bigTitle(hx, { y: 410, lines: ['Ikan bisa tahu', 'dari [langkahmu]', '& [bayanganmu]'], pill: 'OBROLAN MEMANTUL' }, h - .2); HD.citation(hx, cite); HD.caption(hx, [{ w: 'Ternyata', t: .3, key: true }, { w: 'ikan', t: .55 }, { w: 'peka', t: .8 }], h); }
  if (HS === 'b') { HD.plate(hx, 32, 190, 540, 184, h); HD.breadcrumb(hx, 'KOLAM', 'DERMAGA', h); HD.zoomCounter(hx, ZOOM, h); HD.citation(hx, cite); HD.caption(hx, [{ w: 'bayanganmu', t: .1, key: true }, { w: 'dijaga.', t: .4 }], h); }
  if (HS === 'c') { HD.breadcrumb(hx, 'IKAN MAS', 'ANATOMI', h); HD.zoomCounter(hx, 12, h); HD.minimap(hx, assets.mini, [.5, .66], h);
    const wb = ORGP('weber'), bl = ORGP('bladder'), la = ORGP('lateral');
    HD.label(hx, { ax: wb[0], ay: wb[1], bx: 54, uy: 905, attach: 'r', title: 'TULANG WEBER', sub: '4 ruas kecil' }, h - .3);
    HD.label(hx, { ax: bl[0], ay: bl[1], bx: 420, uy: 790, attach: 'l', title: 'GELEMBUNG RENANG', sub: 'kantong berisi udara' }, h - .8);
    HD.label(hx, { ax: la[0], ay: la[1], bx: 640, uy: 985, attach: 'l', title: 'GURAT SISI', sub: 'garis di badan ikan' }, h - 1.3);
    HD.citation(hx, cite); HD.caption(hx, [{ w: 'Energi', t: .2 }], h); }
  if (HS && HS[0] === 'o' && HS.length === 2 && exp) { const place = makePlacer(exp.rects());
    if (HS === 'o1') { HD.breadcrumb(hx, 'IKAN MAS', 'DIBONGKAR', h); HD.zoomCounter(hx, Math.round(ZOOM), h);
      HD.label(hx, place('spine', exp.proj('spine', 'spine'), 'TULANG BELAKANG', 'ruas, duri, dan rusuk'), h - .2);
      HD.label(hx, place('gills', exp.proj('gills', 'arch'), 'INSANG', '4 lengkung, filamen merah'), h - .6);
      HD.label(hx, place('bladder', exp.proj('bladder', 'ch2'), 'GELEMBUNG RENANG', 'dua ruang berisi udara'), h - 1); HD.citation(hx, cite); }
    else { const m = { o2: ['bladder', 'ch1', 'GELEMBUNG RENANG', 'ruang depan berisi udara'], o3: ['gills', 'fil', 'FILAMEN INSANG', 'tempat oksigen masuk ke darah'], o4: ['spine', 'centrum', 'RUAS TULANG BELAKANG', 'dua kerucut, duri di atas'] }[HS], an = exp.proj(m[0], m[1]);
      HD.breadcrumb(hx, 'IKAN MAS', m[0] === 'bladder' ? 'GELEMBUNG RENANG' : m[0] === 'gills' ? 'INSANG' : 'TULANG', h); HD.zoomCounter(hx, Math.round(ZOOM), h);
      HD.label(hx, HS === 'o4' ? { ax: an[0], ay: an[1], bx: 54, uy: 1420, attach: 'r', title: m[2], sub: m[3] } : place(m[0], an, m[2], m[3]), h - .2); HD.citation(hx, cite); } }
  if (HS === 'd') { const ey = ORGP('eye'); HD.breadcrumb(hx, 'IKAN MAS', 'SAAT BAYANGAN LEWAT', h); HD.zoomCounter(hx, 8, h); HD.minimap(hx, assets.mini, [.5, .66], h);
    HD.viewWindow(hx, { cx: 360, cy: 835, rx: 300, ry: 62, ex: ey[0], ey: ey[1] }, h - .1);
    HD.label(hx, { ax: ey[0], ay: ey[1], bx: 330, uy: 660, attach: 'l', title: 'MATA MELIHAT KE ATAS', sub: 'lewat jendela bundar', color: HD.BLU }, h - .2);
    HD.citation(hx, cite); HD.caption(hx, [{ w: 'bisa', t: .2 }, { w: 'bikin', t: .4 }], h); }
}
st.start({ draw: drawHUD, minimap: 'stills/mini.jpg' });

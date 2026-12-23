// Kenapa pinggiran koin gerigi: 41 s (VO 40,09 s + ekor loop). Waktu = waktu pada voices/vo_asli.wav.
import { createStage, THREE, lerp } from './engine/stage.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeAO } from './engine/post.js';
import { getTheme } from './engine/theme.js';
import { makeDust } from './engine/anim.js';
import { project } from './engine/camera.js';
import { clipFn } from './coin.js';
import { buildRoom, buildCompare, buildWallet, HERO, TH_T, MC, MR, MS } from './world.js';
import { CAPTIONS } from './script.js';
const st = createStage(), { W, H, Q, rd, sc } = st, TH = getTheme('bongkar'), PAL = TH.pal, DUR = 41, THUMB = Q.get('thumb') === '1'; window.DUR = DUR; st.hud = 'v';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, seg = (t, a, b) => sm((t - a) / (b - a)), eoB = (x, s = 1.7) => { x = cl(x); const c = s + 1; return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); }, win = (t, a, b, f = .3) => seg(t, a, a + f) * (1 - seg(t, b - f, b));
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
rd.toneMappingExposure = 1.02;
{ const pm = new THREE.PMREMGenerator(rd); sc.environment = pm.fromScene(new RoomEnvironment(), .04).texture; }
const room = buildRoom(), cmp = buildCompare(), wal = buildWallet(); sc.add(room.group, cmp.group, wal.group);
const motes = makeDust(sc, { n: 90, box: [15, 12, 15], center: [0, 4, 0], size: .13, color: '#ffdf9e', opacity: .55, speed: .1 }); motes.points.material.size = 7; motes.points.material.sizeAttenuation = false;
// ───── cahaya
const key = new THREE.DirectionalLight('#ffe6c2', 2.4); key.position.set(4, 20, 14); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -12, right: 12, top: 13, bottom: -12, near: 1, far: 60 }); key.shadow.bias = -.0005; key.shadow.normalBias = .03; sc.add(key);
const hemi = new THREE.HemisphereLight('#ffe9cf', '#6b4a34', .8), rim = new THREE.DirectionalLight('#9db8ff', .8); rim.position.set(-10, 9, -12); sc.add(hemi, rim);
const spot = new THREE.SpotLight('#ffb765', 0, 26, .5, .7, 1.1); spot.position.set(1.5, 10, 4.5); spot.target.position.set(TH_T[0], 2.6, TH_T[2]); sc.add(spot, spot.target);
const cpl = room.candles.map(c => { const l = new THREE.PointLight('#ff9d45', 5, 7, 1.5), p = c.getWorldPosition(V3()); l.position.set(p.x, p.y + .9, p.z); room.group.add(l); return l; });
// ───── latar
const BG_A = TH.bg.room(), BG_C = TH.bg.close(), bgC = document.createElement('canvas'); bgC.width = 512; bgC.height = 1024; const bgX = bgC.getContext('2d'), bgT = new THREE.CanvasTexture(bgC); bgT.colorSpace = THREE.SRGBColorSpace; sc.background = bgT; let lastBg = -1;
function mixBg(p) { if (Math.abs(p - lastBg) < 1e-4) return; lastBg = p; bgX.globalAlpha = 1; bgX.drawImage(BG_A.image, 0, 0, 512, 1024); bgX.globalAlpha = p; bgX.drawImage(BG_C.image, 0, 0, 512, 1024); bgX.globalAlpha = 1; bgT.needsUpdate = true; }
// ───── kamera: titik fokus selalu jatuh di (470, 830)
const FX = 470 / 1080, FY = 830 / 1920, cam = new THREE.OrthographicCamera(-10, 10, 10, -10, 5, 220);
function setCam({ tx, ty, tz, vw, az, el }) { const VH = vw * H / W, a = az * Math.PI / 180, e = el * Math.PI / 180, D = 80; cam.left = -vw * FX; cam.right = vw * (1 - FX); cam.top = VH * FY; cam.bottom = -VH * (1 - FY); cam.updateProjectionMatrix(); cam.position.set(tx + D * Math.cos(e) * Math.sin(a), ty + D * Math.sin(e), tz + D * Math.cos(e) * Math.cos(a)); cam.lookAt(tx, ty, tz); cam.updateMatrixWorld(); }
const K = (tx, ty, tz, vw, az, el) => ({ tx, ty, tz, vw, az, el }), [hx0, hy0, hz0] = HERO, tz0 = TH_T[2];
const W0 = K(0, 1.7, 0, 22.5, 45, 34), W1 = K(hx0 + .1, hy0 + 5.6, hz0 - .1, 15.5, 42, 29), W1B = K(hx0 + .1, hy0 + 5.0, hz0 - .1, 13.6, 47, 28), H1 = K(hx0, hy0 - .1, hz0, 6.4, 52, 20), H2 = K(hx0, hy0, hz0, 5.0, 78, 12);
const T0 = K(-3.6, 3.7, tz0, 9.0, 74, 20), T1 = K(-3.6, 3.9, tz0 + .1, 7.6, 84, 16), F1 = K(-3.2, 3.75, tz0 + .3, 5.2, 72, 24), F2 = K(-3.2, 3.7, tz0 + .2, 4.4, 88, 18), S1 = K(-3.2, 3.2, tz0 - 1.45, 5.0, 78, 20), S2 = K(-3.2, 3.2, tz0 - 1.2, 5.6, 70, 26);
const mz = MC[2] + .3, X1 = K(MC[0], 4.0, mz, 11.4, 22, 34), X2 = K(MC[0], 4.0, mz, 10.4, 14, 32), X3 = K(MC[0] - .2, 2.9, mz + .3, 6.6, 12, 48), X4 = K(MC[0] + MS / 2 - .2, 2.9, mz + .4, 6.2, 8, 46), X5 = K(MC[0] + MS / 2, 3.6, mz + .55, 2.7, 10, 28);
const C1 = K(0, 4.1, 0, 11.4, 0, 6), C2 = K(.05, 4.1, 0, 10.8, 4, 7), C3 = K(-2.3, 6.15, 0, 5.6, -14, 5), D1 = K(0, 2.1, 0, 12.4, 4, 24), D2 = K(0, 1.9, .3, 10.8, -6, 20), D3 = K(0, 1.3, 1.0, 9.2, 8, 17);
const CAMS = [[0, W0], [2.0, W1], [4.5, W1B], [5.75, H1], [7.05, H2], [8.0, T0], [9.7, T1], [10.9, F1], [14.5, F2], [15.2, S1], [16.5, S2], [17.3, X1], [18.75, X2], [19.35, X3], [20.9, X4], [21.55, X5], [22.4, X5], { cut: 1 }, [22.4, C1], [27.3, C2], [28.1, C3], [30.0, C3], { cut: 1 }, [30.0, D1], [32.2, D2], [34.3, D3], { cut: 1 }, [34.3, K(hx0, hy0, hz0, 5.4, 28, 16)], [36.6, K(hx0, hy0 - .1, hz0, 7.5, 48, 22)], [38.0, K(hx0 - .8, hy0 - .4, hz0 - .8, 11, 46, 27)], [40.6, W0], [DUR, W0]];
const SEGS = [[]]; CAMS.forEach(k => k.cut ? SEGS.push([]) : SEGS.at(-1).push(k));
function camAt(t) { let s = SEGS[0]; for (const q of SEGS) if (t >= q[0][0]) s = q; let i = 0; while (i < s.length - 2 && t >= s[i + 1][0]) i++; const [t0, a] = s[i], [t1, b] = s[i + 1], p = sm((t - t0) / (t1 - t0)), o = {}; for (const k in a) o[k] = lerp(a[k], b[k], p); return o; }
const CUTS = [22.4, 30.0, 34.3], setAt = t => t < 22.4 ? 'room' : t < 30 ? 'cmp' : t < 34.3 ? 'wal' : 'room';
// ───── gerak
const post = makeAO(rd, sc, cam, W, H, { ao: Q.get('ao') !== '0', msaa: true, radius: .45, thickness: 2, scale: 1.15, hide: [motes.points, ...room.guides] });
const limb = (o, a, b) => { const d = b.clone().sub(a), l = d.length(); o.a.position.copy(a).addScaledVector(d, .5); o.a.scale.set(1, l, 1); o.a.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); o.h.position.copy(b); };
const strokeX = t => Math.sin((t - 10.2) * TAU * 1.7);   // gosokan kikir
const CLIPS = [[10.9, 12.3], [12.45, 13.5], [13.65, 14.75]], cutA = [Math.PI / 2, Math.PI / 2 + .95, Math.PI / 2 + 1.9];
const roll = t => MS * seg(t, 19.3, 21.3);
let lastClip = '', lastM = '', lastC = -1;
function onFrame(t) {
  if (THUMB) t = 12.02;
  const S = setAt(t); room.group.visible = S === 'room'; cmp.group.visible = S === 'cmp'; wal.group.visible = S === 'wal'; setCam(THUMB ? K(-3.2, 5.05, tz0 + .1, 5.7, 76, 18) : camAt(t)); mixBg(S === 'room' ? win(t, 7.2, 16.9, .9) * .92 : S === 'cmp' ? 1 : 0);
  const dark = win(t, 7.0, 17.0, .9); key.intensity = lerp(2.4, .55, dark); hemi.intensity = lerp(.8, .3, dark); rim.intensity = lerp(.8, 1.3, dark); sc.environmentIntensity = S === 'cmp' ? .9 : lerp(.62, .3, dark); spot.intensity = 190 * dark;
  cpl.forEach((l, i) => { l.intensity = (S === 'room' ? 6 + 5 * dark : 0) * (.86 + .14 * Math.sin(t * 11 + i * 2) * Math.sin(t * 7.3 + i)); }); room.candles.forEach((c, i) => { const f = c.userData.flame; f.scale.y = 1.7 + .3 * Math.sin(t * 13 + i * 2.1); f.position.x = .02 * Math.sin(t * 9 + i); });
  motes.update(t); motes.points.visible = S === 'room';
  post.tilt.str.value = 4; post.tilt.center.value = 1 - FY; post.tilt.width.value = .27; post.tilt.haze.value = .06; post.tilt.hazeCol.value.set(S === 'cmp' || dark > .5 ? '#1a2350' : '#f0dcc4');
  if (S === 'room') {
    const hs = Math.max(.001, 1 - seg(t, 7.1, 7.6) + (t > 23 ? 1 : 0)); room.hero.visible = room.stump.visible = hs > .01; room.hero.scale.setScalar(hs); room.stump.scale.setScalar(hs); room.hero.position.y = hy0 * hs; room.hero.rotation.y = .75 + TAU * 5 * t / DUR;   // putaran utuh: loop mulus
    // pencuri muncul dari balik meja
    const up = eoB(cl((t - 7.25) / .7), 1.2) * (1 - seg(t, 17.0, 17.6)); room.thief.position.y = lerp(-4.9, .75, up) + .05 * Math.sin(t * 3); room.thief.visible = up > .01; const look = Math.sin(t * 2.1) * .05; room.eyes.forEach((e, i) => { e.position.x = (i ? .17 : -.17) + look; e.scale.y = .8 * ((t * .37 % 1) > .95 ? .15 : 1); });
    const work = win(t, 10.3, 14.95, .35), sx = work > 0 ? strokeX(t) * .55 * work : 0, idx = CLIPS.findIndex(([a, b]) => t < b), cur = idx < 0 ? 2 : idx, prog = CLIPS.map(([a, b]) => cl((t - a) / (b - a))), fin = lerp(1, 0, seg(t, 17.5, 18));
    const rot = -(cutA[1] - cutA[0]) * (seg(t, 12.25, 12.5) + seg(t, 13.45, 13.7)), c = room.clip; c.rotation.z = rot * fin; const ks = prog.map(p => (p * fin).toFixed(3)).join(); if (ks !== lastClip) { lastClip = ks; c.userData.shape(clipFn(.95, cutA.map((a, i) => ({ a, d: .2, k: prog[i] * fin })))); }
    const fy = 3.55 + .95 - .2 * prog[cur] + .06, sneak = seg(t, 8.0, 10.2), lift = 1 - work; room.file.position.set(lerp(.5, -.55, sneak) + sx, fy + lift * -.15 + .012 * Math.sin(t * 60) * work, .1 - lift * .75); room.file.rotation.z = lift * .35; room.file.position.y += room.thief.position.y - .75; room.file.visible = up > .4;
    const fp = room.file.position, hR = V3(fp.x + 1.45, fp.y + .02, fp.z), hL = V3(fp.x - .85, fp.y + .16, fp.z), y = room.thief.position.y, vis = up > .4; room.arms.forEach((o, i) => { o.a.visible = o.h.visible = vis; limb(o, V3(i ? -.55 : .7, 2.85 + y, -1.5), i ? hL : hR); });
    // serbuk
    const pile = cl((t - 10.9) / 3.8) * fin; room.pile.scale.setScalar(Math.max(.001, .25 + .75 * pile)); room.pile.position.y = 2.31 + .21 * room.pile.scale.y; room.pile.visible = pile > .01; const grind = win(t, 10.8, 14.8, .2);
    room.dust.forEach((d, i) => { const u = d.userData, k = (t * 1.35 * (.8 + u.ph * .4) + u.ph) % 1; d.visible = grind > .1 && i / 90 < grind; d.position.set(-.7 + sx * .25 + u.vx * (.5 + k * 1.2) + k * .7, fy - .05 + k * .55 - k * k * 2.0, .1 + .15 + u.vz * k * 1.0); d.rotation.set(t * 9 * u.s, t * 7, i); d.scale.setScalar(u.s * (1 - k * .3)); });
    const w = seg(t, 14.7, 16.1) * fin, wob = Math.sin((t - 14.7) * 7) * .06 * Math.exp(-Math.max(0, t - 14.7) * 1.1) * (t > 14.7 ? 1 : 0), tilt = -.22 + .44 * w + wob; room.beam.rotation.z = tilt; room.pans.forEach((p, i) => { const s = i ? 1 : -1; p.position.set(s * .82 * Math.cos(tilt), 1.9 + s * .82 * Math.sin(tilt) - 1.0, 0); }); room.panDust.scale.setScalar(Math.max(.001, w)); room.panDust.visible = w > .01;
    // mesin: bongkar -> rakit -> guling
    const ex = eoB(cl((t - 16.7) / .8), 1.1) * (1 - seg(t, 18.65, 19.25)), s = roll(t) - (t > 23 ? MS : 0), sx0 = -MS / 2 + s, y0 = room.y0, zc = room.zc;
    room.barF.position.set(0, y0 + ex * .55, zc + MR + .27 + ex * .75); room.barM.position.set(-MS + 2 * s, y0 + ex * 2.0, zc - MR - .27 - ex * .15); if (ex > 0) room.barM.position.x += MS * .85 * ex;
    const zoomUp = seg(t, 21.35, 21.75) * (t < 23 ? 1 : 0); room.ml.position.set(lerp(sx0, 0, ex) + 0, y0 + .19 + ex * 1.0 + zoomUp * 1.05, zc + zoomUp * .1); room.ml.rotation.y = -s / MR; room.ml.rotation.x = zoomUp * .18;
    room.gear.position.set(...room.gearPos); room.gear.position.y += ex * 3.1; room.gear.rotation.y = 2 * s / .62 + .4;
    const q = s / MR, mk = q.toFixed(3); if (mk !== lastM) { lastM = mk; const inR = (th, a) => { const d = ((th - a) % TAU + TAU) % TAU; return d < q + 1e-3; }; room.mcoin.userData.shape(th => [MR, q > .001 && (inR(th, -Math.PI / 2) || inR(th, Math.PI / 2)) ? 1.15 : 0]); }
    const gp = [[room.ml.position, [0, y0 + .1, zc]], [room.barF.position, [0, y0, zc + MR + .27]], [room.barM.position, [room.barM.position.x, y0, zc - MR - .27]], [room.gear.position, room.gearPos]]; room.guides.forEach((l, i) => { const [a, b] = gp[i], p = l.geometry.attributes.position; p.setXYZ(0, a.x, a.y, a.z); p.setXYZ(1, b[0], b[1], b[2]); p.needsUpdate = true; l.computeLineDistances(); l.geometry.computeBoundingSphere(); l.material.opacity = cl(ex); l.userData.on = ex > .05; l.material.depthTest = false; }); post.hide.length = 0; post.hide.push(motes.points, ...room.guides.filter(l => (l.visible = l.userData.on)));
  } else post.hide.length = 0;
  if (S === 'cmp') {
    const k = seg(t, 23.5, 25.0); if (Math.abs(k - lastC) > 1e-3) { lastC = k; cmp.apply(k); } const inn = eoB(cl((t - 22.3) / .6), 1.1), go = seg(t, 27.4, 28.0);
    [cmp.good, cmp.bad].forEach((o, i) => { o.f.scale.setScalar(Math.max(.01, inn)); o.f.rotation.y = (i ? -1 : 1) * .5 * Math.sin((t - 22.4) * 1.5 + .5) + (i ? 0 : go * TAU * seg(t, 27.6, 29.6)); o.e.rotation.z = (t - 22.4) * (i ? -.7 : .7); });
    const sh = win(t, 26.05, 26.6, .08); cmp.bad.f.position.x = 2.3 + sh * Math.sin(t * 90) * .07; cmp.ghost.material.opacity = win(t, 23.9, 27.4, .3); cmp.ghost.scale.setScalar(1.01 + .015 * Math.sin(t * 6)); cmp.ghost.rotation.z = t * .3;
  }
  if (S === 'wal') { wal.front.rotation.x = .1 + .55 * eoB(cl((t - 30.25) / .55)); wal.coins.forEach((c, i) => { const u = c.userData, k = cl((t - u.t0) / .75), [x, r, z] = u.to; c.visible = k > 0; const b = Math.abs(Math.sin(cl((t - u.t0 - .75) / .4) * Math.PI)) * .35 * (t < u.t0 + 1.15 ? 1 : 0); c.position.set(lerp(x * .25, x, sm(k)), lerp(1.2, r, k) + Math.sin(k * Math.PI) * 3.6 + b, lerp(-.5, z + .9, sm(k))); c.rotation.set(0, u.rot + (1 - sm(k)) * 9 + (t > 32.2 ? Math.sin((t - 32.2) * 2.2 + i) * 1.0 * seg(t, 32.2, 32.8) : 0), 0); }); }
}
st.use({ cam, post, onFrame });
// ───── HUD
const SANS = 'InterX, Inter, sans-serif', P3 = (x, y, z) => project(cam, W, H, V3(x, y, z)), wp = o => { const v = o.getWorldPosition(V3()); return [v.x, v.y, v.z]; };
const pill = (x, X, Y, w, h, fill = PAL.paper, r = h / 2) => { x.shadowColor = 'rgba(20,25,40,.38)'; x.shadowBlur = 16; x.shadowOffsetY = 6; x.beginPath(); x.roundRect(X, Y, w, h, r); x.fillStyle = fill; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 3.5; x.strokeStyle = PAL.ink; x.stroke(); };
const STAGE = [[0, 5.0, 'Bengkel uang kuno'], [5.0, 7.25, 'Koin emas bergerigi'], [7.25, 10.2, 'Sejarah kriminal'], [10.2, 14.75, 'Pinggiran dikikis'], [14.75, 16.75, 'Serbuk dijual lagi'], [16.75, 21.35, 'Mesin pembuat gerigi'], [21.35, 22.4, 'Gerigi dari dekat'], [22.4, 27.5, 'Utuh atau dipotong?'], [27.5, 30, 'Pengaman uang'], [30, 34.3, 'Cek dompetmu'], [34.3, 40.3, 'Fakta unik berikutnya']];
function badge(x, t) { for (const [a, b, s] of STAGE) if (t >= a && t < b) { const k = a === 0 ? 1 : eoB((t - a) / .35), al = (a === 0 ? cl(t / .25) : cl((t - a) / .12)) * cl((b - t) / .15), z = Math.max(1, W0.vw / camAt(t).vw), zs = setAt(t) === 'room' ? (z < 9.5 ? z.toFixed(1).replace('.', ',').replace(',0', '') : z.toFixed(0)) + 'x' : ''; x.save(); x.globalAlpha = al; x.font = '800 36px ' + SANS; const w = x.measureText(s).width, zw = zs ? 104 : 0, tw = w + 64 + zw, X = 500 - tw / 2; x.translate(500, 300); x.scale(.85 + .15 * k, .85 + .15 * k); x.translate(-500, -300); pill(x, X, 264, tw, 72); x.textBaseline = 'middle'; if (zs) { x.beginPath(); x.roundRect(X + 9, 273, 104, 54, 27); x.fillStyle = PAL.orange; x.fill(); x.lineWidth = 3; x.stroke(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '900 32px ' + SANS; x.fillText(zs, X + 61, 302); } x.textAlign = 'left'; x.fillStyle = PAL.ink; x.font = '800 36px ' + SANS; x.fillText(s, X + 32 + zw, 302); x.restore(); } }
// watermark: menempel pada benda fokus, ikut zoom/pan, pindah ber-easing
const WM = [[0, () => [3.2, .15, 5.6]], [5.2, () => [hx0, hy0 - 1.95, hz0 + .6]], [7.5, () => [-2.3, 1.55, tz0]], [16.9, () => [MC[0], 1.5, mz + 2.2]], [21.4, () => { const p = wp(room.mcoin); return [p[0], p[1] - .62, p[2]]; }], [22.4, () => [0, 3.55, .5]], [30, () => [0, .35, 3.6]], [34.3, () => [hx0, hy0 - 1.95, hz0 + .6]], [39.4, () => [3.2, .15, 5.6]]];
function watermark(x, t) { let i = 0; while (i < WM.length - 1 && t >= WM[i + 1][0]) i++; let p = P3(...WM[i][1]()); if (i && !CUTS.includes(WM[i][0])) { const k = seg(t, WM[i][0], WM[i][0] + .8); if (k < 1) { const q = P3(...WM[i - 1][1]()); p = [lerp(q[0], p[0], k), lerp(q[1], p[1], k)]; } } const X = cl(p[0] + 7 * Math.sin(t * .9), 200, 800), Y = cl(p[1] + 5 * Math.cos(t * 1.1), 430, 1270); x.save(); x.globalAlpha = .35 * cl(t / .3 + (t < .3 ? 1 : 0)); x.font = '700 24px ' + SANS; x.textAlign = 'center'; x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 5; x.shadowOffsetY = 2; x.fillStyle = '#fff'; x.fillText('@dijelaskeun', X, Y); x.restore(); }
const label = (x, t, L) => { if (t < L.t0 || t >= L.t1) return; const a = P3(...L.an()), s = L.s ?? .72, w = TH.measure(L.title, L.sub), X = L.right ? 915 - w * s : (L.bx ?? 60); x.save(); x.globalAlpha = cl((L.t1 - t) / .2); TH.label(x, { ax: a[0], ay: a[1], bx: X, uy: L.uy, attach: L.at || (L.right ? 'l' : 'r'), title: L.title, sub: L.sub, num: L.n, w, scale: s }, t - L.t0); x.restore(); };
const mw = (o, dx, dy, dz) => { const p = wp(o); return [p[0] + dx, p[1] + dy, p[2] + dz]; };
const LABELS = [
  { title: 'Gerigi', sub: 'garis kecil di pinggiran', t0: 5.75, t1: 7.2, an: () => [hx0 + .35, hy0 + 1.38, hz0], bx: 70, uy: 480, s: .8 },
  { title: 'Kikir', sub: 'mengikis tipis-tipis', t0: 11.0, t1: 13.0, an: () => mw(room.file, 0, .06, .5), right: 1, uy: 470 },
  { title: 'Serbuk emas', sub: 'dikumpulkan diam-diam', t0: 13.1, t1: 14.7, an: () => mw(room.pile, .1, .1, 0), right: 1, uy: 1250 },
  { title: 'Ditimbang', sub: 'lalu dijual lagi', t0: 15.2, t1: 16.7, an: () => mw(room.panDust, 0, .1, 0), bx: 60, uy: 1230 },
  { n: 1, title: 'Koin polos', sub: 'belum bergerigi', t0: 17.0, t1: 18.75, an: () => mw(room.ml, -.6, .05, .1), bx: 50, uy: 480 },
  { n: 2, title: 'Engkol', sub: 'memutar roda gigi', t0: 17.2, t1: 18.75, an: () => mw(room.gear, .55, 1.0, 0), right: 1, uy: 440 },
  { n: 3, title: 'Batang geser', sub: 'mendorong koin', t0: 17.4, t1: 18.75, an: () => mw(room.barM, 2.1, .45, 0), right: 1, uy: 1235 },
  { n: 4, title: 'Batang diam', sub: 'mencetak gerigi', t0: 17.6, t1: 18.75, an: () => mw(room.barF, -.2, .3, .25), bx: 50, uy: 1290 },
  { title: 'Gerigi', sub: 'tercetak di sekeliling koin', t0: 21.3, t1: 22.35, an: () => mw(room.ml, .25, .02, .76), bx: 70, uy: 1230, s: .85 },
];
const HOOK = { kicker: 'KENAPA', title: ['KOIN', 'BERGERIGI'], ribbon: 'cuma hiasan?', times: [.3, .6, 3.34], tOut: 4.6, outDur: .45, cx: 490, cy: 830, maxW: 800, scrim: .14 };
function mark(x, X, Y, ok, k, r = 58) { if (k <= 0) return; x.save(); x.translate(X, Y); x.scale(eoB(k), eoB(k)); x.shadowColor = 'rgba(20,25,40,.4)'; x.shadowBlur = 14; x.shadowOffsetY = 6; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fillStyle = ok ? PAL.mint : PAL.orange; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 6; x.strokeStyle = PAL.ink; x.stroke(); x.lineWidth = 15; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = PAL.paper; x.beginPath(); if (ok) { x.moveTo(-26, 2); x.lineTo(-7, 22); x.lineTo(28, -20); } else { x.moveTo(-20, -20); x.lineTo(20, 20); x.moveTo(20, -20); x.lineTo(-20, 20); } x.stroke(); x.restore(); }
function tag(x, s, X, Y, k, o = {}) { if (k <= 0) return; x.save(); x.globalAlpha *= cl(k * 3); x.font = (o.wt || 900) + ' ' + (o.fs || 46) + 'px ' + SANS; const w = x.measureText(s).width + (o.fs || 46) * 1.2, h = (o.fs || 46) * 1.75, b = eoB(k); x.translate(X, Y); x.rotate(o.rot || 0); x.scale(.8 + .2 * b, .8 + .2 * b); pill(x, -w / 2, -h / 2, w, h, o.fill, o.r ?? 18); x.fillStyle = o.col || PAL.ink; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 0, 3); x.restore(); }
function drawHUD(_, hx) {
  const t = st.last; hx.clearRect(0, 0, W, H); if (THUMB) return drawThumb(hx);
  // vinyet gelap adegan kriminal
  { const d = win(t, 7.0, 17.0, .9); if (d > .01) { const g = hx.createRadialGradient(470, 830, 380, 470, 830, 1150); g.addColorStop(0, 'rgba(12,8,24,0)'); g.addColorStop(1, 'rgba(12,8,24,.72)'); hx.save(); hx.globalAlpha = d; hx.fillStyle = g; hx.fillRect(0, 0, W, H); hx.restore(); } }
  watermark(hx, t); for (const L of LABELS) label(hx, t, L);
  // panah gerak mesin
  { const a = win(t, 19.5, 21.2, .25); if (a > 0) { hx.save(); hx.globalAlpha = a; hx.lineCap = hx.lineJoin = 'round'; for (let i = 0; i < 3; i++) { const p = P3(MC[0] - 1.6 + ((t * .9 + i / 3) % 1) * 3.6, 3.05, MC[2] + room.zc - MR - .3), q = P3(MC[0] + 9, 3.05, MC[2] + room.zc - MR - .3), f = P3(MC[0] - 9, 3.05, MC[2] + room.zc - MR - .3), an = Math.atan2(q[1] - f[1], q[0] - f[0]); hx.save(); hx.translate(p[0], p[1]); hx.rotate(an); for (const [w, c] of [[20, PAL.ink], [10, PAL.mark]]) { hx.lineWidth = w; hx.strokeStyle = c; hx.beginPath(); hx.moveTo(-16, -22); hx.lineTo(8, 0); hx.lineTo(-16, 22); hx.stroke(); } hx.restore(); } hx.restore(); } }
  // perbandingan
  if (t >= 22.4 && t < 27.75) { hx.save(); hx.globalAlpha = cl((27.75 - t) / .25); const g = P3(-2.3, 6.15, 0), b = P3(2.3, 6.15, 0); tag(hx, 'UTUH', g[0], 405, cl((t - 22.6) / .3)); tag(hx, 'DIPOTONG', b[0], 405, cl((t - 26.05) / .3), { fill: PAL.ink, col: '#fff' }); mark(hx, g[0] + 150, g[1] + 165, true, cl((t - 22.9) / .3)); mark(hx, b[0] + 150, b[1] + 165, false, cl((t - 26.1) / .3)); tag(hx, 'berlaku untuk koin yang aslinya bergerigi', 490, 1285, cl((t - 23.5) / .3), { fs: 28, wt: 700 }); hx.restore(); }
  if (t >= 28.0 && t < 30) { const c = P3(-2.3, 6.15, 0); hx.save(); hx.globalAlpha = win(t, 28.0, 30, .2); for (let i = 0; i < 3; i++) { const k = (t * .8 + i / 3) % 1; hx.beginPath(); hx.arc(c[0], c[1], 350 + k * 110, 0, 7); hx.lineWidth = 8 * (1 - k); hx.strokeStyle = PAL.mint; hx.stroke(); } tag(hx, 'Kikis sedikit, langsung ketahuan', 490, 1230, cl((t - 28.4) / .3), { fs: 40 }); mark(hx, c[0] + 255, c[1] - 255, true, cl((t - 28.2) / .3), 66); hx.restore(); }
  // dompet
  if (t >= 30.6 && t < 34.3) { hx.save(); hx.globalAlpha = cl((34.3 - t) / .2); tag(hx, 'CEK DOMPET KALIAN', 490, 420, cl((t - 30.74) / .3), { fs: 66, rot: -.03 }); tag(hx, 'SEKARANG!', 490, 540, cl((t - 31.46) / .3), { fs: 66, fill: PAL.mint, rot: .02 }); hx.restore(); }
  // ikuti + komentar
  if (t >= 36.2 && t < 40.4) { hx.save(); hx.globalAlpha = 1 - seg(t, 40.0, 40.35); const k = cl((t - 36.4) / .35), on = t >= 37.3, pr = win(t, 37.15, 37.45, .12); if (k > 0) { hx.save(); hx.translate(490, 470); hx.scale(eoB(k) * (1 - .08 * pr), eoB(k) * (1 - .08 * pr)); pill(hx, -270, -75, 540, 150, on ? PAL.mint : PAL.orange); hx.fillStyle = on ? PAL.ink : '#fff'; hx.font = '900 76px ' + SANS; hx.textAlign = 'center'; hx.textBaseline = 'middle'; hx.fillText(on ? '✓ Diikuti' : '+ Ikuti', 0, 5); hx.restore();
      const cu = seg(t, 36.7, 37.2), cx = lerp(800, 650, cu), cy = lerp(700, 505, cu); hx.save(); hx.globalAlpha *= win(t, 36.6, 38.0, .2); hx.translate(cx, cy); hx.scale(1.5, 1.5); hx.beginPath(); [[0, 0], [0, 46], [12, 36], [21, 56], [31, 52], [22, 32], [38, 32]].forEach((p, i) => hx[i ? 'lineTo' : 'moveTo'](...p)); hx.closePath(); hx.fillStyle = '#fff'; hx.fill(); hx.lineWidth = 4; hx.lineJoin = 'round'; hx.strokeStyle = PAL.ink; hx.stroke(); hx.restore(); }
    [['Baru tahu, ternyata gara-gara maling!', 38.1, 470, 1060], ['Koinku masih ada yang bergerigi', 38.6, 540, 1165], ['Tulis pendapat kalian...', 39.15, 490, 1275]].forEach(([s, t0, X, Y], i) => tag(hx, s, X, Y, cl((t - t0) / .3), { fs: 36, wt: 700, r: 30, fill: i === 2 ? '#fff' : PAL.paper, col: i === 2 ? PAL.mute : PAL.ink })); hx.restore(); }
  badge(hx, t); if (t < 5.1) TH.hookTitle(hx, HOOK, t);
  // subtitle: skala .88, y 1363-1507
  for (const p of CAPTIONS) if (t >= p.t0 && t < p.t1) { const two = p.words.some(w => w.nl), s = .88; hx.save(); hx.globalAlpha = cl((p.t1 - t) / .1); hx.shadowColor = 'rgba(0,0,0,.45)'; hx.shadowBlur = 12; hx.shadowOffsetY = 5; hx.scale(s, s); TH.caption(hx, p.words.map(q => ({ ...q, t: q.t - p.t0 })), t - p.t0, { y: (two ? 1418 : 1457) / s, cx: 500 / s, maxW: 880 }); hx.restore(); }
  // kabut pindah set
  for (const c of CUTS) { const v = 1 - sm(Math.abs(t - c) / .22); if (v > 0) { hx.save(); hx.globalAlpha = v; hx.fillStyle = c === 22.4 ? '#1f1c48' : '#f7e6cd'; hx.fillRect(0, 0, W, H); hx.restore(); } }
}
function drawThumb(x) {
  { const g = x.createRadialGradient(500, 1010, 330, 500, 1010, 1150); g.addColorStop(0, 'rgba(12,8,24,0)'); g.addColorStop(1, 'rgba(12,8,24,.85)'); x.fillStyle = g; x.fillRect(0, 0, W, H); const h = x.createLinearGradient(0, 0, 0, 760); h.addColorStop(0, 'rgba(12,8,24,.75)'); h.addColorStop(.6, 'rgba(12,8,24,.5)'); h.addColorStop(1, 'rgba(12,8,24,0)'); x.fillStyle = h; x.fillRect(0, 0, W, 760); }
  tag(x, 'SEJARAH UANG', 540, 410, 1, { fs: 30, wt: 800, r: 30, fill: PAL.orange, col: '#fff' });
  const line = (s, y, fill, col) => { x.save(); x.font = '900 92px ' + SANS; x.textAlign = 'center'; x.textBaseline = 'middle'; const w = x.measureText(s).width + 56; x.fillStyle = PAL.ink; x.beginPath(); x.roundRect(540 - w / 2 + 9, y - 52 + 9, w, 104, 14); x.fill(); x.fillStyle = fill; x.beginPath(); x.roundRect(540 - w / 2, y - 52, w, 104, 14); x.fill(); x.lineWidth = 5; x.strokeStyle = PAL.ink; x.stroke(); x.fillStyle = col; x.fillText(s, 540, y + 5); x.restore(); };
  line('GERIGI KOIN', 512, PAL.paper, PAL.ink); line('ANTI MALING?', 624, PAL.mark, PAL.ink);
  x.save(); x.font = '700 30px ' + SANS; x.textAlign = 'center'; x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 8; x.fillStyle = 'rgba(255,255,255,.85)'; x.fillText('@dijelaskeun', 540, 1390); x.restore();
}
st.start({ draw: drawHUD });

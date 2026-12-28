// Modul bongkar: badan terbelah + bagian terangkat (explode) + garis pemandu + kamera terbang ke tiap bagian (fokus) + label otomatis.
// Bagian datang dari subject.js (prosedural atau GLB), jadi modul ini tidak tahu isi bagiannya.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeAO } from './post.js';
import { eio, cl } from './rng.js';
import { frameDistance, placeOrbit, project, screenRect, screenHull } from './camera.js';
import { makeHeat } from './heat.js';

// cfg: { defs, parts, body:{group}, rigPos, rigRot:[x,y,z], ex, focus, ra, az, el, baseZoom, bodyFocus:'hide'|'fade', bg, envIntensity, exposure,
//   api.shiftX/shiftY (px), api.lightK (kali intensitas semua lampu + env). dynamic:true + focusFit:true (fokus dibingkai dari kotak bagian + api.fitMx/fitMy, api.focusAz memutar; api.shiftY geser isi (px); api.push dorongan zoom >=1) (mode animasi: api.ex / api.exFn(id,i) / api.camId + api.camK / api.azOff / api.elOff diatur tiap frame dari luar),
//   guideMode:'center'|'corners' (4 sudut bagian), heat:{ idBagian: spesifikasi makeHeat }, heatI (intensitas), fit:'orbit' (bingkai dari proyeksi sudut kamera), lights:'default'|'none', focusOthers:'fade'|'hide' }
// titikKamera boleh punya anchor:'namaJangkar' (target = jangkar bagian itu) selain dx/dy.
export function makeExplain(st, cfg) {
  const { rd, sc, W, H } = st, { defs, parts, body } = cfg, ex = cfg.ex ?? 1; let focus = cfg.focus || '';
  const  ra = (cfg.ra ?? 0) * Math.PI / 180;
  rd.toneMappingExposure = cfg.exposure ?? 1.1; if (cfg.bg) sc.background = cfg.bg;
  { const pm = new THREE.PMREMGenerator(rd); sc.environment = pm.fromScene(new RoomEnvironment(), .04).texture; sc.environmentIntensity = cfg.envIntensity ?? .8; }
  const cam = new THREE.PerspectiveCamera(30, W / H, .5, 300); if (cfg.shiftY) cam.setViewOffset(W, H, 0, cfg.shiftY, W, H);   // shiftY px: geser isi bingkai (+ = ke atas)
  let rimL = null, rim2L = null;
  if (cfg.lights !== 'none') {
  sc.add(new THREE.HemisphereLight('#cfe8ff', '#20323c', .5)); const key = new THREE.DirectionalLight('#ffe3bf', 2.8); key.position.set(-8, 14, 16); sc.add(key);
  const rim = new THREE.DirectionalLight('#8fd0ff', focus ? 5.5 : 1.8); rimL = rim; rim.position.set(9, 5, -12); sc.add(rim);
  const rim2 = new THREE.DirectionalLight('#a8dcff', focus ? 3 : 0); rim2L = rim2; rim2.position.set(-9, 6, -10); sc.add(rim2);
  const fillL = new THREE.PointLight('#ffd9c0', 60, 40, 1.6); fillL.position.set(4, 3, 10); sc.add(fillL); }
  const LS = []; sc.traverse(o => { if (o.isLight) LS.push([o, o.intensity]); });   // intensitas dasar semua lampu (untuk api.lightK)
  const rig = new THREE.Group(); rig.position.set(...(cfg.rigPos || [0, 0, 0])); sc.add(rig); rig.add(body.group); rig.updateMatrixWorld();
  const guides = {}, byId = Object.fromEntries(defs.map(d => [d.id, d]));
  const gmat = () => new THREE.LineDashedMaterial({ color: '#ffffff', dashSize: .2, gapSize: .14, transparent: true, opacity: .75 }), corner = {}, corners = cfg.guideMode === 'corners';
  for (const d of defs) { rig.add(parts[d.id]);
    if (corners) { const P = parts[d.id]; P.position.set(0, 0, 0); P.rotation.set(0, 0, 0); rig.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(P); corner[d.id] = [[b.min.x, b.min.z], [b.max.x, b.min.z], [b.max.x, b.max.z], [b.min.x, b.max.z]]; }
    const pts = corners ? Array.from({ length: 8 }, () => new THREE.Vector3()) : [new THREE.Vector3(), new THREE.Vector3()], ln = corners ? new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), gmat()) : new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), gmat()); rig.add(ln); guides[d.id] = ln; }
  if (cfg.rigRot) rig.rotation.set(...cfg.rigRot);
  // overlay panas per bagian (menempel pada bagian, ikut terangkat)
  const heats = {}; if (cfg.heat && cfg.heatOn !== false) for (const id in cfg.heat) { const h = makeHeat(cfg.heat[id]); parts[id].add(h.group); heats[id] = h; }
  const orig = new WeakMap(), mats = m => m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : [];
  const fade = (o, a) => o.traverse(m => { mats(m).forEach(mt => { if (!orig.has(mt)) orig.set(mt, { t: mt.transparent, o: mt.opacity, d: mt.depthWrite }); mt.transparent = true; mt.opacity = a; mt.depthWrite = a >= 1; mt.needsUpdate = true; }); });
  const unfade = o => o.traverse(m => { mats(m).forEach(mt => { const s0 = orig.get(mt); if (s0 && mt.opacity !== s0.o) { mt.transparent = s0.t; mt.opacity = s0.o; mt.depthWrite = s0.d; mt.needsUpdate = true; } }); });
  const setA = (o, a) => a >= .999 ? unfade(o) : fade(o, a);
  if (focus) { for (const id in heats) if (id !== focus) heats[id].group.visible = false; if ((cfg.bodyFocus || 'hide') === 'hide') body.group.visible = false; else fade(body.group, .06); for (const d of defs) if (d.id !== focus) { if (cfg.focusOthers === 'hide') parts[d.id].visible = false; else fade(parts[d.id], .15); } }
  const post = makeAO(rd, sc, cam, W, H, { ao: false, msaa: true }); post.tilt.str.value = 0; post.tilt.haze.value = 0;
  const az = cfg.az ?? .1, el = cfg.el ?? .12, baseZoom = cfg.baseZoom ?? 1;
  const layout = (e0, t = 0) => { defs.forEach((d, di) => { const e = api.exFn ? eio(cl(api.exFn(d.id, di))) : e0, c = d.posisiAsal, o = d.offsetExplode, P = parts[d.id];
      P.position.set(c[0] + o[0] * e, c[1] + o[1] * e, (c[2] || 0) + o[2] * e); P.rotation.set(0, (d.rotAwal || 0) + (focus === d.id ? ra : 0) + (focus ? 0 : Math.sin(t * .8) * .06), 0);
      const a = guides[d.id].geometry.attributes.position;
      if (corners) { corner[d.id].forEach(([cx, cz], k) => { a.setXYZ(k * 2, c[0] + cx, c[1], (c[2] || 0) + cz); a.setXYZ(k * 2 + 1, P.position.x + cx, P.position.y, P.position.z + cz); }); } else { a.setXYZ(0, c[0], c[1], c[2] || 0); a.setXYZ(1, P.position.x, P.position.y, P.position.z); }
      a.needsUpdate = true; guides[d.id].computeLineDistances(); guides[d.id].visible = e > .02 && !focus && !(api.camK > .02); });
    rig.updateMatrixWorld(); };
  const overview = () => { const hid = Object.values(heats).map(h => [h.group.parent, h.group]); hid.forEach(([p, g]) => p.remove(g)); const b = new THREE.Box3().setFromObject(rig); hid.forEach(([p, g]) => p.add(g)); const c = b.getCenter(new THREE.Vector3());
    if (cfg.fit !== 'orbit') return { c, d: frameDistance(b, { aspect: W / H }) };
    // fit 'orbit': jarak dihitung dari proyeksi 8 sudut kotak ke sumbu kanan/atas kamera pada sudut az/el yang dipakai
    const az0 = cfg.az ?? .1, el0 = cfg.el ?? .12, dir = new THREE.Vector3(Math.sin(az0) * Math.cos(el0), Math.sin(el0), Math.cos(az0) * Math.cos(el0)), rt = new THREE.Vector3(0, 1, 0).cross(dir).normalize(), up = dir.clone().cross(rt).normalize();
    let w = 0, h = 0, dp = 0; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const v = new THREE.Vector3(x, y, z).sub(c); w = Math.max(w, Math.abs(v.dot(rt))); h = Math.max(h, Math.abs(v.dot(up))); dp = Math.max(dp, v.dot(dir)); }
    const tn = Math.tan(15 * Math.PI / 180); return { c, d: Math.max(w * (cfg.fitMx ?? 1.1) / (tn * W / H), h * (cfg.fitMy ?? 1.12) / tn) + dp }; };
  const api = { cam, post, rig, zoom: baseZoom, focus, ex: null, exFn: null, camId: '', camK: 0, azOff: 0, elOff: 0, shiftX: 0, shiftY: 0, lightK: 1, push: 1, focusAz: 0, fitMx: 1.2, fitMy: 1.4 };
  api.proj = (id, an) => { const P = parts[id], v = P.localToWorld(P.userData.anchors[an].clone()); return project(cam, W, H, v); };
  const noHeat = fn => { const hid = Object.values(heats).map(h => [h.group.parent, h.group]); hid.forEach(([p, g]) => p.remove(g)); try { return fn(); } finally { hid.forEach(([p, g]) => p.add(g)); } };   // kotak pembatas tanpa overlay panas (gelombang naik melebarkan kotak)
  api.hulls = (hull = screenHull) => noHeat(() => { const R = {}; for (const d of defs) R[d.id] = hull(parts[d.id], cam, W, H); return R; });
  api.rects = () => noHeat(() => { const R = {}; if (body.group.children.length) R.body = screenRect(body.group, cam, W, H); for (const d of defs) R[d.id] = screenRect(parts[d.id], cam, W, H); return R; });
  // pudarkan satu bagian (0..1) + garis pemandunya; panggil SETELAH onFrame (mode dynamic mengembalikan opacity tiap frame)
  api.fade = (id, a, guide = a) => { setA(parts[id], a); parts[id].visible = a > .01; guides[id].material.opacity = .75 * guide; };
  const L = (a, b, k) => k >= 1 ? b : a + (b - a) * k;
  const fitOrbit = (b, az0, el0, mx, my) => { const c = b.getCenter(new THREE.Vector3()), dir = new THREE.Vector3(Math.sin(az0) * Math.cos(el0), Math.sin(el0), Math.cos(az0) * Math.cos(el0)), rt = new THREE.Vector3(0, 1, 0).cross(dir).normalize(), up = dir.clone().cross(rt).normalize();
    let w = 0, h = 0, dp = 0; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const v = new THREE.Vector3(x, y, z).sub(c); w = Math.max(w, Math.abs(v.dot(rt))); h = Math.max(h, Math.abs(v.dot(up))); dp = Math.max(dp, v.dot(dir)); }
    const tn = Math.tan(15 * Math.PI / 180); return { c, d: Math.max(w * mx / (tn * W / H), h * my / tn) + dp }; };
  api.onFrame = t => {
    if (cfg.dynamic) cam.setViewOffset(W, H, api.shiftX || 0, api.shiftY || 0, W, H);
    const e = eio(cl(api.ex ?? ex)); layout(e, t); for (const id in heats) heats[id].update(t, api.heatFn ? api.heatFn(id, t) : (cfg.heatI ?? 1));
    const ov = overview(), fid = cfg.dynamic ? api.camId : focus, fk = cfg.dynamic ? api.camK : (focus ? 1 : 0), az1 = az + api.azOff, el1 = el + api.elOff;
    if (cfg.dynamic) { const k = cl(fk); for (const d of defs) { const o = fid && d.id !== fid ? L(1, api.ghostFn ? api.ghostFn(d.id) : (cfg.ghostA ?? .15), k) : 1; setA(parts[d.id], o); if (heats[d.id]) heats[d.id].group.visible = !(fid && d.id !== fid && k > .3); } setA(body.group, 1 - k * (cfg.bodyFocus === 'fade' ? .94 : 1));
      const lk = api.lightK; for (const [l, i0] of LS) if (l !== rimL && l !== rim2L) l.intensity = i0 * lk; sc.environmentIntensity = (cfg.envIntensity ?? .8) * lk;
      if (rimL) { rimL.intensity = L(1.8, 5.5, k) * lk; rim2L.intensity = L(0, 3, k) * lk; } }
    if (fid && fk > 0) {
      const F = byId[fid].titikKamera, P = parts[fid], k = cl(fk), Faz = F.az + api.focusAz; let tg = (F.anchor ? P.localToWorld(P.userData.anchors[F.anchor].clone()) : P.getWorldPosition(new THREE.Vector3())).add(new THREE.Vector3(F.dx || 0, F.dy || 0, 0)), Fd = F.d;
      if (cfg.focusFit) { const fz = fitOrbit(noHeat(() => new THREE.Box3().setFromObject(P)), Faz, F.el, api.fitMx, api.fitMy); tg = fz.c; Fd = fz.d; }
      const tgt = ov.c.clone().lerp(tg, k >= 1 ? 1 : k), dd = L(ov.d / (api.push || 1), Fd, k);
      placeOrbit(cam, k >= 1 ? tg : tgt, dd, L(az1, Faz, k), L(el1, F.el, k)); api.zoom = baseZoom * ov.d / dd;
      const v = tgt.clone().project(cam); post.tilt.str.value = (cfg.tiltStr ?? 14) * k; post.tilt.center.value = (v.y + 1) / 2; post.tilt.width.value = .16;
    } else { const pu = api.push || 1; placeOrbit(cam, ov.c, ov.d / pu, az1, el1); api.zoom = baseZoom * pu; if (cfg.dynamic) post.tilt.str.value = 0; }
    cam.updateMatrixWorld();
  };
  return api;
}

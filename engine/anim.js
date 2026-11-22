// Gerak umum: rantai kamera berkeyframe, kabut transisi, animasi bongkar berurutan, ketik label, gerak hidup (goyang, riak, drift).
// Tidak tahu isi topik: adegan memanggil fungsi ini dari onFrame(t).
import * as THREE from 'three';
import { eio, cl, lerp } from './rng.js';

export const eoBack = (x, s = 1.2) => { x = cl(x); const c = s + 1; return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };   // ease out dengan overshoot ringan
export const EASE = { eio: x => eio(cl(x)), lin: x => cl(x), out: x => 1 - Math.pow(1 - cl(x), 3), back: eoBack };
const lerpArr = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

// keys: [{ t, scene, target:[x,y,z], zoom, azimuth, elevation, ease:'eio'|'lin'|'out'|'back', ...lainnya (disalin) }].
// Tiap adegan hanya memakai keyframe miliknya. Hasil: { scene, local (waktu sejak keyframe pertama adegan), pose:{target,zoom,az,el}, switches:[t...] }
export function makeChain(keys) {
  const ks = keys.slice().sort((a, b) => a.t - b.t), switches = []; ks.forEach((k, i) => { if (i && k.scene !== ks[i - 1].scene) switches.push(k.t); });
  const sceneAt = t => { let s = ks[0].scene; for (const k of ks) if (k.t <= t) s = k.scene; return s; };
  const poseAt = (t, scene) => {
    const own = ks.filter(k => k.scene === scene); if (!own.length) return null;
    if (t <= own[0].t) return own[0];
    for (let i = 1; i < own.length; i++) if (t <= own[i].t) { const a = own[i - 1], b = own[i], e = (EASE[b.ease || 'eio'] || eio)((t - a.t) / (b.t - a.t));
      return { ...b, target: lerpArr(a.target, b.target, e), zoom: lerp(a.zoom, b.zoom, e), azimuth: lerp(a.azimuth ?? 0, b.azimuth ?? 0, e), elevation: lerp(a.elevation ?? 0, b.elevation ?? 0, e) }; }
    return own[own.length - 1];
  };
  return { keys: ks, switches, at(t) { const scene = sceneAt(t), p = poseAt(t, scene), first = ks.find(k => k.scene === scene).t; return { scene, local: t - first, pose: p }; } };
}

// Kabut transisi: pada tiap saat pindah adegan s, v naik 0..max lalu turun; warna bergeser dari warna adegan lama ke warna adegan baru. opts: { half, max, hold } (hold = lama puncak, detik).
// transitions: [{ t, from:[r,g,b], to:[r,g,b], half?, max?, hold? }]. Hasil: { v, col } atau null.
export const veil = (t, transitions, def = {}) => { let best = null; for (const tr of transitions) { const half = tr.half ?? def.half ?? .3, mx = tr.max ?? def.max ?? .45, hold = tr.hold ?? def.hold ?? .12, d = Math.abs(t - tr.t), v = mx * eio(cl((half - d) / (half - hold / 2)));
    if (v > 0 && (!best || v > best.v)) best = { v, col: lerpArr(tr.from, tr.to, eio(cl((t - tr.t) / (2 * half) + .5))).map(Math.round) }; } return best; };
export function drawVeil(x, W, H, vv) { if (!vv || vv.v <= .004) return; x.save(); const c = vv.col, g = x.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, H * .75); g.addColorStop(0, `rgba(${c},${vv.v * .85})`); g.addColorStop(1, `rgba(${c},${vv.v})`); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore(); }

// Kamera ortografis dari target, zoom relatif (zoom 1 = lebar VW0), azimut/elevasi (rad), jarak DIST.
export function orthoPose(cam, { target, zoom, az, el, VW0, aspect, DIST = 70 }) {
  const VW = VW0 / zoom, VH = VW / aspect; cam.left = -VW / 2; cam.right = VW / 2; cam.top = VH / 2; cam.bottom = -VH / 2; cam.updateProjectionMatrix();
  const [tx, ty, tz] = target; cam.position.set(tx + DIST * Math.cos(el) * Math.sin(az), ty + DIST * Math.sin(el), tz + DIST * Math.cos(el) * Math.cos(az)); cam.lookAt(tx, ty, tz); cam.updateMatrixWorld(); return VW;
}
// Drift kamera saat diam: pergeseran sudut kecil per detik (frac ~ 1%/s dari nilai).
export const drift = (t, frac = .01, ph = 0) => ({ az: Math.sin(t * .7 + ph) * frac * 2.2, el: Math.sin(t * .5 + ph + 1.3) * frac * 1.2, zoom: 1 + Math.sin(t * .6 + ph) * frac * .6 });

// Animasi bongkar berurutan: kemajuan 0..1 untuk bagian ke-i. t0 mulai, dur lama tiap bagian, step jeda antar bagian. Ease back ringan.
export const stagger = (t, t0, i, { step = .15, dur = .6, ease = 'back' } = {}) => (EASE[ease] || eoBack)((t - t0 - i * step) / dur);
// Menutup kembali: kebalikan, dengan urutan terbalik.
export const unstagger = (t, t0, i, n, o = {}) => 1 - stagger(t, t0, n - 1 - i, { ...o, ease: 'eio' });
// Jumlah huruf yang sudah diketik (cps huruf/detik) sejak t0.
export const typeLen = (t, t0, cps = 30) => Math.max(0, Math.floor((t - t0) * cps));

// Sapuan cutaway: r 0..1 dalam dur detik mulai t0 (kepala ke ekor), dan penutupan.
export const sweep = (t, t0, dur = .6) => eio(cl((t - t0) / dur));

// Gerak hidup: goyang daun (objek userData.sway), riak cincin, gelembung. Semua murni fungsi waktu.
export function swayTrees(root, t, amp = .02) { let i = 0; root.traverse(o => { if (o.userData && o.userData.sway) { const ph = (o.position.x * .7 + o.position.z * 1.3) % 6.28; o.rotation.x = Math.sin(t * .8 + ph) * amp; o.rotation.z = Math.cos(t * .65 + ph * 1.2) * amp; i++; } }); return i; }
export function makeRipples(parent, { n = 3, y, x, z, r0 = .3, r1 = 1.6, color = '#ffffff' }) {
  const ms = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.96, 1, 48), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 7; parent.add(m); ms.push(m); }
  return { update(t, speed = .45) { ms.forEach((m, i) => { const f = (t * speed + i / n) % 1; m.scale.setScalar(lerp(r0, r1, f)); m.material.opacity = Math.sin(Math.PI * f) * .5; }); } };
}
// Ikan berenang di tempat: badan menyerong kecil, naik turun, ekor dan sirip bergerak. parts: { group, tail?, fins:[objek...] }.
export function swimFish(f, t, { sp = 1.6, yaw = .06, bob = .03, base = { y: 0, ry: 0 } } = {}) {
  const w = Math.sin(t * sp * 2.2); f.group.rotation.y = base.ry + w * yaw; f.group.position.y = base.y + Math.sin(t * sp) * bob;
  if (f.tail) f.tail.rotation.y = Math.sin(t * sp * 2.2 - .9) * .42; (f.fins || []).forEach((o, i) => { o.rotation.z = (o.userData.rz0 ?? (o.userData.rz0 = o.rotation.z)) + Math.sin(t * sp * 1.6 + i) * .1; });
}

// Aturan umum kamera: kotak (px layar, [x0,y0,x1,y1]) harus tetap di dalam bingkai dengan margin. Mengembalikan { s, dx, dy }:
// s <= 1 = pengali zoom maksimum (skala terhadap pusat layar), dx/dy = geser isi (px) setelah diskala, supaya kotak masuk margin.
// Opsi center:[cx,cy] (bobot w 0..1) menarik pusat kotak ke titik itu. Pemakai: ortho -> zoom *= s, target digeser; perspektif -> push *= s, shiftX/shiftY = -dx/-dy.
export function clampToBox(r, W, H, { margin = .06, center = null, w = 1, minS = 0 } = {}) {
  const mx = W * margin, my = H * margin, bw = r[2] - r[0], bh = r[3] - r[1];
  const s = Math.max(minS, Math.min(1, (W - 2 * mx) / bw, (H - 2 * my) / bh)), X = v => W / 2 + s * (v - W / 2), Y = v => H / 2 + s * (v - H / 2);
  let x0 = X(r[0]), x1 = X(r[2]), y0 = Y(r[1]), y1 = Y(r[3]), dx = 0, dy = 0;
  if (center) { dx = w * (center[0] - (x0 + x1) / 2); dy = w * (center[1] - (y0 + y1) / 2); x0 += dx; x1 += dx; y0 += dy; y1 += dy; }
  if (x0 < mx) { dx += mx - x0; x1 += mx - x0; } else if (x1 > W - mx) dx += W - mx - x1;
  if (y0 < my) dy += my - y0; else if (y1 > H - my) dy += H - my - y1;
  return { s, dx, dy };
}

// Debu cahaya pelan: titik lembut hanyut ke atas, murni fungsi waktu. opts: { n, box:[x,y,z], center:[x,y,z], size, color, opacity, speed }
export function makeDust(parent, { n = 140, box = [16, 12, 10], center = [0, 0, 0], size = .16, color = '#d6c8ff', opacity = .5, speed = .12 } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 1, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.4, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c), geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), seed = Array.from({ length: n }, (_, i) => { let s = (i * 2654435761 + 12345) >>> 0; const r = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; return [r(), r(), r(), .4 + r() * .8]; });
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: tex, size, sizeAttenuation: true, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, color })); pts.frustumCulled = false; pts.renderOrder = 3; parent.add(pts);
  const update = t => { for (let i = 0; i < n; i++) { const [a, b, d, v] = seed[i]; pos[i * 3] = center[0] + (a - .5) * box[0] + Math.sin(t * .3 * v + i) * .35; pos[i * 3 + 1] = center[1] + (((b + t * speed * v / box[1] * 4) % 1) - .5) * box[1]; pos[i * 3 + 2] = center[2] + (d - .5) * box[2] + Math.cos(t * .25 * v + i * 1.7) * .3; } geo.attributes.position.needsUpdate = true; };
  update(0); return { points: pts, update };
}

// Pelari halus: badan dan kepala satu mesh bertulang (bobot lunak), lengan dan kaki selongsong menyambung yang dibentuk ulang tiap frame, tangan bisa menggenggam gelas.
// Hadap = -x. userData: body(pose) -> gerakkan tulang; lip() -> titik mulut dunia; limbs(pose) -> lengan, kaki, jari (setelah gelas diletakkan).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { sideHalf, surf, SKIN, SHIRT, BAND } from './body.js';
import { S, HIP, BASEY } from './world.js';
const V = (...a) => new THREE.Vector3(...a), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, G = (a, s) => Math.exp(-a * a / (s * s)), TAU = Math.PI * 2;
// selongsong dinamis: set(titik, r(u), acuan normal)
function tube(parent, mat, seg, rad, round = true) {
  const n = (seg + 1) * (rad + 1), pos = new Float32Array(n * 3), ix = []; for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, d = a + rad + 1; ix.push(a, a + 1, d, a + 1, d + 1, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setIndex(ix); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; parent.add(m);
  return (curve, rFn, u0 = 0, u1 = 1, ref = V(0, 0, 1)) => { const nr = g.attributes.normal.array;
    for (let i = 0; i <= seg; i++) { const w = i / seg, u = u0 + (u1 - u0) * w, c = curve.getPoint(u), T = curve.getTangent(u), N = ref.clone().addScaledVector(T, -ref.dot(T)).normalize(), B = V().crossVectors(T, N); let r = rFn(u); if (round) { const e = Math.min(1, Math.min(w, 1 - w) / .07); r *= Math.sqrt(Math.max(.0004, 1 - (1 - e) * (1 - e))); }
      for (let j = 0; j <= rad; j++) { const a = j / rad * TAU, k = (i * (rad + 1) + j) * 3, x = Math.cos(a), y = Math.sin(a), nx = N.x * x + B.x * y, ny = N.y * x + B.y * y, nz = N.z * x + B.z * y; pos[k] = c.x + nx * r; pos[k + 1] = c.y + ny * r; pos[k + 2] = c.z + nz * r; nr[k] = nx; nr[k + 1] = ny; nr[k + 2] = nz; } }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; };
}
const joint = (p, q, a, b, pole) => { const d = q.clone().sub(p), st = Math.max(1, Math.min(1.28, d.length() / (a + b - .02))); a *= st; b *= st; const L = cl(d.length(), .2, a + b - .015), u = d.normalize(), k = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - k * k)), n = pole.clone().addScaledVector(u, -pole.dot(u)).normalize(); return [p.clone().addScaledVector(u, k).addScaledVector(n, h), p.clone().addScaledVector(u, L)]; };
// kurva lentur bahu-siku-tangan: siku dibulatkan
const bend = (p, e, q, soft = .13) => new THREE.CatmullRomCurve3([p, p.clone().lerp(e, .55), e.clone().lerp(p.clone().lerp(q, .5), soft), e.clone().lerp(q, .45), q], false, 'centripetal');
const mix = (stops, u) => { let i = 0; while (i < stops.length - 2 && u > stops[i + 1][0]) i++; const [a, x] = stops[i], [b, y] = stops[i + 1]; return x + (y - x) * sm(a, b, u); };
const ARM = u => mix([[0, .2], [.12, .225], [.3, .185], [.5, .135], [.66, .15], [.92, .095], [1, .09]], u), LEG = u => mix([[0, .3], [.2, .3], [.47, .185], [.55, .175], [.7, .2], [.93, .11], [1, .11]], u);
export function runner() {
  const root = new THREE.Group(), up = new THREE.Group(); up.scale.setScalar(S); up.position.y = BASEY; root.add(up);
  // tulang (satuan badan): panggul, tulang belakang, dada, kepala, mata
  const B = {}, bone = (n, y, par) => { const b = new THREE.Bone(); b.userData.y = y; b.position.y = y - (par ? par.userData.y : 0); (par || up).add(b); B[n] = b; return b; };
  bone('hip', -5.2); bone('spine', -3.4, B.hip); bone('chest', -1.6, B.spine); bone('head', .7, B.chest); bone('eye', 3.06, B.head); const list = [B.hip, B.spine, B.chest, B.head, B.eye];
  const src = new THREE.Group(); src.add(sideHalf(-1), sideHalf(1));
  { const sw = new THREE.MeshPhysicalMaterial({ color: '#e4f5ff', roughness: .05, clearcoat: 1, transparent: true, opacity: .85 }); for (const [y, th, k] of [[3.62, .42, 1], [3.55, .95, .8], [2.72, 1.12, 1], [2.4, .98, .75], [1.25, 1.2, .9]]) { const p = surf(y, th, 1, .02), m = new THREE.Mesh(new THREE.SphereGeometry(.075 * k, 14, 10), sw); m.position.copy(p); m.scale.set(.6, 1.35, .6); src.add(m); } }
  src.updateMatrixWorld(true); up.updateMatrixWorld(true); const skel = new THREE.Skeleton(list), skins = [];
  src.traverse(o => { if (!o.isMesh) return; const g = o.geometry.clone().applyMatrix4(o.matrixWorld), p = g.attributes.position, si = new Uint16Array(p.count * 4), w = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = sm(-4.9, -3.2, y), b = sm(-3.3, -1.5, y), c = sm(-.15, 1.15, y); if (o.userData.eye) { si[i * 4] = 4; w[i * 4] = 1; } else { si.set([0, 1, 2, 3], i * 4); w.set([1 - a, a * (1 - b), b * (1 - c), c], i * 4); } }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); const m = new THREE.SkinnedMesh(g, o.material); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; up.add(m); skins.push(m); });
  root.updateMatrixWorld(true); skel.calculateInverses(); skins.forEach(m => m.bind(skel, m.matrixWorld));
  const mt = (c, r = .62) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, side: THREE.DoubleSide }), sk = mt(SKIN), sh = mt(SHIRT, .85), sr = mt('#26324a', .85), so = mt('#fbf6ea', .7), or = mt(BAND, .7);
  const seat = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 26), sr); seat.scale.set(.54, .42, .66); seat.castShadow = true; root.add(seat);
  const rb = (w, h, d, r, m, x, y) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 6, r), m); o.position.set(x, y, 0); o.castShadow = o.receiveShadow = true; return o; };
  const L = {}; for (const s of [-1, 1]) { const foot = new THREE.Group(), toe = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), so); toe.scale.set(.36, .16, .165); toe.position.set(-.16, .13, 0); toe.castShadow = true; const heel = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), so); heel.scale.set(.2, .19, .15); heel.position.set(.06, .17, 0); foot.add(toe, heel, rb(.68, .09, .3, .045, or, -.13, .045)); root.add(foot);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), sk); palm.castShadow = true; root.add(palm);
    L[s] = { foot, palm, arm: tube(root, sk, 40, 20), slv: tube(root, sh, 18, 24, false), hem: tube(root, sh, 4, 24, false), leg: tube(root, sk, 40, 22), sho: tube(root, sr, 20, 26, false), hem2: tube(root, sr, 4, 26, false), sock: tube(root, so, 8, 20, false), f: [0, 1, 2, 3, 4].map(() => tube(root, sk, 12, 10)) }; }
  const loc = (b, x, y, z) => root.worldToLocal(B[b].localToWorld(V(x, y - B[b].userData.y, z)));
  let K = 0;
  root.userData.body = ({ t, dist, run, near = 0, sip = 0, gulp = 0, reach = 0 }) => {
    const ph = -dist / 2.7 * TAU, c = Math.cos(ph), c2 = Math.cos(2 * ph + .5), idle = 1 - run, br = Math.sin(t * 3.4) * idle, swt = Math.sin(t * .9) * idle; K = ph;
    up.position.set(-.03 * reach, BASEY + run * (.075 * c2 - .05) + br * .012 - .02 * reach, swt * .03); B.hip.rotation.set(run * .05 * c + swt * .015, run * .16 * c, run * .1);
    B.spine.rotation.set(-run * .05 * c - swt * .02, -run * .2 * c, run * .05 + reach * .14 + br * .012 - sip * .03); B.chest.rotation.set(reach * .05, -run * .2 * c - reach * .22, run * .03 + reach * .1 - br * .02 - sip * .05); B.chest.position.y = 1.8 + br * .035;
    B.head.rotation.set(-.02 * swt, run * .24 * c + reach * .14, -run * (.14 - .035 * c2) - reach * .02 - sip * .24 - gulp * .035 + br * .012);   // kepala menstabilkan pandangan, mendongak saat minum
    const bl = [2.1, 4.9, 7.4, 9.6, 12.4, 40.6, 42.4].reduce((m, a) => Math.max(m, G(t - a, .075)), 0); B.eye.scale.y = 1 - .93 * Math.max(bl, sip * .9 * sm(14.6, 15.3, t)); root.updateMatrixWorld(true); };
  root.userData.lip = () => B.head.localToWorld(V(-1.72, 2.12 - .7, 0));
  root.userData.limbs = ({ t, run, near = 0, reach = 0, glass }) => { const inv = root.matrixWorld.clone().invert(), gl = (x, y, z) => V(x, y, z).applyMatrix4(glass.matrixWorld).applyMatrix4(inv), hipC = loc('hip', 0, -5.15, 0); seat.position.copy(hipC).add(V(.0, .02, 0)); seat.rotation.copy(B.hip.rotation);
    for (const s of [-1, 1]) { const q = L[s], f = ((K / TAU + (s > 0 ? 0 : .5)) % 1 + 1) % 1; let fx, fy, pit;   // f 0..0.5 menapak (diam terhadap tanah), 0.5..1 mengayun
      if (f < .5) { fx = -.675 + 2.7 * f; fy = .0; pit = sm(.34, .5, f) * .55 - (1 - sm(0, .1, f)) * .22; } else { const k = (f - .5) * 2, e = k * k * (3 - 2 * k); fx = .675 - 1.35 * e; fy = .95 * Math.pow(Math.sin(Math.PI * Math.pow(k, .8)), 1.15) * (1 - .35 * k); pit = .55 + .75 * Math.sin(Math.PI * Math.min(1, k * 1.25)) * (k < .8 ? 1 : 0) - .77 * sm(.35, 1, k); }
      const st = V(s > 0 ? -.1 : .12, 0, s * .4), foot = V(fx - .05, fy, s * .24).lerp(st, 1 - run), hip = loc('hip', 0, -5.2, s * .92), pi = pit * run, ank = V(foot.x + Math.sin(pi) * .24, foot.y + .24 + Math.abs(Math.sin(pi)) * .16, foot.z), [kn, an] = joint(hip, ank, 1.1, 1.08, V(-1, .05, s * .1)), lc = bend(hip, kn, an, .1), ref = V(0, 0, 1);
      q.leg(lc, LEG, 0, 1, ref); q.sho(lc, u => LEG(u) + .05 + .035 * sm(.2, .44, u), 0, .44, ref); q.hem2(lc, u => LEG(u) + .085 - (u - .44) * 6, .44, .452, ref); q.sock(lc, u => LEG(u) + .022, .86, 1, ref); q.foot.position.set(an.x, an.y - .2, an.z).sub(V(-Math.sin(pi) * .2, (Math.cos(pi) - 1) * .2, 0)); q.foot.rotation.z = pi;
      // lengan: ayunan dari sudut bahu dan siku, lalu menyatu ke genggaman gelas
      const sd = loc('chest', .08, -1.02, s * 1.78), sw = Math.cos(K + (s > 0 ? Math.PI : 0) + .35), g = s > 0 ? near : 0, a1 = run * (.18 + .62 * sw) + .05, a2 = a1 - run * (1.62 - .22 * sw) - .22 - .02 * Math.sin(t * 3.4) * (1 - run), out = s * (.2 + .06 * (1 - run));
      const el0 = sd.clone().add(V(Math.sin(a1), -Math.cos(a1), out).normalize().multiplyScalar(.95)), hd0 = el0.clone().add(V(Math.sin(a2), -Math.cos(a2), -s * run * (.22 + .1 * sw)).normalize().multiplyScalar(.86)), wr = gl(.25, .46, .375), tgt = hd0.clone().lerp(wr, g); tgt.y += Math.sin(g * Math.PI) * .42; const [el, hd] = joint(sd, tgt, .97, .92, V(.55, -.75, s * (.25 + .35 * g)).lerp(el0.clone().sub(sd.clone().lerp(hd0, .5)).normalize(), 1 - g));
      const ac = bend(sd, el, hd), rf = V(0, .3, s).normalize(); q.arm(ac, ARM, 0, 1, rf); q.slv(ac, u => ARM(u) + .045 + .03 * sm(.1, .4, u) - .12 * (1 - sm(0, .07, u)), 0, .4, rf); q.hem(ac, u => ARM(u) + .075 - (u - .4) * 6, .4, .412, rf);
      const d = hd.clone().sub(el).normalize(), n = V(-.25, 0, -s).addScaledVector(d, 0), nn = n.addScaledVector(d, -n.dot(d)).normalize(), sv = V().crossVectors(d, nn).multiplyScalar(s), P = (a, b, c) => hd.clone().addScaledVector(d, a).addScaledVector(nn, b).addScaledVector(sv, c);
      const dW = hd.clone().sub(wr), gf = sm(.45, 1, g), pr = P(.13, .01, 0), pg = gl(.13, .5, .345).add(dW), pc = pr.clone().lerp(pg, g); q.palm.position.copy(pc); q.palm.scale.set(.2, .17, .1); { const m0 = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(d, V().crossVectors(nn, d), nn)), gq = glass.getWorldQuaternion(new THREE.Quaternion()); q.palm.quaternion.copy(m0).slerp(root.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(gq), g); }
      for (let i = 0; i < 5; i++) { const th = i === 4, y = .63 - i * .088, c = (i - 1.5) * -.075, relax = th ? [P(.07, .03, .1), P(.15, .09, .13), P(.23, .13, .1)] : [P(.17, .0, c), P(.27 + .02 * (i % 2), .04, c), P(.3, .13, c), P(.22, .17, c)], rg = .25 + .085 * (th ? .66 : y) / 1.12 + .05, ang = th ? [70, 38, 6] : [78, 118, 160, 196 - i * 5], grip = ang.map(a => gl(Math.cos(a * Math.PI / 180) * rg, th ? .6 + .1 * sm(70, 6, a) : y, Math.sin(a * Math.PI / 180) * rg).add(dW));
        const cv = new THREE.CatmullRomCurve3(relax.map((v, k) => v.lerp(grip[k], gf)), false, 'centripetal'); q.f[i](cv, u => (th ? .05 : .044) - .008 * u, 0, 1, V(.1, 1, .05)); } } };
  return root;
}

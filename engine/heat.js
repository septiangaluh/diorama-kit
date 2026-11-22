// Overlay panas (umum, dipakai topik apa pun): peta panas di permukaan sebuah bagian + garis gelombang panas yang naik.
// Koordinat spot/outline = koordinat bentuk lokal bagian (x, y) di bidang xz bagian (y bentuk = -z, sama dengan ExtrudeGeometry yang diputar -90° di x).
import * as THREE from 'three';

const frag = `varying vec2 vP; varying vec2 vUv; uniform vec4 uSpots[8]; uniform int uN; uniform float uT, uI, uAlpha; uniform sampler2D uMask; uniform vec3 uCool;
vec3 ramp(float h){ vec3 c1 = vec3(.10,.72,.92), c2 = vec3(.96,.90,.20), c3 = vec3(1.,.50,.08), c4 = vec3(.95,.10,.08);
  if (h < .25) return mix(uCool, c1, h / .25); if (h < .5) return mix(c1, c2, (h - .25) / .25); if (h < .75) return mix(c2, c3, (h - .5) / .25); return mix(c3, c4, (h - .75) / .25); }
void main(){ float m = texture2D(uMask, vUv).a; if (m < .05) discard; float h = 0.;
  for (int i = 0; i < 8; i++) { if (i >= uN) break; vec4 s = uSpots[i]; float d = length(vP - s.xy); float fl = 1. + .07 * sin(uT * 3. + float(i) * 1.7 + d * 4.); h += s.w * exp(-(d * d) / (s.z * s.z)) * fl; }
  h = clamp(h * uI * (.45 + .55 * m), 0., 1.); gl_FragColor = vec4(ramp(h), uAlpha * smoothstep(.08, .55, h) * m); }`;   // di luar titik panas transparan penuh: warna asli bagian tetap terbaca
const vert = `varying vec2 vP; varying vec2 vUv; uniform vec2 uC; void main(){ vP = position.xy + uC; vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;

// spec: { w, l, cx, cy, y, spots:[[x,y,r,k]...], outline:[[x,y]...] (opsional; kosong = persegi), alpha, cool:'#2a6df4', waves:{ spots:[[x,y]...], height, count, color } }
export function makeHeat(spec) {
  const { w, l, cx = 0, cy = 0, y = .01, spots = [], outline = null, alpha = .6, cool = '#2a64f0' } = spec;
  const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d'); x.filter = 'blur(5px)'; x.fillStyle = '#fff'; x.beginPath();
  const px = (X) => (X - (cx - w / 2)) / w * N, py = (Y) => (1 - (Y - (cy - l / 2)) / l) * N;
  if (outline) outline.forEach(([X, Y], i) => i ? x.lineTo(px(X), py(Y)) : x.moveTo(px(X), py(Y))); else x.rect(8, 8, N - 16, N - 16); x.closePath(); x.fill();
  const mask = new THREE.CanvasTexture(cv);
  const sp = Array.from({ length: 8 }, (_, i) => spots[i] ? new THREE.Vector4(...spots[i]) : new THREE.Vector4(0, 0, 1, 0));
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, vertexShader: vert, fragmentShader: frag,
    uniforms: { uSpots: { value: sp }, uN: { value: Math.min(8, spots.length) }, uT: { value: 0 }, uI: { value: 1 }, uAlpha: { value: alpha }, uMask: { value: mask }, uCool: { value: new THREE.Color(cool) }, uC: { value: new THREE.Vector2(cx, cy) } } });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, l), mat); mesh.position.set(cx, y, -cy); mesh.rotation.x = -Math.PI / 2; mesh.renderOrder = 20;
  const group = new THREE.Group(); group.add(mesh); const waves = spec.waves ? makeWaves(spec.waves, y) : null; if (waves) group.add(waves.group);
  group.userData.isHeat = true;
  return { group, mesh, update(t, I = 1) { mat.uniforms.uT.value = t; mat.uniforms.uI.value = I; if (waves) waves.update(t, I); } };
}

// Garis gelombang panas: beberapa garis tipis (1 px) pendek, naik lalu menghilang. spec: { spots:[[x,y]...], height, count, color, amp, speed }
export function makeWaves({ spots, height = 1.8, count = 4, color = '#ffd9b0', amp = .1, speed = .4, y0 = 0 }, yBase = 0) {
  const group = new THREE.Group(), items = [], N = 36;
  spots.forEach(([sx, sy], si) => { for (let c = 0; c < count; c++) {
    const ph = si * 1.3 + c * 2.1, len = height * .3, pos = new Float32Array(N * 3), al = new Float32Array(N);
    for (let i = 0; i < N; i++) { const f = i / (N - 1); pos.set([sx + (c - (count - 1) / 2) * .2 + amp * Math.sin(f * 8 + ph) * (.4 + f), f * len, -sy + .05 * Math.sin(f * 7 + ph)], i * 3); al[i] = Math.sin(Math.PI * f); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aA', new THREE.BufferAttribute(al, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uO: { value: 0 }, uC: { value: new THREE.Color(color) } }, vertexShader: 'attribute float aA; varying float vA; void main(){ vA = aA; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'varying float vA; uniform float uO; uniform vec3 uC; void main(){ gl_FragColor = vec4(uC, uO * vA); }' }), line = new THREE.Line(g, m);
    line.renderOrder = 21; line.frustumCulled = false; group.add(line); items.push({ line, m, phase: (si * .27 + c * .31) % 1 }); } });
  group.position.y = yBase + y0;
  return { group, update(t, I = 1) { for (const it of items) { const f = (t * speed + it.phase) % 1; it.line.position.y = f * height * .7; it.m.uniforms.uO.value = Math.sin(Math.PI * f) * .85 * Math.min(1, I); } } };
}

// Material dan bentuk dasar bersama.
import * as THREE from 'three';
export const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .9, metalness: 0, ...o });
export const box = (w, h, d, mat, x = 0, y = 0, z = 0, cast = true, recv = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = recv; return m; };
export const gradBG = stops => { const b = document.createElement('canvas'); b.width = 32; b.height = 512; const x = b.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 512); stops.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, 32, 512); const t = new THREE.CanvasTexture(b); t.colorSpace = THREE.SRGBColorSpace; return t; };
// warna dasar diorama (hijau rumput, tanah, tanah liat, dasar gelap, kerikil)
export const PAL = { GRASS: '#c4d487', SOIL: '#7a5a3c', CLAY: '#cdb98e', BASE: '#4a4338', GRAVEL: '#cdbf9a', WATER: '#79b6b4' };

// Latar gradasi + butir halus (tema 'bongkar'): stops [[0,'#..'],...], grain 0..1 (kekuatan butir), vertikal.
export const gradGrainBG = (stops, grain = .05) => { const W = 512, Hh = 1024, b = document.createElement('canvas'); b.width = W; b.height = Hh; const x = b.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, Hh); stops.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
  const im = x.getImageData(0, 0, W, Hh), d = im.data; let s = 1234567; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < d.length; i += 4) { const n = (r() - .5) * 255 * grain; d[i] += n; d[i + 1] += n; d[i + 2] += n; } x.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(b); t.colorSpace = THREE.SRGBColorSpace; return t; };

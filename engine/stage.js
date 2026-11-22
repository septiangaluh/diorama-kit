// Panggung: renderer, adegan, parameter URL, overlay HUD, siklus render untuk lemo-opuscar (window.render, window.READY).
import * as THREE from 'three';
import * as HD from './hud.js';
import { eio, cl, lerp } from './rng.js';
export { THREE, HD, eio, cl, lerp };
export function createStage({ W = 1080, H = 1920 } = {}) {
  const Q = new URLSearchParams(location.search);
  window.DUR = 6; window.READY = false; window.TEXTS = []; window.EV = [];
  const cv = document.getElementById('c'); cv.width = W; cv.height = H; cv.style.width = '100vw'; cv.style.height = 'auto';
  const rd = new THREE.WebGLRenderer({ canvas: cv, antialias: false, preserveDrawingBuffer: true }); rd.setPixelRatio(1); rd.setSize(W, H, false);
  rd.localClippingEnabled = true; rd.toneMapping = THREE.ACESFilmicToneMapping; rd.outputColorSpace = THREE.SRGBColorSpace; rd.shadowMap.enabled = true; rd.shadowMap.type = THREE.PCFSoftShadowMap;
  const st = { W, H, Q, rd, cv, sc: new THREE.Scene(), cam: null, post: null, onFrame: () => {}, zoom: 1, hx: null, assets: null, scene: Q.get('scene'), hud: Q.get('hud'), ho: +(Q.get('ho') ?? 0) };
  // Pasang adegan yang sudah dirakit: { cam, post, onFrame }
  st.begin = (hx, t = 9, rect) => { hx.clearRect(0, 0, W, H); return HD.autoPlate(hx, cv, rect, t); };   // hapus HUD + pelat gelap otomatis di belakang breadcrumb bila latar terang
  st.use = o => { Object.assign(st, o); return st; };
  // Mulai siklus render. draw(t, hx, st) menggambar HUD bila ?hud= ada; minimap = path gambar minimap (opsional).
  st.start = ({ draw, minimap } = {}) => {
    st.last = 0;
    window.render = t => { st.last = t; st.onFrame(t); st.post.composer.render(); if (st.hud && st.hx && st.assets && draw) draw(t, st.hx, st); };
    if (st.hud) { const ov = HD.makeOverlay(); st.hx = ov.getContext('2d'); HD.loadHudAssets(minimap).then(a => { st.assets = a; window.render(st.last ?? 0); window.READY = true; }); } else window.READY = true;
    window.render(0);
  };
  return st;
}

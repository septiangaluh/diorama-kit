// Komposer sendiri: RenderPass + GTAOPass bawaan three + OutputPass (tanpa makePost, kamera ortho aman).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
const tiltShader = { uniforms: { tDiffuse: { value: null }, str: { value: 8 }, center: { value: .55 }, width: { value: .2 }, haze: { value: .25 }, hazeCol: { value: new THREE.Color('#b4c0cb') }, res: { value: new THREE.Vector2(1080, 1920) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse; uniform float str, center, width, haze; uniform vec3 hazeCol; uniform vec2 res;
    void main(){ float d = abs(vUv.y - center); float f = smoothstep(width, width + .38, d); float r = f * str; if (r < .35) { gl_FragColor = vec4(mix(texture2D(tDiffuse, vUv).rgb, hazeCol, f * haze), 1.); return; } vec4 acc = texture2D(tDiffuse, vUv); float w = 1.;
      for (int i = 1; i <= 24; i++) { float a = float(i) * 2.39996; float rr = r * sqrt(float(i) / 24.); vec2 o = vec2(cos(a), sin(a)) * rr / res; acc += texture2D(tDiffuse, vUv + o); w += 1.; }
      vec3 c = acc.rgb / w; c = mix(c, hazeCol, f * haze); gl_FragColor = vec4(c, 1.); }` };
export function makeAO(rd, sc, cam, W, H, o = {}) {
  const composer = o.msaa ? new EffectComposer(rd, new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType })) : new EffectComposer(rd); composer.setSize(W, H);
  composer.addPass(new RenderPass(sc, cam));
  const hide = o.hide || [];
  let gtao = null;
  if (o.ao !== false) {
    gtao = new GTAOPass(sc, cam, W, H); gtao.output = GTAOPass.OUTPUT.Default;
    gtao.updateGtaoMaterial({ radius: o.radius ?? .6, distanceExponent: 1, thickness: o.thickness ?? 2, scale: o.scale ?? 1.2, samples: 16, distanceFallOff: 1, screenSpaceRadius: false });
    gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 4, rings: 2, samples: 16 });
    const orig = gtao.render.bind(gtao); gtao.render = (...a) => { const bg = sc.background, fg = sc.fog; sc.background = null; sc.fog = null; hide.forEach(h => h.visible = false); orig(...a); hide.forEach(h => h.visible = true); sc.background = bg; sc.fog = fg; };
    composer.addPass(gtao); if (o.aoScale) { gtao.setSize(Math.round(W * o.aoScale), Math.round(H * o.aoScale)); }   // aoScale .5 = AO setengah resolusi (jauh lebih cepat di render perangkat lunak)
  }
  composer.addPass(new OutputPass());
  const tilt = new ShaderPass(tiltShader); tilt.uniforms.res.value.set(W, H); composer.addPass(tilt);
  return { composer, gtao, hide, tilt: tilt.uniforms };
}

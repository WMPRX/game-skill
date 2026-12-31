import * as THREE from 'three';
import { BloomEffect, EffectComposer, EffectPass, RenderPass, SMAAEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect } from 'postprocessing';

export function goruntuKur() {
  // Kenar yumuşatma ve ton eşleme efekt zincirinde yapılır; renderer'da açılırsa iki kez uygulanır.
  const renderer = new THREE.WebGLRenderer({ antialias: false, stencil: false, depth: false, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  document.body.prepend(renderer.domElement);

  const sahne = new THREE.Scene();
  sahne.background = new THREE.Color(0x16264a);
  sahne.fog = new THREE.Fog(0x16264a, 35, 90);
  const kamera = new THREE.PerspectiveCamera(60, 1, 0.1, 200);

  sahne.add(new THREE.HemisphereLight(0x9fc4ff, 0x2a2035, 1.4));
  const gunes = new THREE.DirectionalLight(0xffe0b0, 2.6);
  gunes.position.set(18, 30, 12);
  gunes.castShadow = true;
  gunes.shadow.mapSize.set(2048, 2048);
  Object.assign(gunes.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, far: 80 });
  gunes.shadow.normalBias = 0.05;
  sahne.add(gunes);

  const zincir = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType });
  zincir.addPass(new RenderPass(sahne, kamera));
  zincir.addPass(new EffectPass(kamera,
    new BloomEffect({ mipmapBlur: true, luminanceThreshold: 1, intensity: 1.2 }), // yalnızca 1'den parlak yüzeyler ışır
    new SMAAEffect(), new VignetteEffect({ darkness: 0.45 }), new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC })));

  const boyutla = () => {
    renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 1.5 : 2));
    zincir.setSize(innerWidth, innerHeight);
    kamera.aspect = innerWidth / innerHeight;
    kamera.updateProjectionMatrix();
  };
  addEventListener('resize', boyutla);
  boyutla();
  return { sahne, kamera, ciz: (dt) => zincir.render(dt) };
}

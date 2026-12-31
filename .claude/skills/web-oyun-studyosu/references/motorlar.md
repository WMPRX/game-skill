# Motorlar

## Three.js
3B oyunun varsayılanı; ağaç, arazi, efekt ve Postprocessing yalnızca bununla çalışır. Oyun motoru değil çizim kütüphanesidir: döngü, fizik, girdi ve ses sende. Hepsi `assets/sablon` içinde kurulu.

- `WebGLRenderer` kullan. Postprocessing, Spark ve Procedural Terrains `WebGPURenderer` ile çalışmaz.
- Model: `import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'`.
- Aynı nesneden 50+ varsa `InstancedMesh`; yoksa çizim çağrısı sayısı oyunu yavaşlatır. Ölçü: `renderer.info.render.calls`.
- Silinen nesnede `geometry.dispose()` ve `material.dispose()` çağır.
- FPS kamerası: `three/addons/controls/PointerLockControls.js`.

## LittleJS
2B oyunun varsayılanı. Fizik, parçacık, ses (ZzFX), ekran kumandası, tween ve arayüz içindedir; bunlar için ayrı paket ekleme.

```js
import * as LJS from 'littlejsengine';
const { vec2, rgb } = LJS;

class Oyuncu extends LJS.EngineObject {
  constructor(konum) { super(konum, vec2(1), undefined, 0, rgb(1, .5, .2)); this.setCollision(); }
  update() {
    super.update();
    this.velocity.x = LJS.keyDirection().x * .1;
    if (this.groundObject && LJS.keyWasPressed('ArrowUp')) this.velocity.y = .25;
  }
}
LJS.setTouchGamepadEnable(true);
LJS.engineInit(() => {                       // başlangıç
  LJS.setGravity(vec2(0, -.01));             // birim/kare², küçük tut
  const zemin = new LJS.EngineObject(vec2(0, -2), vec2(20, 1), undefined, 0, rgb(.3, .7, .4));
  zemin.setCollision(); zemin.mass = 0;      // kütle 0 = sabit
  new Oyuncu(vec2(0, 4));
}, () => {}, () => {}, () => {}, () => {}, []); // güncelle, sonGüncelle, çiz, sonÇiz, görseller
```
- Modül kullanımında değerler salt okunurdur: `gravity = ...` değil `setGravity(...)`, `setCameraPos(...)`.
- Koordinat birimi karodur, piksel değil; y yukarı artar.
- Karo harita için `TileCollisionLayer`.
- Geliştirme sürümü ekranda bilgi yazısı gösterir; `vite build` küçük üretim sürümünü kendisi seçer.

## PlayCanvas
Görsel sahne editörü istendiğinde ya da proje zaten kullanıyorsa. Kendi ışıma/renk zinciri, parçacığı ve splat desteği vardır.

```js
import * as pc from 'playcanvas';
const o = new pc.AppOptions();
o.graphicsDevice = await pc.createGraphicsDevice(canvas, { deviceTypes: [pc.DEVICETYPE_WEBGL2] });
o.componentSystems = [pc.RenderComponentSystem, pc.CameraComponentSystem, pc.LightComponentSystem];
const app = new pc.AppBase(canvas); app.init(o);
app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW); app.setCanvasResolution(pc.RESOLUTION_AUTO);
const kup = new pc.Entity(); kup.addComponent('render', { type: 'box' }); app.root.addChild(kup);
app.on('update', (dt) => kup.rotate(0, 20 * dt, 0)); app.start();
```
Kullandığın her bileşenin sistemi `componentSystems` listesinde olmalı; eksikse bileşen eklenmez.

## Babylon.js
VR/AR gerektiğinde ya da proje zaten kullanıyorsa.

```js
import { Engine } from '@babylonjs/core/Engines/engine';
import { Scene } from '@babylonjs/core/scene';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import '@babylonjs/core/Materials/standardMaterial'; // varsayılan malzeme
```
Alt yoldan içe aktar; `from '@babylonjs/core'` paketi çok büyütür. Bazı özellikler yan etkili içe aktarma ister ("... needs to be imported" hatası hangisi olduğunu söyler). XR: `scene.createDefaultXRExperienceAsync()`, HTTPS gerekir.

## Q1K3
Paket değil, 2021 js13k yarışmasından küçük bir FPS. Kod üslubu boyuta göre sıkıştırılmıştır; mantığını al, biçimini alma.
```bash
git clone --depth 1 https://github.com/phoboslab/q1k3 /tmp/q1k3
```
| Konu | Dosya |
|---|---|
| Düşman durum makinesi, görüş hattı | `source/entity_enemy.js` ve `entity_enemy_*.js` |
| Silah, atış aralığı | `source/weapons.js`, `source/entity_projectile_*.js` |
| Oyuncu hareketi | `source/entity_player.js` |
| Kapı, tetik alanı | `source/entity_door.js`, `source/entity_trigger_level.js` |

Kod MIT, içindeki Sonant-X zlib lisanslı. Çarpışmayı buradan değil Rapier'den al.

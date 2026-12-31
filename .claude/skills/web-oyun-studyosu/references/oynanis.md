# Oynanış

## Rapier (`@dimforge/rapier3d-compat`, `rapier2d-compat`)
`-compat` sürümü WASM'ı içine gömer; Vite ayarı istemez ve tek HTML içinde çalışır.

```js
import RAPIER from '@dimforge/rapier3d-compat';
await RAPIER.init();                         // her şeyden önce
const dunya = new RAPIER.World({ x: 0, y: -20, z: 0 });
```
- **Sabit adım kullan** (`dunya.timestep = 1/60`, birikim döngüsü, ara kare yumuşatma). Doğrudan `step()` çağırmak 144 Hz ekranda oyunu hızlandırır. Hazır hali `assets/sablon/src/main.js`.
- `ColliderDesc.cuboid` yarım ölçü alır: 2 birimlik kutu için 1.
- Hızlı mermi duvardan geçerse `RigidBodyDesc.dynamic().setCcdEnabled(true)`.
- Çarpışma olayı için çarpışana `setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS)`, adıma `EventQueue`. Olay döngüsünün içinde gövde silme; listeye al, sonra sil.
- Model yüzeyi için `trimesh` yalnızca sabit nesnede; hareketlide `convexHull` ya da kutu.

**Yürüyen karakter** (FPS, macera) dinamik gövde değil, kinematik gövde + denetleyicidir:
```js
const govde = dunya.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0, 1.6, 0));
const kapsul = dunya.createCollider(RAPIER.ColliderDesc.capsule(.5, .4), govde);
const k = dunya.createCharacterController(.02);
k.enableAutostep(.4, .2, true); k.enableSnapToGround(.4);
// her adım; hareket = hız * dt, yerçekimi dahil
k.computeColliderMovement(kapsul, hareket);
const m = k.computedMovement(), p = govde.translation();
govde.setNextKinematicTranslation({ x: p.x + m.x, y: p.y + m.y, z: p.z + m.z });
if (k.computedGrounded()) dikeyHiz = 0;
```
**Arazi:** `RAPIER.ColliderDesc.heightfield(satir, sutun, yukseklik, { x, y: 1, z })`; `yukseklik` `(satir+1)*(sutun+1)` uzunlukta `Float32Array`, sütun öncelikli. Çarpışma yüzeyini bir kez `dunya.debugRender()` ile çizip görüntüyle örtüştüğünü doğrula.

## ZzFX (`zzfx`)
Kullanım `assets/sablon/src/ses.js` içinde. `zzfx(...[, , 925, .04, .1, .2, 1, .3])`: üçüncü sayı frekans, sonraki üçü yükselme, sürme, sönme süresi.
- İlk tıklamada `ZZFX.audioContext.resume()` çağır; yoksa oyun sessiz kalır.
- Çarpma gibi sık olaylara en az 100 ms ara koy.
- `ZZFX.volume` genel ses düzeyi. Oyuna ses kapatma düğmesi ekle.
- Müzik üretmez; müzik gerekiyorsa ses dosyası kullan.

## Camera Controls (`camera-controls`)
Strateji, inşa, inceleme oyunları için. Araç ya da karakter takibinde kullanma; şablondaki yumuşak takip daha uygundur.
```js
import CameraControls from 'camera-controls';
CameraControls.install({ THREE });
const kontrol = new CameraControls(kamera, renderer.domElement);
kontrol.setLookAt(3, 2, 4, 0, 0, 0, false);
kontrol.update(dt);        // her kare, çizimden önce; dt saniye
```
Kurulduktan sonra `kamera.position` değerini elle değiştirme, üstüne yazılır; `setLookAt`, `dollyTo`, `truck` kullan.

## Anime.js 5 (`animejs`)
```js
import { animate } from 'animejs';
animate('#can', { scaleX: [1, .4], duration: 300, ease: 'outQuad' });
const s = { v: 0 };
animate(s, { v: 1500, duration: 600, onUpdate: () => { puan.textContent = Math.round(s.v); } });
```
- İnternetteki `anime({ targets, easing })` örnekleri v3'tür, çalışmaz: hedef ilk argüman, `easing` yerine `ease`.
- Menü ve gösterge içindir. Fizikle hareket eden nesneyi anime etme.
- Can çubuğunda `width` yerine `scaleX`; sayfa düzenini yeniden hesaplatmaz.

## nipplejs 1.x (`nipplejs`)
```js
const kol = nipplejs.create({ zone: bolge, mode: 'dynamic', size: 120 });
kol.on('move', (e) => { x = e.data.vector.x; y = e.data.vector.y; }); // -1..1, y yukarı
kol.on('end', () => { x = y = 0; });
```
- 0.x örneklerindeki `(evt, data)` imzası **artık yok**; tek argüman gelir, veri `e.data` içindedir.
- `zone` öğesinde CSS `position` ve `touch-action: none` olmalı. Yalnızca `(pointer: coarse)` cihazda göster.
- Zıplama ve ateş için ayrı büyük düğme koy (en az 56 px).
- Kol ve klavye aynı `{x, y}` değerini üretsin; oyun kodu kaynağı bilmesin (`girdi.js`).

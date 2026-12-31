# Görüntü kalitesi

"Ucuz duruyor" şikâyetinde sıra: ışık ve gölge → tek renk paleti → sis → ton eşleme → ışıma → efekt. İlk üçü paketsizdir ve en çok farkı onlar yapar.

## Postprocessing (`postprocessing`)
Kurulum `assets/sablon/src/goruntu.js` içinde. three 0.188 ile kurulmaz (`<0.188`).

- `WebGLRenderer({ antialias: false, stencil: false, depth: false })`, zincirde `HalfFloatType`.
- `renderer.toneMapping` ayarlama; `ToneMappingEffect` zincirin sonunda. İkisi birden görüntüyü soldurur.
- `BloomEffect({ mipmapBlur: true, luminanceThreshold: 1 })`: yalnızca 1'den parlak renkler ışır. Işıması istenen nesneye `new THREE.Color(5, 2.4, .5)` gibi 1 üstü renk ver. Eşiği düşürürsen bütün sahne sislenir.
- Efektleri tek `EffectPass` içinde topla; birleştirilip tek geçişte çizilir.
- Boyut değişince `composer.setSize(...)`, `renderer.setSize` değil.
- three'nin kendi `three/addons/postprocessing` sınıflarıyla karıştırma; adlar aynı, sınıflar farklı.
- Mobilde piksel oranını 1.5 ile sınırla, SSAO ve DepthOfField kullanma.

## 00GameDevs VFX (`00gamedevs-vfx`)
Doğru depo `00vchannel/00GameDevs-VFX-Library`. npm'de değil, GitHub'dan kurulur. 109 efekt.

```js
import createPatlama from '00gamedevs-vfx/effects/fire-explosion';
const fx = createPatlama({ size: 1.2, speed: 1 });
fx.group.position.copy(nokta); sahne.add(fx.group);
// her kare:
fx.update(dt);
if (fx.finished) { sahne.remove(fx.group); fx.dispose(); }
```
Efekt bul (`npx 00gamedevs-vfx` hata vermeden boş dönüyor; komutu doğrudan `node` ile çalıştır):
```bash
V=node_modules/00gamedevs-vfx/cli/00gamedevs-vfx.mjs
node $V search lightning; node $V list --school fire; node $V info black-hole
```
**Dosya olarak kopyalama:** Paket three >=0.186 ister, Procedural Terrains 0.185'te kalır; ikisi birlikte kurulamaz. Seçici "dosya kopyası" derse efekti tek dosya al:
```bash
git clone --depth 1 https://github.com/00vchannel/00GameDevs-VFX-Library /tmp/vfx
node /tmp/vfx/cli/00gamedevs-vfx.mjs add fire-explosion --dir src/vfx
```
İçe aktarma: `import createPatlama from './vfx/effect-fire-explosion.js'` (dosya adının başına `effect-` eklenir). Lisans metnini de kopyala. `fire-explosion` 0.185.1 üzerinde denendi; başka bir efekti kullanmadan önce ekranda gör.

- **18 efekt** (`fireball`, `aegis-weave`, `fierce-slash`...) `renderer.render` yerine `fx.render(renderer, scene, camera)` ister ve Postprocessing zincirine oturmaz. `info` çıktısında "requires fx.render" yazar. Zincir kullanıyorsan diğerlerinden seç.
- Çoğu efektin kaynağı 600 KB dolayındadır. İki üç taneyle sınırla.
- Sık çıkan efektte her seferinde üretme: 4-6 tane oluştur, `reset()` ile yeniden kullan. Oluşturma anı shader derler ve takılma yapar; yükleme ekranında bir kez çizdir.

## LYGIA (`lygia`)
**Lisans:** Prosperity 3.0.0. Ticari olmayan kullanım serbest, ticari kullanım 30 günlük denemeyle sınırlı; sonrası ücretli lisans ister. Ticari oyunda kendi gürültü fonksiyonunu yaz.

`vite.config.js`: `import glsl from 'vite-plugin-glsl'` ve `plugins: [glsl()]`.
```glsl
// su.frag — yol proje kökünden başlar, tırnaksızdır
#include /node_modules/lygia/generative/snoise.glsl
varying vec2 vUv; uniform float uZaman;
void main() {
  float n = snoise(vec3(vUv * 6., uZaman * .4)) * .5 + .5;
  gl_FragColor = vec4(mix(vec3(.02, .15, .3), vec3(.4, .85, .9), n), 1.);
}
```
JS tarafı: `import frag from './su.frag'` ve `new THREE.ShaderMaterial({ fragmentShader: frag, ... })`. Çalışma anında `lygia.xyz` adresinden çekme; oyun çevrim dışı açılmaz ve siteye bağımlı kalır.

## WebGL Fluid Simulation
Paket değil, tek sayfalık gösteri (MIT). 2B ekran akışkanıdır; 3B su değildir. Menü arka planı, boya ya da büyü ekranı için uygundur.

1. Depodan `script.js` dosyasını al, lisans metnini ekle.
2. **Google Analytics çağrılarını (`ga(...)`), promosyon penceresini, uygulama bağlantılarını ve `dat.gui` panelini sil.** Bunlar yazarın sitesine aittir; bırakılırsa oyun hata verir ya da izleme yapar.
3. `canvas` seçimini kendi öğene bağla, ayarları `config` nesnesinden yap.
4. Oyundan tetikle: `splat(x, y, dx, dy, color)`; x ve y 0-1 arası.
5. Kendi WebGL bağlamını açar. Oyunun üstüne ayrı bir canvas olarak koy, görünmediğinde `update` döngüsünü durdur.

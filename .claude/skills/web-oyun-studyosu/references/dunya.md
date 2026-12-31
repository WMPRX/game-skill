# Dünya üretimi

## Procedural Terrains (`procedural-terrains`)
Gönderilerde geçen `ZyFou/Procedural-Terrains` adresi yanlış; doğrusu `ZyFou/ProceduralTerrains`. **Yalnızca three 0.185.x** ile kurulur.

```js
import { createTerrain } from 'procedural-terrains';
const arazi = await createTerrain({ renderer, configuration: {
  layout: { chunkCount: 8, chunkSize: 128 },
  source: { kind: 'noise', seed: 1337, octaves: 6 },
  heightScale: 200,
} });
sahne.add(arazi.object);
await arazi.prepare(kamera);              // ilk kareden önce
arazi.update(dt, { camera: kamera });     // her kare
const y = arazi.sampleHeight(x, z);       // tahta dışında null
```
- Diğer dünyalar: `/infinite` `createInfiniteTerrain`, `/planet` `createPlanetTerrain`, `/mini` `createMiniTerrain`. Su `/water`, bulut `/clouds`.
- Araziyi taşıma, döndürme, ölçekleme. Sahne ışıklarını kullanmaz, kendi güneşi vardır.
- Birimler büyüktür: `kamera.far` değerini en az 5000 yap.
- **Fizik:** `sampleHeight` yaklaşık değerdir ve çarpışma yüzeyi değildir. Oyuncu çevresinde ızgara örnekleyip Rapier `heightfield` kur (oynanis.md). Basit oyunda `y = sampleHeight(x, z)` yeter.
- **Postprocessing ile:** `RenderPass` ile birlikte çalışır ama arazi, rengini ekran uzayında yazdığı için belirgin koyulaşır. Işık ve renk ayarını efekt zinciri açıkken yap. Su ya da bulut kullanıyorsan paketin kendi `TerrainRenderPipeline` hattını kullan, Postprocessing'i çıkar.

## EZ-Tree (`@dgreenheck/ez-tree`)
```js
import { Tree } from '@dgreenheck/ez-tree';
const agac = new Tree();
agac.loadPreset('Ash Medium');
agac.options.seed = 7;
agac.generate();                 // seçenek değişince yeniden çağır
sahne.add(agac);
agac.update(saniye);             // rüzgâr; her kare
```
- README'deki `generateLODs()` ve `createGeometry()` **npm'deki 1.1.0 sürümünde yok**.
- Tek "Ash Medium" yaklaşık 20.000 üçgendir. Orman için 3-4 ağaç üret, dal ve yaprak geometrilerini `InstancedMesh` ile çoğalt; her ağaç için `new Tree()` çağırma.
- Dokular pakete gömülüdür, tek HTML çıktısını büyütür.

## WaveFunctionCollapse (`wavefunctioncollapse`)
Asıl depo C#'tır. npm paketi kchapelier'in JavaScript uyarlamasıdır (MIT).

```js
import wfc from 'wavefunctioncollapse';
// ornek: RGBA piksel dizisi, her renk bir karo türü
const m = new wfc.OverlappingModel(ornek, 6, 6, 3, 40, 24, true, false, 8);
let tamam = false;
for (let i = 0; i < 20 && !tamam; i++) tamam = m.generate(rastgele); // çelişkiye düşebilir, yinele
const piksel = m.graphics();     // RGBA; rengi yeniden karo türüne çevir
```
- `generate` başarısız olursa `false` döner; deneme sınırı koy ve sınırda elle yapılmış haritaya düş.
- Sonuç **yerel** olarak tutarlıdır, bağlantılı olduğu garanti değildir. Zindanda giriş noktasından taşma (flood fill) yap, ulaşılamayan odaları kapat ya da yeniden üret.
- Paylaşılabilir harita için tohumlu bir rastgele sayı fonksiyonu ver.
- 64×64 üstünü Web Worker içinde üret; ana iş parçacığını dondurur.

## Spark (`@sparkjsdev/spark`)
Telefonla taranmış gerçek mekânı arka plan yapar.
```js
import { SparkRenderer, SplatMesh } from '@sparkjsdev/spark';
sahne.add(new SparkRenderer({ renderer }));
const mekan = new SplatMesh({ url: '/mekan.spz' });
mekan.quaternion.set(1, 0, 0, 0);   // çoğu tarama baş aşağı gelir
sahne.add(mekan);
await mekan.initialized;
```
- `WebGLRenderer({ antialias: false })` kullan; kenar yumuşatma splat'ta işe yaramaz, yavaşlatır.
- Splat'ın yüzeyi yoktur: çarpışma için görünmez kutular koy. Sahne ışığından ve gölgeden etkilenmez.
- `.ply` yerine `.spz` kullan; çok daha küçüktür.
- Taramanın kendi lisansı vardır, Spark'ın MIT olması onu kapsamaz.

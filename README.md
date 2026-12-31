# game-skill

Claude Code için web oyunu skill'i: **web-oyun-studyosu**. 20 açık kaynak oyun projesini tek skill'de toplar; oyunu tarif edersin, uygun araçları o seçer.

## Kullanım
Bu depoyu Claude Code'da aç ve oyunu iste:
> Arkadaşımla telefondan oynayabileceğim 3B su motosikleti yarışı yap.

Her projede kullanmak için kişisel skill klasörüne kopyala:
```bash
git clone https://github.com/WMPRX/game-skill
mkdir -p ~/.claude/skills && cp -r game-skill/.claude/skills/web-oyun-studyosu ~/.claude/skills/
```
Gereken: Node.js 22+.

## Seçim nasıl yapılır
Claude tarifi tür ve özelliklere çevirir, `scripts/sec.mjs` aracı belirler:

| Oyun | Seçilen |
|---|---|
| 3B yarış | Three.js, Rapier, Postprocessing, ZzFX |
| 2B platform | Yalnızca LittleJS (fizik, ses ve kumanda içinde) |
| Açık dünya | Three.js 0.185, Rapier, Procedural Terrains, EZ-Tree, Postprocessing, ZzFX |
| Unity / Godot projesi | Hiçbiri; uygun olmadığını söyler |

Seçici, uyumsuz sürümleri, aynı işi yapan araçları ve lisansları da denetler.

## Araçlar
| Alan | Projeler |
|---|---|
| Motor | [Three.js](https://github.com/mrdoob/three.js), [PlayCanvas](https://github.com/playcanvas/engine), [Babylon.js](https://github.com/BabylonJS/Babylon.js), [LittleJS](https://github.com/KilledByAPixel/LittleJS), [Q1K3](https://github.com/phoboslab/q1k3) |
| Dünya | [WaveFunctionCollapse](https://github.com/mxgmn/WaveFunctionCollapse), [EZ-Tree](https://github.com/dgreenheck/ez-tree), [Procedural Terrains](https://github.com/ZyFou/ProceduralTerrains), [Spark](https://github.com/sparkjsdev/spark) |
| Görüntü | [LYGIA](https://github.com/patriciogonzalezvivo/lygia), [Postprocessing](https://github.com/pmndrs/postprocessing), [00GameDevs VFX](https://github.com/00vchannel/00GameDevs-VFX-Library), [WebGL Fluid Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation) |
| Oynanış | [Rapier](https://github.com/dimforge/rapier), [ZzFX](https://github.com/KilledByAPixel/ZzFX), [Camera Controls](https://github.com/yomotsu/camera-controls), [Anime.js](https://github.com/juliangarnier/anime), [nipplejs](https://github.com/yoannmoinet/nipplejs) |
| Çok oyunculu, paylaşım | [Trystero](https://github.com/dmotz/trystero), [vite-plugin-singlefile](https://github.com/richardtallent/vite-plugin-singlefile) |

Projelerin kodu bu depoda değildir; oyun kurulurken npm ya da GitHub'dan indirilir ve kendi lisanslarına tabidir. **LYGIA ticari oyunda ücretsiz kullanılamaz**; diğerleri MIT, Zlib ya da Apache-2.0 lisanslıdır.

## Bakım
```bash
cd .claude/skills/web-oyun-studyosu
node --test scripts/sec.test.mjs     # seçici testleri
node scripts/sec.mjs --denetle       # sürümleri npm ile karşılaştır
```

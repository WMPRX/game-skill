---
name: web-oyun-studyosu
description: Tarayıcıda çalışan 2B/3B oyun yapar ve geliştirir. 20 açık kaynak projeyi (Three.js, PlayCanvas, Babylon.js, LittleJS, Q1K3, WaveFunctionCollapse, EZ-Tree, Procedural Terrains, Spark, LYGIA, Postprocessing, 00GameDevs VFX, WebGL Fluid, Rapier, ZzFX, Camera Controls, Anime.js, nipplejs, Trystero, vite-plugin-singlefile) tek yerde toplar ve oyuna uygun olanları kendisi seçer. Kullanıcı "oyun yap", "web oyunu", "tarayıcı oyunu", "3D oyun", "three.js oyunu", "yarış / FPS / platform / zindan / açık dünya oyunu", "arkadaşımla oynayacağım oyun", "oyunun grafiği ucuz duruyor", "oyuna fizik, ses, efekt, mobil kumanda, çok oyunculu ekle" dediğinde ya da bu projelerden birinin adını andığında kullan; hangi aracın gerektiğini söylemese bile. Unity, Godot, Unreal ya da yerel mobil oyun projelerinde kullanma.
---

# Web oyun stüdyosu

Oyun fikrinden çalışan tarayıcı oyununa. İşin özü **az araç seçmek**: 20 projenin çoğu aynı işi yapar ya da birbiriyle uyuşmaz. İyi bir oyun genelde 4-6 tanesini kullanır.

## Akış

**1. Oyunu niteliklere çevir.** Kullanıcının cümlesinden ve varsa projeden boyut, tür ve özellikleri kendin çıkar. Araç adı sorma; kullanıcı oyunu tarif eder, aracı sen seçersin. Yalnızca oyunun ne olduğu hiç belli değilse sor.

**2. Seçiciyi çalıştır** (skill klasöründen):
```bash
node scripts/sec.mjs --tur yaris --ozellik mobil,coklu --ticari-degil
node scripts/sec.mjs --proje /yol/proje --ozellik parlama   # var olan proje: önce onu tanır
node scripts/sec.mjs --yardim                               # tür ve özellik listesi
```
- Yalnızca istenen ya da oyunun gerçekten gerektirdiği özellikleri ver. Tür, temel özellikleri zaten ekler.
- Satış, reklam, müşteri işi geçiyorsa `--ticari`; hobi ya da ödev olduğu açıksa `--ticari-degil`; belirsizse ikisini de verme, çıkan uyarıyı kullanıcıya aktar.
- Çıktı bir öneridir. Oyunun özel bir gereği varsa değiştir ve nedenini söyle.

Betik motoru, birbirini kopyalayan araçları, lisansları ve hepsine uyan `three` sürümünü hesaba katar. Bunları ezbere yapma: en yeni `three`, Postprocessing ve Procedural Terrains ile kurulamıyor.

**3. Seçimi kullanıcıya kısaca söyle:** ne seçildi, neden, uyarı varsa ne. Onay beklemeden sürdür; uyarı bir sürüm değişikliği ya da motor taşıma istiyorsa önce sor.

**4. Yalnızca `OKU` altında listelenen referansları oku.** Oradaki örnekler gerçekten çalıştırıldı ve README'lerden farklı oldukları yerler not edildi.

**5. Kur.** `BAŞLANGIÇ` satırı varsa `assets/sablon` klasörünü (gizli dosyalarla: `cp -r assets/sablon/. HEDEF/`) kopyala, `package.json` içindeki sürümleri seçicinin çıktısıyla eşitle, kullanılmayan bağımlılığı ve kodunu sil. Şablon sabit adımlı fizik, klavye + dokunmatik, ışıma, ses ve tek dosya çıktısı içeren oynanır bir oyundur; üstüne kur, tema ve kuralları değiştir. Var olan projede şablonu kopyalama, yalnızca eksik paketleri ekle.

**6. Önce oynanır çekirdek.** Kutularla hareket, amaç, kaybetme ve yeniden başlama çalışsın. Sonra dünya, görüntü, ses, menü; en son çok oyunculu. Görsel katman kötü bir oynanışı saklamaz ve erken eklenirse hatayı bulmayı zorlaştırır.

**7. Oynayarak denetle.** `npm run build`, ardından Playwright ile çıktıyı aç: konsol hatası yok mu, tuşa basınca karakter gidiyor mu, puan artıyor mu, kaybedip yeniden başlanıyor mu? Ekran görüntüsüne gerçekten bak. Dokunmatik varsa telefon boyutunda da dene. Derlenmesi çalıştığı anlamına gelmez.

## Referanslar
| Dosya | İçerik |
|---|---|
| `references/motorlar.md` | Three.js, LittleJS, PlayCanvas, Babylon.js, Q1K3 |
| `references/dunya.md` | Arazi, ağaç, rastgele harita, 3B tarama |
| `references/gorsel.md` | Işıma ve renk, hazır efekt, shader, akışkan |
| `references/oynanis.md` | Fizik, ses, kamera, arayüz, dokunmatik |
| `references/coklu-paylasim.md` | Çok oyunculu, tek HTML |

## Kurallar
- **`npm` sürüm çakışması verirse `--force` ya da `--legacy-peer-deps` kullanma.** Hata kurulumda değil, ekranda siyah görüntü olarak geri gelir. Seçiciyi yeniden çalıştırıp verdiği sürümü kur.
- **Bir işi bir araç yapsın.** İki fizik, iki kamera ya da iki ton eşleme aynı anda çalışmasın.
- **Depoyu olduğu gibi kopyalama.** Paket varsa paketi kur. Q1K3 ve WebGL Fluid örnek koddur; aldığın parçanın lisans metnini projeye ekle.
- **Lisansları koru.** Yayımlanan oyunda kullanılan paketlerin lisans bildirimleri bulunmalı (MIT, Zlib, Apache-2.0). LYGIA ticari işte ücretsiz değildir.
- Bir API burada yazdığı gibi davranmazsa `node_modules/<paket>` içindeki tip dosyasına bak; GitHub'daki README yayımlanmış sürümden ileride olabilir.
- Katalog sürümleri `scripts/katalog.json` içindeki tarihe aittir. Güncellemek için `node scripts/sec.mjs --denetle`, ardından `node --test scripts/sec.test.mjs`.

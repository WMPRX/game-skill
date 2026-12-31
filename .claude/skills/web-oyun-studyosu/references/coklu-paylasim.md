# Çok oyunculu ve paylaşım

## Trystero (`trystero`)
Sunucu kurmadan 2-6 kişilik arkadaş oyunu. Tarayıcılar herkese açık aracı sunucularla birbirini bulur, sonra doğrudan bağlanır.

```js
import { joinRoom } from 'trystero';
const oda = joinRoom({ appId: 'kullanici/oyun-adi', maxUsers: 4 }, odaKodu);

const oyuncu = oda.makeUserState('oyuncu', { x: 0, z: 0, a: 0 });   // herkes yalnızca kendininkini yazar
setInterval(() => oyuncu.set({ x, z, a }), 66);                     // saniyede 15 yeter
oyuncu.onChange((d, { userId, self, removed }) => {
  if (self) return;
  removed ? hayaletSil(userId) : hayaletHedef(userId, d);           // hedefe yumuşayarak git
});

const vurus = oda.makeAction('vurus');                              // anlık olay
vurus.send({ kime: userId, guc: 10 });
vurus.onMessage((v, { userId }) => {});

oda.onUserLeave(({ userId }) => hayaletSil(userId));
oda.onError((h) => bildir(h.code));                                 // 'room-full', 'peer-connect-failed'
```
- Eski örneklerdeki `[gonder, al] = room.makeAction(...)` biçimi geçersizdir; 0.27'de dönüş değeri nesnedir. `selfId` de artık dışa aktarılmaz, kendi kimliğin için `await oda.getSelf()`.
- **Konumu yolla, fiziği değil.** Her oyuncu kendi aracını hesaplar; diğerleri kinematik gövde olarak gösterilir. İki tarafta aynı fiziği çalıştırıp eşit kalmasını bekleme.
- Ortak durum (tur, süre) için `oda.makeState`. Bunun içinde oyuncu başına kayıt tutma, eşzamanlı yazımda silinir.
- Oda kodunu adres çubuğuna koy (`#oda=ABCD`) ki bağlantı paylaşılabilsin.
- **Aynı tarayıcıda iki sekme aynı kullanıcı sayılır.** Deneme için `identity: 'none'` ver ya da gizli pencere kullan.
- Bağlantıların yaklaşık %10-15'i güvenlik duvarı nedeniyle kurulamaz; bunun için `turnConfig` ile TURN sunucusu gerekir. Bağlanamayan oyuncuya bunu söyleyen bir ileti göster.
- Hile engellenemez. Sıralama, ödül ya da çok oyuncu varsa sunuculu çözüm öner.
- **Denetim:** çok oyunculuyu iki ayrı tarayıcı profiliyle gerçekten dene. Kapalı ağda (bulut kapsayıcısı gibi) aracı sunuculara erişilemez; o durumda "denenmedi" de, çalıştığını söyleme.

## vite-plugin-singlefile
```js
import { viteSingleFile } from 'vite-plugin-singlefile';
export default { plugins: [viteSingleFile()] };
```
Çıktı `dist/index.html`, çift tıklayınca açılır. Şablon böyle derlenir (yaklaşık 5 MB, sıkıştırılmış 1,9 MB; çoğu Rapier WASM).

- Yalnızca `import` edilen varlıklar gömülür. `public/` klasöründekiler ve `fetch('/model.glb')` gömülmez; dosyadan açınca bulunamaz. Modeli `import url from './model.glb?url'` ile al ve `GLTFLoader`'a bu adresi ver; derlemede dosyanın içine gömülür (`?inline` GLB'de derleme hatası verir).
- Tek sayfa ve tek giriş noktası içindir. 15-20 MB üstünde bu eklentiyi çıkar, klasörü statik barındırmaya yükle (Netlify, GitHub Pages, itch.io).
- Dosyadan açılan sayfada adres geçmişi (History API) yönlendirmesi ve çerez çalışmaz; `localStorage` çalışır.
- **Telefona dosya göndermek güvenilir değildir**; WhatsApp gibi uygulamalar HTML'i oyun olarak açmayabilir. Mobil oyuncuya bağlantı ver.

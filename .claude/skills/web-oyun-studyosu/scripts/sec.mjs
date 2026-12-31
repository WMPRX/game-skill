#!/usr/bin/env node
// Oyunun niteliklerinden araç setini seçer. Bağımlılığı yoktur. Kullanım: node sec.mjs --yardim
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const K = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'katalog.json'), 'utf8'));

export const OZELLIKLER = {
  fizik: 'çarpışma, yerçekimi, araç, devrilen nesne', efekt: 'patlama, büyü, şimşek, kalkan',
  parlama: 'bloom, alan derinliği, renk düzenleme', shader: 'özel su/lav/gürültü malzemesi',
  sivi: 'etkileşimli duman ya da boya akışı', agac: 'ağaç, orman', arazi: 'dağ, ada, sonsuz arazi, gezegen',
  harita: 'her oyunda değişen karo harita, zindan, şehir', tarama: 'fotogerçekçi 3B tarama (.ply/.spz/.splat)',
  yorunge: 'nesne çevresinde dönen/kayan serbest kamera', arayuz: 'hareketli menü, can çubuğu, sayaç',
  mobil: 'dokunmatik kumanda', coklu: 'arkadaşla çevrim içi oynama', tekdosya: 'tek HTML olarak paylaşma',
  xr: 'VR/AR', editor: 'görsel sahne editörüyle çalışma', sessiz: 'ses istenmiyor',
};
const TURLER = {
  yaris: ['fizik', 'parlama'], fps: ['fizik', 'parlama', 'efekt'], aksiyon: ['fizik', 'parlama', 'efekt'],
  acikdunya: ['fizik', 'arazi', 'agac', 'parlama'], hayatta: ['fizik', 'arazi', 'agac'], zindan: ['harita'],
  platform: ['fizik'], piksel: [], bulmaca: ['arayuz'], strateji: ['yorunge', 'arayuz'], insa: ['yorunge', 'fizik'],
  gezinti: ['parlama'], diger: [],
};

const parca = (s) => s.replace(/^[^\d]*/, '').split('.').map((x) => parseInt(x, 10) || 0);
const kars = (a, b) => { const x = parca(a), y = parca(b); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };
const uyar = (surum, k) => !k || (kars(surum, k.min) >= 0 && (!k.ust || kars(surum, k.ust) < 0));

/** Mevcut projeyi tanır: motoru, kurulu three sürümünü ve web dışı motorları bulur. */
export function projeyiTara(dizin) {
  const var_ = (...p) => fs.existsSync(path.join(dizin, ...p));
  if (!var_()) throw new Error(`Klasör yok: ${dizin}`);
  if (var_('ProjectSettings', 'ProjectVersion.txt')) return { webDisi: 'Unity' };
  if (var_('project.godot')) return { webDisi: 'Godot' };
  if (fs.readdirSync(dizin).some((f) => f.endsWith('.uproject'))) return { webDisi: 'Unreal' };
  if (!var_('package.json')) return {};
  const p = JSON.parse(fs.readFileSync(path.join(dizin, 'package.json'), 'utf8'));
  const d = { ...p.devDependencies, ...p.dependencies };
  const kurulu = Object.keys(d);
  const motor = d.littlejsengine ? 'littlejs' : d.playcanvas ? 'playcanvas' : (d['@babylonjs/core'] || d.babylonjs) ? 'babylon' : d.three ? 'three' : undefined;
  const digerMotor = ['phaser', 'pixi.js', 'kaplay', 'excalibur'].find((x) => d[x]);
  let three = d.three;
  try { three = JSON.parse(fs.readFileSync(path.join(dizin, 'node_modules/three/package.json'), 'utf8')).version; } catch { /* kurulmamış */ }
  if (three && !/\d/.test(three)) three = undefined; // "latest" gibi
  return { motor, digerMotor, three, kurulu, r3f: !!d['@react-three/fiber'] };
}

export function sec({ boyut, tur = 'diger', ozellikler = [], ticari, motor, proje = {} }) {
  if (proje.webDisi) return { durum: 'uygun-degil', neden: `Bu bir ${proje.webDisi} projesi. Buradaki araçlar tarayıcı oyunu içindir ve ${proje.webDisi} içine eklenemez.` };
  if (proje.digerMotor && !motor) return { durum: 'uygun-degil', neden: `Proje ${proje.digerMotor} kullanıyor. Motoru değiştirmek yeniden yazmak demektir; kullanıcı istemedikçe mevcut motorda kal.` };
  if (!TURLER[tur]) throw new Error(`Bilinmeyen tür: ${tur}. Seçenekler: ${Object.keys(TURLER).join(', ')}`);
  for (const o of ozellikler) if (!OZELLIKLER[o]) throw new Error(`Bilinmeyen özellik: ${o}. Seçenekler: ${Object.keys(OZELLIKLER).join(', ')}`);
  if (boyut && !['2b', '3b'].includes(boyut)) throw new Error('--boyut 2b ya da 3b olmalı');
  if (motor && !['three', 'playcanvas', 'babylon', 'littlejs'].includes(motor)) throw new Error(`Bilinmeyen motor: ${motor}`);
  if (motor && proje.motor && motor !== proje.motor) throw new Error(`Proje zaten ${proje.motor} kullanıyor; ${motor} istemek taşımaktır, önce kullanıcıya sor.`);

  const o = new Set([...TURLER[tur], ...ozellikler]);
  const secilen = [], elenen = [], uyari = [];
  const al = (id, neden) => { if (!secilen.some((s) => s.id === id)) secilen.push({ id, neden }); };
  const at = (id, neden) => elenen.push({ id, neden });

  // 1. Motor
  const sabit = motor || proje.motor;
  const b = boyut || (sabit === 'littlejs' || ['platform', 'piksel'].includes(tur) ? '2b' : '3b');
  const m = sabit || (b === '2b' ? 'littlejs' : o.has('xr') ? 'babylon' : o.has('editor') ? 'playcanvas' : 'three');
  al(m, motor ? 'motor elle belirtildi' : proje.motor ? 'projede zaten kullanılıyor' : { littlejs: '2B oyun', babylon: 'VR/AR desteği yerleşik', playcanvas: 'görsel sahne editörü var', three: '3B oyun; kataloğun geri kalanıyla en uyumlu motor' }[m]);
  const three = m === 'three';
  const yalnizThree = (oz, id, neden, yerine) => { if (o.has(oz)) three ? al(id, neden) : at(id, `yalnızca Three.js ile çalışır; ${yerine}`); };

  // 2. Dünya
  yalnizThree('arazi', 'arazi', 'prosedürel arazi', b === '2b' ? '2B oyunda karo harita kullan' : 'motorun yükseklik haritası desteğini kullan');
  yalnizThree('agac', 'eztree', 'prosedürel ağaç', b === '2b' ? '2B oyunda sprite kullan' : 'ağaçları GLB olarak dışa aktarıp yükle');
  if (o.has('tarama')) three ? al('spark', '3B Gaussian Splatting sahnesi') : at('spark', m === 'playcanvas' ? 'PlayCanvas splat dosyalarını kendisi gösterir' : m === 'babylon' ? 'Babylon.js splat dosyalarını kendisi gösterir' : '2B oyunda gerekmez');
  if (o.has('harita')) al('wfc', 'örnekten rastgele harita; sonuç karo ızgarasıdır, her motorda kullanılır');

  // 3. Görüntü
  const kendi = m === 'littlejs' ? "LittleJS'in kendi" : m === 'playcanvas' ? "PlayCanvas'ın kendi" : "Babylon.js'in kendi";
  yalnizThree('parlama', 'postprocessing', 'görüntü kalitesi: parlama, ton eşleme, kenar yumuşatma', `${kendi} görüntü efektlerini kullan`);
  yalnizThree('efekt', 'vfx', 'hazır patlama/büyü/çarpma efektleri', `${kendi} parçacık sistemini kullan`);
  if (o.has('shader')) {
    if (ticari) at('lygia', 'lisansı ticari kullanıma kapalı (30 günlük deneme dışında); gürültü fonksiyonunu kendin yaz ya da ücretli lisans al');
    else { al('lygia', 'hazır shader modülleri'); if (ticari === undefined) uyari.push('LYGIA ticari oyunda ücretsiz kullanılamaz. Oyun satılacak, reklam gösterecek ya da müşteriye yapılacaksa seçimi --ticari ile yinele.'); }
  }
  if (o.has('sivi')) al('akiskan', '2B GPU akışkan; paket değil, kodu uyarlanır');

  // 4. Oynanış
  if (o.has('fizik')) {
    if (m === 'littlejs') at('rapier2d', 'LittleJS çarpışmayı ve isteğe bağlı Box2D fiziğini içerir');
    else al(b === '2b' ? 'rapier2d' : 'rapier3d', 'çarpışma ve hareket');
  }
  if (tur === 'fps') al('q1k3', 'küçük ve okunur FPS örneği: düşman, silah, kapı mantığı');
  if (o.has('yorunge')) three ? al('kamera', 'yumuşak yörünge/kaydırma kamerası') : at('kamera', `${kendi} kamerasını kullan`);
  if (!o.has('sessiz')) m === 'littlejs' ? at('zzfx', 'LittleJS içinde hazır: new Sound([...])') : al('zzfx', 'dosyasız ses efekti');
  if (o.has('arayuz')) m === 'littlejs' ? at('anime', 'LittleJS tween ve arayüz sistemini içerir; HTML menü yaparsan eklenebilir') : al('anime', 'menü ve gösterge hareketleri');
  if (o.has('mobil')) m === 'littlejs' ? at('nipple', 'LittleJS ekran kumandasını içerir (setTouchGamepadEnable)') : al('nipple', 'dokunmatik kumanda kolu');

  // 5. Çok oyunculu ve paylaşım
  if (o.has('coklu')) { al('trystero', 'sunucusuz eşler arası bağlantı'); uyari.push('Trystero arkadaş oyunları içindir. Para ödülü, sıralama ya da 8+ oyuncu varsa sunucu gerekir; eşler arası oyunda hile engellenemez.'); }
  if (o.has('tekdosya')) { al('tekdosya', 'tek HTML çıktısı'); if (o.has('tarama')) uyari.push('Splat dosyaları tek HTML içine girmez; ayrıca barındırılmalı.'); }

  // 6. three sürümü: seçilenlerin hepsinin kabul ettiği en yeni sürüm
  let threeSurum;
  if (three) {
    let kisitli = secilen.filter((s) => K.projeler[s.id].three);
    const bul = () => K.threeSurumleri.find((v) => kisitli.every((s) => uyar(v, K.projeler[s.id].three)));
    let uygun = bul();
    const vfx = secilen.find((s) => s.id === 'vfx');
    if (vfx && (!uygun || (proje.three && !uyar(proje.three, K.projeler.vfx.three)))) {
      // VFX dosyaları tek başına çalışır; paket sürüm istese de dosya olarak kopyalanabilir.
      vfx.kopya = true; kisitli = kisitli.filter((s) => s !== vfx); uygun = bul();
      uyari.push('00GameDevs VFX paketi three >=0.186 ister, bu projede daha eski three gerekiyor. Paketi kurma; efekti gorsel.md içindeki "Dosya olarak kopyalama" ile al.');
    }
    if (!uygun) throw new Error(`Bu araçların ortak bir three sürümü yok: ${kisitli.map((s) => K.projeler[s.id].ad).join(', ')}. Birinden vazgeç.`);
    threeSurum = proje.three ? proje.three.replace(/^[^\d]*/, '') : uygun;
    for (const s of kisitli) if (proje.three && !uyar(proje.three, K.projeler[s.id].three)) {
      const k = K.projeler[s.id].three;
      uyari.push(`Projedeki three ${proje.three}, ${K.projeler[s.id].ad} ile uyumsuz (gereken: >=${k.min}${k.ust ? ` <${k.ust}` : ''}). Hepsine uyan sürüm: ${uygun}. Sürüm değiştirmeden önce kullanıcıya sor.`);
    }
    if (o.has('arazi') && o.has('parlama')) uyari.push('Arazi kendi renk dönüşümünü yapar; Postprocessing ile renkler için dunya.md içindeki "Postprocessing ile" bölümünü oku.');
  }

  const kurulu = new Set(proje.kurulu || []);
  const paket = [], gelistirme = kurulu.has('vite') ? [] : ['vite@8.4.6'];
  for (const { id, kopya } of secilen) {
    const p = K.projeler[id];
    const ad = id === 'vfx' ? '00gamedevs-vfx' : p.npm;
    if (ad && !kopya && !kurulu.has(ad)) (p.gelistirmeMi ? gelistirme : paket).push(id === 'three' ? `three@${threeSurum}` : p.surum ? `${p.npm}@${p.surum}` : p.npm);
    for (const g of p.gelistirme || []) if (!kurulu.has(g.replace(/@[^@]+$/, ''))) gelistirme.push(g);
  }
  return {
    durum: 'tamam', boyut: b, motor: m, three: threeSurum, ozellikler: [...o],
    secilen: secilen.map((s) => ({ ...s, ad: K.projeler[s.id].ad, lisans: K.projeler[s.id].lisans, depo: `https://github.com/${K.projeler[s.id].depo}`, tur: s.kopya ? 'dosya kopyası' : K.projeler[s.id].tur || 'paket' })),
    elenen: elenen.map((s) => ({ ...s, ad: K.projeler[s.id].ad })), uyari,
    kurulum: [paket.length && `npm i ${paket.join(' ')}`, gelistirme.length && `npm i -D ${gelistirme.join(' ')}`].filter(Boolean),
    oku: [...new Set(secilen.map((s) => `references/${K.projeler[s.id].kaynak}`))],
    sablon: three && !proje.motor && !proje.r3f,
  };
}

function yaz(r) {
  if (r.durum !== 'tamam') return console.log(`UYGUN DEĞİL: ${r.neden}`);
  console.log(`Motor: ${K.projeler[r.motor].ad} (${r.boyut})${r.three ? `, three ${r.three}` : ''}\nÖzellikler: ${r.ozellikler.join(', ') || '-'}\n\nSEÇİLEN`);
  for (const s of r.secilen) console.log(`  + ${s.ad}: ${s.neden} [${s.lisans}${s.tur === 'paket' ? '' : ', ' + s.tur}]`);
  if (r.elenen.length) { console.log('\nBİLEREK EKLENMEYEN'); for (const s of r.elenen) console.log(`  - ${s.ad}: ${s.neden}`); }
  if (r.uyari.length) { console.log('\nUYARI'); for (const u of r.uyari) console.log(`  ! ${u}`); }
  console.log(`\nKURULUM\n  ${r.kurulum.join('\n  ') || '(hepsi kurulu)'}\n\nOKU\n  ${r.oku.join('\n  ')}${r.sablon ? '\n\nBAŞLANGIÇ\n  assets/sablon klasörünü kopyala' : ''}`);
}

/** Katalogdaki sürüm ve three aralıklarını npm ile karşılaştırır. */
async function denetle() {
  const { execFile } = await import('node:child_process');
  const sor = (p) => new Promise((c) => execFile('npm', ['view', p, 'version', 'peerDependencies', '--json', '--no-update-notifier'], { timeout: 30000 }, (h, o) => { try { const y = h ? null : JSON.parse(o); c(typeof y === 'string' ? { version: y } : y); /* tek alan varsa npm düz metin verir */ } catch { c(null); } }));
  await Promise.all(Object.values(K.projeler).filter((p) => p.npm && !p.npm.startsWith('github:')).map(async (p) => {
    const y = await sor(p.npm); const bizde = p.surum || K.threeSurumleri[0];
    console.log(!y ? `?  ${p.npm}: npm'den okunamadı` : `${y.version === bizde ? '= ' : '^ '} ${p.npm}: katalog ${bizde}, npm ${y.version}${y.peerDependencies?.three ? `, three ${y.peerDependencies.three}` : ''}`);
  }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const a = process.argv.slice(2), g = {};
  try {
    for (let i = 0; i < a.length; i++) {
      const k = a[i].replace(/^--/, '');
      if (['ticari', 'ticari-degil', 'json', 'denetle', 'yardim'].includes(k)) g[k] = true;
      else if (['boyut', 'tur', 'ozellik', 'motor', 'proje'].includes(k) && a[i + 1] !== undefined) g[k] = a[++i];
      else throw new Error(`Anlaşılmayan seçenek: ${a[i]}`);
    }
    if (g.denetle) await denetle();
    else if (g.yardim || !a.length) console.log(`node sec.mjs [--boyut 2b|3b] [--tur T] [--ozellik a,b] [--ticari|--ticari-degil] [--motor M] [--proje KLASÖR] [--json]\nnode sec.mjs --denetle   katalog sürümlerini npm ile karşılaştırır\n\nTürler: ${Object.entries(TURLER).map(([t, o]) => o.length ? `${t} (${o.join(', ')})` : t).join('; ')}\n\nÖzellikler:\n${Object.entries(OZELLIKLER).map(([k, v]) => `  ${k.padEnd(9)} ${v}`).join('\n')}`);
    else {
      const r = sec({ boyut: g.boyut, tur: g.tur, motor: g.motor, ozellikler: g.ozellik ? g.ozellik.split(',').map((x) => x.trim()).filter(Boolean) : [], ticari: g.ticari ? true : g['ticari-degil'] ? false : undefined, proje: g.proje ? projeyiTara(g.proje) : {} });
      g.json ? console.log(JSON.stringify(r, null, 2)) : yaz(r);
    }
  } catch (e) { console.error(`HATA: ${e.message}`); process.exit(1); }
}

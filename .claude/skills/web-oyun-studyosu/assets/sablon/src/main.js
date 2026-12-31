import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import { girdiKur } from './girdi.js';
import { goruntuKur } from './goruntu.js';
import { ses, sesAc } from './ses.js';

const AYAR = { alan: 24, kasa: 26, kure: 8, sure: 45, itme: 42, donus: 9, surtunme: 1.6 };
const ADIM = 1 / 60;
const $ = (id) => document.getElementById(id);

await RAPIER.init();
const { sahne, kamera, ciz } = goruntuKur();
const oku = girdiKur($('kol'));
const dunya = new RAPIER.World({ x: 0, y: -20, z: 0 });
dunya.timestep = ADIM;
const olaylar = new RAPIER.EventQueue(true);
const govdeler = []; // { govde, mesh, onceki, oncekiDonus }: fizik ile görüntü arasındaki tek bağ

function kutu({ boy, konum, renk, sabit, yogunluk = 0.4 }) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...boy), new THREE.MeshStandardMaterial({ color: renk, roughness: 0.7 }));
  mesh.position.set(...konum); mesh.castShadow = !sabit; mesh.receiveShadow = true; sahne.add(mesh);
  const govde = dunya.createRigidBody((sabit ? RAPIER.RigidBodyDesc.fixed() : RAPIER.RigidBodyDesc.dynamic()).setTranslation(...konum));
  const carpisan = dunya.createCollider(RAPIER.ColliderDesc.cuboid(boy[0] / 2, boy[1] / 2, boy[2] / 2).setDensity(yogunluk).setFriction(0.5), govde);
  if (!sabit) govdeler.push({ govde, mesh, onceki: mesh.position.clone(), oncekiDonus: mesh.quaternion.clone() });
  return { govde, mesh, carpisan };
}

const A = AYAR.alan;
kutu({ boy: [A * 2, 1, A * 2], konum: [0, -0.5, 0], renk: 0x35507e, sabit: true });
for (const [x, z, w, d] of [[0, A, A * 2, 1], [0, -A, A * 2, 1], [A, 0, 1, A * 2], [-A, 0, 1, A * 2]]) kutu({ boy: [w, 2.4, d], konum: [x, 1.2, z], renk: 0x5877b0, sabit: true });

const rastgele = (kenar = 3) => (Math.random() * 2 - 1) * (A - kenar);
const renkler = [0xe0764a, 0xd9a441, 0x4fa58a];
for (let i = 0; i < AYAR.kasa; i++) {
  let x, z; do { x = rastgele(); z = rastgele(); } while (Math.hypot(x, z) < 5); // oyuncunun üstüne doğmasın
  const b = 1.1 + Math.random() * 0.9; kutu({ boy: [b, b, b], konum: [x, b / 2, z], renk: renkler[i % 3], yogunluk: 0.15 });
}

const oyuncu = kutu({ boy: [1.3, 0.7, 2], konum: [0, 0.5, 0], renk: 0xf4f7ff, yogunluk: 1 });
oyuncu.govde.setEnabledRotations(false, true, false, true); // devrilmesin
oyuncu.govde.setLinearDamping(AYAR.surtunme); oyuncu.govde.setAngularDamping(6);
oyuncu.carpisan.setFriction(0); oyuncu.carpisan.setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS);
const far = new THREE.Mesh(new THREE.BoxGeometry(1, 0.16, 0.08), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 4, 5) })); // 1'den büyük renk = ışıma
far.position.set(0, 0.05, -1.02); oyuncu.mesh.add(far);

const kureler = Array.from({ length: AYAR.kure }, () => {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 3), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 2.4, 0.5) }));
  m.position.set(rastgele(), 1, rastgele()); sahne.add(m); return m;
});

let durum = 'menu', puan = 0, kalan = AYAR.sure;
function basla() {
  sesAc(); durum = 'oyun'; puan = 0; kalan = AYAR.sure; $('puan').textContent = 0; $('perde').hidden = true;
  oyuncu.govde.setTranslation({ x: 0, y: 0.5, z: 0 }, true); oyuncu.govde.setLinvel({ x: 0, y: 0, z: 0 }, true); oyuncu.govde.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
}
function bitir() {
  durum = 'bitti'; ses.bitis(); $('baslik').textContent = `${puan} küre`;
  $('aciklama').textContent = 'Süre doldu.'; $('basla').textContent = 'Yeniden oyna'; $('perde').hidden = false; $('basla').focus();
}
$('basla').addEventListener('click', basla);

const q = new THREE.Quaternion(), ileri = new THREE.Vector3(), hedef = new THREE.Vector3();
function adim() {
  for (const g of govdeler) { g.onceki.copy(g.govde.translation()); g.oncekiDonus.copy(g.govde.rotation()); }
  if (durum === 'oyun') {
    const { x, y } = oku(), kutle = oyuncu.govde.mass();
    ileri.set(0, 0, -1).applyQuaternion(q.copy(oyuncu.govde.rotation()));
    oyuncu.govde.applyImpulse(ileri.clone().multiplyScalar(y * AYAR.itme * kutle * ADIM), true);
    oyuncu.govde.setAngvel({ x: 0, y: THREE.MathUtils.lerp(oyuncu.govde.angvel().y, -x * AYAR.donus * 0.4, 0.2), z: 0 }, true);
    const v = oyuncu.govde.linvel(), yan = new THREE.Vector3(-ileri.z, 0, ileri.x), kayma = yan.dot(v); // yana savrulmayı azalt
    oyuncu.govde.applyImpulse(yan.multiplyScalar(-kayma * 0.08 * kutle), true);
    const p = oyuncu.govde.translation();
    for (const k of kureler) if (Math.hypot(k.position.x - p.x, k.position.z - p.z) < 1.6) { puan++; $('puan').textContent = puan; ses.topla(); k.position.set(rastgele(), 1, rastgele()); }
    kalan -= ADIM; $('sure').textContent = Math.max(0, Math.ceil(kalan)); if (kalan <= 0) bitir();
  }
  dunya.step(olaylar);
  olaylar.drainCollisionEvents((a, b, basladi) => { if (basladi && durum === 'oyun' && Math.hypot(oyuncu.govde.linvel().x, oyuncu.govde.linvel().z) > 4) ses.carp(); });
}

let once = performance.now(), birikim = 0;
function kare(simdi) {
  requestAnimationFrame(kare);
  const dt = Math.min((simdi - once) / 1000, 0.1); once = simdi; birikim += dt; // sekme dönüşünde fizik patlamasın
  while (birikim >= ADIM) { adim(); birikim -= ADIM; }
  const a = birikim / ADIM; // sabit adımlar arasını yumuşat: 144 Hz ekranda titremez
  for (const g of govdeler) { g.mesh.position.lerpVectors(g.onceki, g.govde.translation(), a); g.mesh.quaternion.slerpQuaternions(g.oncekiDonus, q.copy(g.govde.rotation()), a); }
  kureler.forEach((k, i) => { k.position.y = 1 + Math.sin(simdi / 400 + i) * 0.15; });
  hedef.set(0, 6.5, 10).applyQuaternion(oyuncu.mesh.quaternion).add(oyuncu.mesh.position);
  kamera.position.lerp(hedef, 1 - Math.exp(-5 * dt)); // kare hızından bağımsız takip
  kamera.lookAt(oyuncu.mesh.position.x, 1, oyuncu.mesh.position.z);
  ciz(dt);
}
kamera.position.set(0, 6.5, 10);
requestAnimationFrame(kare);

if (import.meta.env.DEV || location.hash === '#test') window.__oyun = { get durum() { return durum; }, get puan() { return puan; }, get konum() { return { ...oyuncu.govde.translation() }; }, kureler, bitir };

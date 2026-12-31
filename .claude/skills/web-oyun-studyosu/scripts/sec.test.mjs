import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { sec, projeyiTara } from './sec.mjs';
const ids = (r) => r.secilen.map((s) => s.id), atilan = (r) => r.elenen.map((s) => s.id);
const gecici = (dosyalar) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-')); for (const [f, c] of Object.entries(dosyalar)) { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), c); } return d; };

test('3B yarış: dörtlü çekirdek, ortak three sürümü', () => { const r = sec({ boyut: '3b', tur: 'yaris' }); assert.deepEqual(ids(r).sort(), ['postprocessing', 'rapier3d', 'three', 'zzfx']); assert.equal(r.three, '0.187.0'); });
test('arazi three sürümünü 0.185e indirir', () => assert.equal(sec({ tur: 'acikdunya' }).three, '0.185.1'));
test('kısıt yoksa en yeni three', () => assert.equal(sec({ boyut: '3b' }).three, '0.188.0'));
test('2B platform: LittleJS yeter, yinelenen araç eklenmez', () => { const r = sec({ tur: 'platform', ozellikler: ['mobil', 'arayuz'] }); assert.deepEqual(ids(r), ['littlejs']); for (const x of ['rapier2d', 'zzfx', 'nipple', 'anime']) assert.ok(atilan(r).includes(x)); });
test('ticari oyunda LYGIA elenir, belirsizse uyarır', () => { assert.ok(atilan(sec({ ozellikler: ['shader'], ticari: true })).includes('lygia')); const r = sec({ ozellikler: ['shader'] }); assert.ok(ids(r).includes('lygia') && r.uyari.some((u) => u.includes('LYGIA'))); assert.equal(sec({ ozellikler: ['shader'], ticari: false }).uyari.length, 0); });
test('Unity projesi reddedilir', () => assert.equal(sec({ proje: projeyiTara(gecici({ 'ProjectSettings/ProjectVersion.txt': 'x' })) }).durum, 'uygun-degil'));
test('Phaser projesi reddedilir', () => assert.equal(sec({ proje: projeyiTara(gecici({ 'package.json': '{"dependencies":{"phaser":"4"}}' })) }).durum, 'uygun-degil'));
test('mevcut three korunur, uyumsuzluk bildirilir, kurulu paket yinelenmez', () => { const r = sec({ tur: 'yaris', proje: projeyiTara(gecici({ 'package.json': '{"dependencies":{"three":"^0.188.0","zzfx":"1.4.0"}}' })) }); assert.equal(r.three, '0.188.0'); assert.ok(r.uyari.some((u) => u.includes('uyumsuz') && u.includes('0.187.0'))); assert.ok(!r.kurulum.join().includes('zzfx') && !r.kurulum[0].includes(' three@')); });
test('Babylon projesinde three araçları eklenmez', () => { const r = sec({ tur: 'fps', proje: projeyiTara(gecici({ 'package.json': '{"dependencies":{"@babylonjs/core":"9"}}' })) }); assert.equal(r.motor, 'babylon'); assert.ok(!ids(r).includes('postprocessing') && atilan(r).includes('vfx')); });
test('hatalı girdi açık hata verir', () => { assert.throws(() => sec({ ozellikler: ['ucan'] }), /Bilinmeyen özellik/); assert.throws(() => sec({ tur: 'x' }), /Bilinmeyen tür/); assert.throws(() => sec({ boyut: '4b' })); });
test('arazi + VFX: paket çakışır, efekt dosya olarak kopyalanır', () => { const r = sec({ tur: 'acikdunya', ozellikler: ['efekt'] }); assert.equal(r.three, '0.185.1'); assert.equal(r.secilen.find((s) => s.id === 'vfx').tur, 'dosya kopyası'); assert.ok(!r.kurulum.join().includes('VFX') && r.uyari.some((u) => u.includes('VFX'))); });
test('VFX tek başına paket olarak kurulur', () => assert.ok(sec({ tur: 'fps' }).kurulum[0].includes('VFX-Library')));
test('her tür ve özellik birleşimi ortak three sürümü bulur', () => { const oz = ['arazi', 'agac', 'tarama', 'efekt', 'parlama', 'yorunge', 'shader']; for (let i = 0; i < 128; i++) assert.ok(sec({ boyut: '3b', ozellikler: oz.filter((_, k) => i >> k & 1) }).three); });

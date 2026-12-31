import { ZZFX, zzfx } from 'zzfx';

// Tarayıcı sesi ilk dokunuşa kadar kapalı tutar; sesAc bir tıklama içinde çağrılmalı.
export const sesAc = () => ZZFX.audioContext.resume();
const son = {};
const cal = (ad, ses, ara = 0) => () => { const t = performance.now(); if (t - (son[ad] ?? -1e9) < ara) return; son[ad] = t; zzfx(...ses); };
export const ses = {
  topla: cal('topla', [, , 925, .04, .1, .2, 1, .3, , 6.27, 184, .09]),
  carp: cal('carp', [.8, , 129, .01, , .15, , , , , , , , 5], 120),
  bitis: cal('bitis', [, , 537, .02, .2, .5, 1, 1.59, -6.98, 4.97]),
};

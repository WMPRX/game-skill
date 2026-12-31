import nipplejs from 'nipplejs';

// Oyun yalnızca {x, y} görür (-1..1, y ileri). Yeni kumanda eklemek oyunu değiştirmez.
export function girdiKur(bolge) {
  const tuslar = new Set(), kol = { x: 0, y: 0 };
  addEventListener('keydown', (e) => { if (e.code.startsWith('Arrow')) e.preventDefault(); tuslar.add(e.code); });
  addEventListener('keyup', (e) => tuslar.delete(e.code));
  addEventListener('blur', () => tuslar.clear()); // sekme değişince takılı tuş kalmasın
  if (matchMedia('(pointer: coarse)').matches) {
    const j = nipplejs.create({ zone: bolge, mode: 'dynamic', color: { front: 'rgba(255,255,255,.7)', back: 'rgba(255,255,255,.2)' }, size: 120 });
    j.on('move', (e) => { kol.x = e.data.vector.x; kol.y = e.data.vector.y; }); // nipplejs 1.x: tek argüman
    j.on('end', () => { kol.x = kol.y = 0; });
  }
  const bas = (...k) => (k.some((c) => tuslar.has(c)) ? 1 : 0);
  return () => {
    const x = bas('ArrowRight', 'KeyD') - bas('ArrowLeft', 'KeyA') + kol.x, y = bas('ArrowUp', 'KeyW') - bas('ArrowDown', 'KeyS') + kol.y;
    const b = Math.max(1, Math.hypot(x, y));
    return { x: x / b, y: y / b };
  };
}

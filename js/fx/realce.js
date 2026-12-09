/* ============================================================================
   Realce que acompanha o cursor (borda e brilho dos cards).
   Define --mx/--my em cada item, em pixels relativos ao próprio item.
   Só em dispositivos com mouse; uma única medição por quadro.
   ============================================================================ */

export function realce(grade, seletor) {
  if (!grade || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const itens = [...grade.querySelectorAll(seletor)];
  let deslocamentos = [], raf = 0, px = 0, py = 0;

  const medir = () => {
    const g = grade.getBoundingClientRect();
    deslocamentos = itens.map(el => {
      const r = el.getBoundingClientRect();
      return [r.left - g.left, r.top - g.top];
    });
  };

  grade.addEventListener('pointerenter', () => {
    medir();
    grade.classList.add('is-realce');
  });
  grade.addEventListener('pointerleave', () => grade.classList.remove('is-realce'));
  grade.addEventListener('pointermove', e => {
    px = e.clientX; py = e.clientY;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const g = grade.getBoundingClientRect();
      const x = px - g.left, y = py - g.top;
      itens.forEach((el, i) => {
        const [dx, dy] = deslocamentos[i] || [0, 0];
        el.style.setProperty('--mx', `${(x - dx).toFixed(0)}px`);
        el.style.setProperty('--my', `${(y - dy).toFixed(0)}px`);
      });
    });
  }, { passive: true });
  addEventListener('resize', () => { if (grade.classList.contains('is-realce')) medir(); });
}

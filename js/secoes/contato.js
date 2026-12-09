/* ============================================================================
   Seção 5 — Chamada final: liga o globo só quando a seção se aproxima.
   ============================================================================ */
import { $ } from '../core/dom.js';
import { quandoVisivel, reduzMovimento } from '../core/movimento.js';

export function iniciarContato() {
  const alvo = $('.contato__globo');
  const canvas = alvo?.querySelector('canvas');
  if (!canvas) return;
  let globo = null, carregando = false, visivel = false;
  quandoVisivel(alvo, async v => {
    visivel = v;
    if (globo) { globo.ativo(v); return; }
    if (!v || carregando) return;
    carregando = true;
    try {
      const { criarGlobo } = await import('../fx/globo.js');
      globo = criarGlobo(canvas, { estatico: reduzMovimento() });
      canvas.classList.add('is-on');
      globo.ativo(visivel);
    } catch { /* sem globo, a seção continua completa */ }
  }, '300px 0px');
}

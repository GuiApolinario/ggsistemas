/* ============================================================================
   Navegação, barra de progresso, botão flutuante do WhatsApp e rodapé.
   ============================================================================ */
import { $, $$ } from '../core/dom.js';
import { aoRolar, aoMedir, quandoVisivel, reduzMovimento } from '../core/movimento.js';

export function iniciarNav() {
  const nav = $('.nav');
  const barra = $('.progresso');
  const wa = $('.wa-flutuante');
  const botaoMenu = $('.nav__menu');
  const links = $('.nav__links');
  if (!nav) return;

  /* ---------- Estado conforme a rolagem ---------- */
  let rolavel = 1;
  let solida = null, waVisivel = null, progresso = -1;
  // Seções que já têm o próprio botão de WhatsApp em destaque
  const comBotao = new Set();

  aoMedir(e => { rolavel = Math.max(1, document.documentElement.scrollHeight - e.vh); });

  ['#solucoes .prompt', '#contato'].forEach(sel => {
    const alvo = $(sel);
    if (!alvo) return;
    quandoVisivel(alvo, v => {
      if (v) comBotao.add(sel); else comBotao.delete(sel);
      atualizarWa(window.scrollY, innerHeight);
    }, '0px');
  });

  function atualizarWa(y, vh) {
    // Some no hero (que já tem o botão principal) e onde já há um botão próprio
    const mostrar = y > vh * 0.9 && comBotao.size === 0;
    if (mostrar !== waVisivel) {
      wa?.classList.toggle('is-visivel', mostrar);
      waVisivel = mostrar;
    }
  }

  aoRolar(({ y, vh }) => {
    const s = y > 24;
    if (s !== solida) { nav.classList.toggle('is-solida', s); solida = s; }

    const p = Math.min(1, y / rolavel);
    if (Math.abs(p - progresso) > 0.0015) {
      if (barra) barra.style.transform = `scaleX(${p.toFixed(4)})`;
      progresso = p;
    }
    atualizarWa(y, vh);
  });

  /* ---------- Menu do celular ---------- */
  const usoIcone = botaoMenu?.querySelector('use');
  const definirMenu = aberto => {
    nav.classList.toggle('is-aberta', aberto);
    botaoMenu?.setAttribute('aria-expanded', String(aberto));
    botaoMenu?.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
    usoIcone?.setAttribute('href', aberto ? '#i-fechar' : '#i-menu');
  };
  botaoMenu?.addEventListener('click', () => definirMenu(!nav.classList.contains('is-aberta')));
  links?.addEventListener('click', e => { if (e.target.closest('a')) definirMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('is-aberta')) {
      definirMenu(false);
      botaoMenu?.focus();
    }
  });
  document.addEventListener('click', e => {
    if (nav.classList.contains('is-aberta') && !nav.contains(e.target)) definirMenu(false);
  });

  /* ---------- Link ativo conforme a seção na tela ---------- */
  const mapa = new Map(
    $$('.nav__links a[href^="#"]').map(a => [a.getAttribute('href').slice(1), a])
  );
  if ('IntersectionObserver' in window && mapa.size) {
    const io = new IntersectionObserver(entradas => {
      for (const e of entradas) {
        const a = mapa.get(e.target.id);
        if (!a) continue;
        a.classList.toggle('is-ativo', e.isIntersecting);
        if (e.isIntersecting) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      }
    }, { rootMargin: '-45% 0px -50% 0px' });
    mapa.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }
}

/* Ano corrente, meteoros do rodapé e e-mail montado em tempo de execução: o
   endereço não fica como texto puro no HTML (dificulta a raspagem automática
   por robôs), sem esconder nada de quem visita o site. */
export function iniciarRodape() {
  const ano = $('#ano');
  if (ano) ano.textContent = String(new Date().getFullYear());

  // Meteoros do rodapé: só caem enquanto o rodapé está na tela
  const ceu = $('.rodape__ceu');
  if (ceu && !reduzMovimento()) quandoVisivel(ceu, v => ceu.classList.toggle('is-ativo', v), '0px');

  const link = $('#emailContato');
  const { mailUser: usuario, mailDomain: dominio } = link?.dataset || {};
  if (!link || !usuario || !dominio) return;
  const endereco = `${usuario}@${dominio}`;
  // Mesmo comportamento do site anterior: abre a escrita do Gmail numa aba
  // (um mailto: não faz nada em computadores sem programa de e-mail).
  link.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(endereco)}&su=${encodeURIComponent('Contato via site')}`;
  const texto = link.querySelector('[data-email]');
  if (texto) texto.textContent = endereco;
}

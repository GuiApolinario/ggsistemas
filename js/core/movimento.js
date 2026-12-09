/* ============================================================================
   Movimento: preferências do usuário, laço único de rolagem e revelações.
   ----------------------------------------------------------------------------
   • Um ÚNICO requestAnimationFrame por quadro lê a posição da rolagem e
     repassa a todos os componentes (hero, universo de código, navegação).
     Nada mede o layout durante a rolagem: as medidas são feitas só quando
     a janela muda de tamanho ou a altura da página muda (aoMedir).
   • Respeita prefers-reduced-motion em tudo.
   ============================================================================ */
import { $$ } from './dom.js';

const mqReduz = matchMedia('(prefers-reduced-motion: reduce)');
const mqToque = matchMedia('(hover: none), (pointer: coarse)');

export const reduzMovimento = () => mqReduz.matches;
export const telaDeToque = () => mqToque.matches;

/* LEITURA ESTÁVEL (decisão herdada do site anterior): em tela de toque ou
   estreita nenhum texto desliza embaixo dos olhos de quem lê — só aparece. */
export const leituraEstavel = () => reduzMovimento() || telaDeToque() || innerWidth < 1024;

export const estado = { y: window.scrollY, vh: window.innerHeight, vw: window.innerWidth };

const assinantes = new Set();
const medidores = new Set();
let pedido = 0;

function quadro() {
  pedido = 0;
  estado.y = window.scrollY;
  for (const fn of assinantes) fn(estado);
}

export function agendar() {
  if (!pedido) pedido = requestAnimationFrame(quadro);
}

/** Registra uma função chamada a cada quadro em que a página rolou. */
export function aoRolar(fn) {
  assinantes.add(fn);
  agendar();
  return () => assinantes.delete(fn);
}

/** Registra uma função de medição (resize, mudança de altura da página). */
export function aoMedir(fn) {
  medidores.add(fn);
  fn(estado);
  return () => medidores.delete(fn);
}

export function medirTudo() {
  estado.vh = window.innerHeight;
  estado.vw = window.innerWidth;
  for (const fn of medidores) fn(estado);
  agendar();
}

let timerMedida;
const medirDepois = () => {
  clearTimeout(timerMedida);
  timerMedida = setTimeout(medirTudo, 120);
};

addEventListener('scroll', agendar, { passive: true });
addEventListener('resize', medirDepois);
addEventListener('load', medirTudo);
if ('ResizeObserver' in window) new ResizeObserver(medirDepois).observe(document.body);
document.fonts?.ready?.then(medirTudo).catch(() => {});

/* ---------- Revelação ao entrar na tela ---------- */
let ioRevelar;
export function revelar(raiz = document) {
  const els = $$('.revelar:not(.is-visivel)', raiz);
  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('is-visivel'));
    return;
  }
  ioRevelar ||= new IntersectionObserver(entradas => {
    for (const e of entradas) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('is-visivel');
      ioRevelar.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
  els.forEach(el => ioRevelar.observe(el));
}

/** Chama cb(true/false) quando o elemento entra/sai da área visível. */
export function quandoVisivel(el, cb, margem = '120px 0px') {
  if (!('IntersectionObserver' in window)) { cb(true); return () => {}; }
  const io = new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin: margem });
  io.observe(el);
  return () => io.disconnect();
}

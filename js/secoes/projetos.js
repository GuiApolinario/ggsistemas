/* ============================================================================
   Seção 3 — Ideias que já saíram do papel
   ----------------------------------------------------------------------------
   Monta os cards a partir de js/dados/projetos.js (+ ajustes feitos no modo
   de edição), com:
   • moldura de navegador/programa + celular, em 3D, inclinando com o mouse;
   • "passeio" pela página inteira do site ao passar o mouse (desktop);
   • galeria em <dialog> nativo (teclado, toque e leitor de tela).
   ============================================================================ */
import { $, $$, escapeHtml, sanitizeUrl, sanitizeAsset, icone, limitar } from '../core/dom.js';
import { revelar, reduzMovimento } from '../core/movimento.js';
import { linkWhatsApp } from '../core/whatsapp.js';
import { MENSAGENS } from '../config.js';
import { PROJETOS } from '../dados/projetos.js';

const COR = /^#[0-9a-f]{3,8}$/i;

/** Aplica o "patch" salvo pelo modo de edição sobre os projetos do arquivo. */
export function mesclarProjetos(patch) {
  const p = patch && typeof patch === 'object' ? patch : {};
  const itens = p.itens && typeof p.itens === 'object' ? p.itens : {};
  const removidos = new Set(Array.isArray(p.removidos) ? p.removidos : []);
  const novos = Array.isArray(p.novos) ? p.novos.filter(n => n && typeof n === 'object' && n.id) : [];
  const ajuste = id => (Object.hasOwn(itens, id) && typeof itens[id] === 'object' ? itens[id] : {});
  return [
    ...PROJETOS.map(base => ({ ...base, ...ajuste(base.id) })),
    ...novos.map(n => ({ ...n, ...ajuste(n.id), novo: true }))
  ].filter(x => !removidos.has(x.id));
}

function cartao(p, i) {
  const num = String(i + 1).padStart(2, '0');
  const acento = COR.test(p.acento || '') ? p.acento : '#3366ff';
  const img = p.imagem || {};
  const src = sanitizeAsset(img.src);
  const src640 = sanitizeAsset(img.src640);
  const longa = sanitizeAsset(p.longa);
  const cel = sanitizeAsset(p.celular);
  const link = sanitizeUrl(p.link);
  const ehApp = p.moldura === 'app';
  const nome = escapeHtml(p.nome || 'Projeto');
  const stack = Array.isArray(p.stack) ? p.stack.filter(Boolean) : [];
  const temGaleria = (p.galeria || []).some(g => sanitizeAsset(g?.src)) || !!src;

  const barra = ehApp
    ? `<span class="moldura__titulo">${escapeHtml(p.titulo || p.nome || '')}</span><span class="moldura__janela"><i>&#8211;</i><i>&#9633;</i><i>&#215;</i></span>`
    : `<span class="moldura__pontos"><i></i><i></i><i></i></span><span class="moldura__url">${icone('cadeado')}<span>${escapeHtml(p.url || '')}</span></span>`;

  const imagem = src
    ? `<img class="moldura__img" src="${src640 || src}"${src640 ? ` srcset="${src640} 640w, ${src} 1280w" sizes="(max-width: 960px) 92vw, 620px"` : ''} width="1280" height="800" alt="${escapeHtml(img.alt || p.nome || '')}" loading="lazy" decoding="async">`
    : `<div class="moldura__vazia">${icone('galeria')}</div>`;

  return `
<article class="projeto revelar" data-id="${escapeHtml(p.id)}" style="--acento:${acento}">
  <div class="projeto__vitrine"${temGaleria ? ' data-abre-galeria' : ''}>
    <div class="projeto__luz" aria-hidden="true"></div>
    <div class="projeto__palco">
      <div class="moldura${ehApp ? ' moldura--app' : ''}">
        <div class="moldura__barra" aria-hidden="true">${barra}</div>
        <div class="moldura__tela">
          ${imagem}
          ${longa ? `<img class="moldura__img moldura__img--longa" data-src="${longa}" alt="" aria-hidden="true" decoding="async">` : ''}
        </div>
      </div>
      ${cel ? `<div class="celular" aria-hidden="true"><div class="celular__tela"><img src="${cel}" alt="" width="360" height="779" loading="lazy" decoding="async"></div></div>` : ''}
      ${p.selo?.valor ? `<div class="projeto__selo" aria-hidden="true"><b>${escapeHtml(p.selo.valor)}</b><span><i></i>${escapeHtml(p.selo.texto || '')}</span></div>` : ''}
    </div>
  </div>
  <div class="projeto__info">
    <div class="projeto__meta"><span class="projeto__num">${num}</span><span class="projeto__tag">${escapeHtml(p.tag || '')}</span></div>
    <h3 class="projeto__nome">${nome}</h3>
    ${p.resumo ? `<p class="projeto__cliente">${escapeHtml(p.resumo)}</p>` : ''}
    <p class="projeto__desc">${escapeHtml(p.descricao || '')}</p>
    ${stack.length ? `<ul class="projeto__stack" aria-label="Tecnologias usadas">${stack.map(t => `<li>${escapeHtml(t)}</li>`).join('')}</ul>` : ''}
    <div class="projeto__acoes">
      ${link ? `<a class="btn btn--primario btn--sm seta-mover" href="${escapeHtml(link)}" target="_blank" rel="noopener">Ver projeto ${icone('externo')}</a>` : ''}
      ${temGaleria ? `<button class="btn btn--fantasma btn--sm" type="button" data-galeria>${icone('galeria')} Ver telas</button>` : ''}
    </div>
    <a class="projeto__wa" href="${escapeHtml(linkWhatsApp(MENSAGENS.projeto(p.nome || 'apresentado')))}" target="_blank" rel="noopener">${icone('whatsapp')} Quero algo assim</a>
  </div>
  <div class="projeto__admin">
    <button class="btn btn--fantasma btn--sm" type="button" data-projeto-editar="${escapeHtml(p.id)}">${icone('lapis')} Editar</button>
    <button class="btn btn--fantasma btn--sm" type="button" data-projeto-remover="${escapeHtml(p.id)}">${icone('lixeira')} Remover</button>
  </div>
</article>`;
}

let atuais = [];

/** (Re)monta a lista de projetos. */
export function renderizarProjetos(patch) {
  const lista = $('#listaProjetos');
  if (!lista) return;
  atuais = mesclarProjetos(patch);
  lista.innerHTML = atuais.map(cartao).join('');
  revelar(lista);
  interacoes(lista);
}

export const projetosAtuais = () => atuais;

/* ---------- Interações ---------- */

function interacoes(lista) {
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches && !reduzMovimento();

  $$('.projeto', lista).forEach(card => {
    const vitrine = $('.projeto__vitrine', card);
    const projeto = atuais.find(p => p.id === card.dataset.id);
    if (!vitrine || !projeto) return;

    if (mouse) inclinacao(card, vitrine);

    // Clicar na vitrine é um atalho para o ponteiro; teclado e leitores de
    // tela usam o botão "Ver telas" (um só ponto de foco por ação).
    const botao = $('[data-galeria]', card);
    if (vitrine.hasAttribute('data-abre-galeria')) {
      vitrine.addEventListener('click', () => abrirGaleria(projeto, botao || vitrine));
    }
    botao?.addEventListener('click', e => abrirGaleria(projeto, e.currentTarget));
  });
}

function inclinacao(card, vitrine) {
  let r = null, yMedido = 0, raf = 0, px = 0, py = 0;
  const medir = () => { r = vitrine.getBoundingClientRect(); yMedido = window.scrollY; };

  vitrine.addEventListener('pointerenter', () => {
    medir();
    card._hover = true;
    vitrine.classList.add('is-mexendo');
    passeio(card, true);
  });
  vitrine.addEventListener('pointermove', e => {
    px = e.clientX; py = e.clientY;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      if (!card._hover) return;
      if (!r || yMedido !== window.scrollY) medir();
      const x = limitar((px - r.left) / r.width), y = limitar((py - r.top) / r.height);
      vitrine.style.setProperty('--ry', `${((x - 0.5) * 10).toFixed(2)}deg`);
      vitrine.style.setProperty('--rx', `${((0.5 - y) * 8).toFixed(2)}deg`);
      vitrine.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      vitrine.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    });
  });
  vitrine.addEventListener('pointerleave', () => {
    card._hover = false;
    vitrine.classList.remove('is-mexendo');
    vitrine.style.setProperty('--rx', '0deg');
    vitrine.style.setProperty('--ry', '0deg');
    passeio(card, false);
  });
}

/* Rola a captura da página inteira dentro da moldura, como um "tour" */
function passeio(card, ligar) {
  const tela = $('.moldura__tela', card);
  const longa = $('.moldura__img--longa', card);
  if (!tela || !longa) return;

  if (!ligar) {
    longa.style.transition = 'opacity .45s .55s, transform .9s cubic-bezier(.16,1,.3,1)';
    longa.style.transform = '';
    tela.classList.remove('is-longa');
    return;
  }
  const comecar = () => {
    if (!card._hover) return;
    const distancia = longa.offsetHeight - tela.clientHeight;
    if (distancia <= 4) return;
    const dur = limitar(distancia / 280, 2.4, 8);
    tela.classList.add('is-longa');
    longa.style.transition = `opacity .35s, transform ${dur.toFixed(2)}s cubic-bezier(.45,.05,.4,1) .25s`;
    longa.style.transform = `translate3d(0,${-distancia}px,0)`;
  };
  if (!longa.getAttribute('src')) longa.src = longa.dataset.src;
  if (longa.complete && longa.naturalHeight) requestAnimationFrame(comecar);
  else longa.addEventListener('load', () => requestAnimationFrame(comecar), { once: true });
}

/* ---------- Galeria ---------- */

let dlg, quem, itens = [], atual = 0;

function criarGaleria() {
  dlg = document.createElement('dialog');
  dlg.className = 'galeria';
  dlg.setAttribute('aria-labelledby', 'galeriaTitulo');
  dlg.innerHTML = `
    <div class="galeria__topo">
      <p class="galeria__titulo" id="galeriaTitulo"></p>
      <button class="galeria__fechar" type="button" aria-label="Fechar galeria">${icone('fechar')}</button>
    </div>
    <div class="galeria__corpo">
      <img alt="" decoding="async">
      <button class="galeria__nav galeria__nav--ant" type="button" aria-label="Imagem anterior">${icone('chevron-esq')}</button>
      <button class="galeria__nav galeria__nav--prox" type="button" aria-label="Próxima imagem">${icone('chevron-dir')}</button>
    </div>
    <div class="galeria__legenda"><span aria-live="polite"></span><a class="btn btn--fantasma btn--sm" target="_blank" rel="noopener" hidden>Abrir site ${icone('externo')}</a></div>`;
  document.body.append(dlg);

  $('.galeria__fechar', dlg).addEventListener('click', () => dlg.close());
  $('.galeria__nav--ant', dlg).addEventListener('click', () => mostrar(atual - 1));
  $('.galeria__nav--prox', dlg).addEventListener('click', () => mostrar(atual + 1));
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });     // fundo
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') mostrar(atual - 1);
    if (e.key === 'ArrowRight') mostrar(atual + 1);
  });
  dlg.addEventListener('close', () => {
    document.documentElement.classList.remove('trava');
    quem?.focus?.({ preventScroll: true });
  });

  // Deslizar o dedo para trocar de imagem
  let x0 = null;
  const corpo = $('.galeria__corpo', dlg);
  corpo.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') x0 = e.clientX; });
  corpo.addEventListener('pointerup', e => {
    if (x0 == null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50 && !corpo.classList.contains('is-rolavel')) mostrar(atual + (dx < 0 ? 1 : -1));
  });
}

function mostrar(i) {
  if (!itens.length) return;
  atual = (i + itens.length) % itens.length;
  const item = itens[atual];
  const img = $('.galeria__corpo img', dlg);
  const corpo = $('.galeria__corpo', dlg);
  corpo.classList.toggle('is-rolavel', !!item.longa);
  corpo.scrollTop = 0;
  img.src = item.src;
  img.alt = item.legenda || '';
  $('.galeria__titulo', dlg).innerHTML =
    `${escapeHtml(item.projeto)}<span>${atual + 1} / ${itens.length}</span>`;
  $('.galeria__legenda span', dlg).textContent = item.legenda || '';
  const unico = itens.length < 2;
  $$('.galeria__nav', dlg).forEach(b => { b.hidden = unico; });
}

function abrirGaleria(projeto, origem) {
  if (!dlg) criarGaleria();
  quem = origem;
  const imgPrincipal = sanitizeAsset(projeto.imagem?.src);
  itens = (projeto.galeria || [])
    .map(g => ({ ...g, src: sanitizeAsset(g?.src) }))
    .filter(g => g.src);
  if (!itens.length && imgPrincipal) itens = [{ src: imgPrincipal, legenda: projeto.imagem?.alt || '' }];
  if (!itens.length) return;
  itens.forEach(g => { g.projeto = projeto.nome; });

  const link = sanitizeUrl(projeto.link);
  const botao = $('.galeria__legenda a', dlg);
  botao.hidden = !link;
  if (link) botao.href = link;

  mostrar(0);
  document.documentElement.classList.add('trava');
  dlg.showModal();
}

/* ============================================================================
   Utilitários de DOM e segurança de conteúdo.
   ============================================================================ */

export const $  = (sel, ctx = document) => ctx.querySelector(sel);
export const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

export const limitar = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const mapear = (v, a, b) => limitar((v - a) / (b - a));
export const suave = t => t * t * (3 - 2 * t);

export const escapeHtml = str => String(str ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#039;');

/* Só deixa passar links que não conseguem executar código ao serem clicados
   (http/https/mailto/tel/relativos). Bloqueia javascript:, data:, vbscript:…
   Mesmo vindo de um campo preenchido pelo próprio admin, um link assim
   viraria XSS para qualquer visitante que clicasse. */
export function sanitizeUrl(url) {
  const v = String(url ?? '').trim();
  if (!v || v === '#') return '';
  if (/^(https?:|mailto:|tel:)/i.test(v)) return v;
  if (/^(\/(?!\/)|\.\/|#)/.test(v)) return v;
  return '';
}

/* Caminho de imagem do próprio site (pasta assets/). Nada de URL externa:
   a CSP só permite imagens do próprio domínio. */
export function sanitizeAsset(caminho) {
  const v = String(caminho ?? '').trim().replace(/^\.?\//, '');
  if (!/^assets\/[\w\-./]+\.(png|jpe?g|webp|gif|svg|avif)$/i.test(v)) return '';
  if (v.includes('..')) return '';
  return v;
}

/* Limpa o HTML vindo do modo de edição antes de guardar/exibir. O conteúdo
   passa por innerHTML e pode vir de uma colagem ou do banco compartilhado:
   só sobrevivem tags de formatação simples, sem atributos além de class. */
const TAGS_OK = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'SPAN', 'BR', 'SMALL', 'MARK', 'SUP', 'SUB']);

export function sanitizeHTML(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = String(html ?? '');
  const limpar = node => {
    for (const el of [...node.children]) {
      if (!TAGS_OK.has(el.tagName)) {
        el.replaceWith(...el.childNodes);
        continue;
      }
      for (const attr of [...el.attributes]) {
        if (attr.name.toLowerCase() !== 'class') el.removeAttribute(attr.name);
      }
      limpar(el);
    }
  };
  limpar(tpl.content);
  return tpl.innerHTML;
}

/* Aviso curto no rodapé da tela */
let timerToast;
export function toast(mensagem) {
  let el = $('#toast');
  if (!el) {
    el = Object.assign(document.createElement('div'), { id: 'toast', className: 'toast' });
    el.setAttribute('role', 'status');
    document.body.append(el);
  }
  el.textContent = mensagem;
  el.hidden = false;
  requestAnimationFrame(() => el.classList.add('is-visivel'));
  clearTimeout(timerToast);
  timerToast = setTimeout(() => {
    el.classList.remove('is-visivel');
    setTimeout(() => { el.hidden = true; }, 350);
  }, 3800);
}

/* Ícone do sprite SVG (definido no index.html) */
export const icone = (nome, classe = '') =>
  `<svg class="ico ${classe}" aria-hidden="true"><use href="#i-${nome}"/></svg>`;

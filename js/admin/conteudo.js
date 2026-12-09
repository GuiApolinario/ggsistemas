/* ============================================================================
   Conteúdo editável — camadas (a de baixo vence):
     1. textos do próprio HTML            (padrão)
     2. content.json no repositório       (opcional, botão "Exportar")
     3. Supabase                           (o que vale para todos)
   Uma cópia da última leitura do Supabase fica no navegador e é aplicada
   na hora em visitas seguintes, sem "piscar" o texto antigo.
   ============================================================================ */
import { $$, sanitizeHTML, sanitizeAsset } from '../core/dom.js';
import { PREFIXO } from '../config.js';
import { lerConteudo } from './remoto.js';

const CACHE = 'gg.v2.conteudo';
const PROIBIDAS = new Set(['__proto__', 'constructor', 'prototype']);

export const conteudo = {
  dados: Object.create(null),
  padroes: Object.create(null)
};

/** Guarda os textos originais do HTML (para restaurar e exportar). */
export function capturarPadroes() {
  $$('[data-edit]').forEach(el => { conteudo.padroes[el.dataset.edit] = el.innerHTML.trim(); });
  $$('[data-edit-img]').forEach(el => { conteudo.padroes[el.dataset.editImg] = el.getAttribute('src') || ''; });
}

function limpar(obj) {
  const out = Object.create(null);
  if (!obj || typeof obj !== 'object') return out;
  for (const [k, v] of Object.entries(obj)) {
    if (!k.startsWith(PREFIXO) || PROIBIDAS.has(k)) continue;
    out[k] = v;
  }
  return out;
}

/** Aplica os textos/imagens salvos aos elementos marcados no HTML. */
export function aplicar(dados = conteudo.dados) {
  $$('[data-edit]').forEach(el => {
    const chave = el.dataset.edit;
    if (el.isContentEditable && document.activeElement === el) return;   // não atropela quem está digitando
    const v = dados[chave];
    const html = typeof v === 'string' ? sanitizeHTML(v) : conteudo.padroes[chave];
    if (html != null && el.innerHTML !== html) el.innerHTML = html;
  });
  $$('[data-edit-img]').forEach(el => {
    const chave = el.dataset.editImg;
    const src = sanitizeAsset(dados[chave]) || conteudo.padroes[chave];
    if (src && el.getAttribute('src') !== src) el.setAttribute('src', src);
  });
}

async function lerArquivo() {
  try {
    const res = await fetch('content.json', { cache: 'no-cache' });
    return res.ok ? limpar(await res.json()) : {};
  } catch {
    return {};
  }
}

/** Aplica o que estiver em cache imediatamente. Retorna os dados. */
export function aplicarCache() {
  try {
    const cache = JSON.parse(localStorage.getItem(CACHE) || 'null');
    if (cache && typeof cache === 'object') {
      conteudo.dados = limpar(cache);
      aplicar();
    }
  } catch { /* cache corrompido ou indisponível */ }
  return conteudo.dados;
}

/** Busca content.json + Supabase. Resolve com { dados, mudou }. */
export async function carregar() {
  const [arquivo, remoto] = await Promise.all([lerArquivo(), lerConteudo()]);
  const base = remoto ?? conteudo.dados;           // offline: mantém o último conhecido
  const novo = Object.assign(Object.create(null), arquivo, base);
  if (remoto) {
    try { localStorage.setItem(CACHE, JSON.stringify(remoto)); } catch { /* cota cheia */ }
  }
  const mudou = JSON.stringify(novo) !== JSON.stringify(conteudo.dados);
  conteudo.dados = novo;
  if (mudou) aplicar();
  return { dados: novo, mudou };
}

/** Atualiza um valor localmente (a gravação remota é feita pelo editor). */
export function definir(chave, valor) {
  if (!chave.startsWith(PREFIXO) || PROIBIDAS.has(chave)) return;
  if (valor === undefined) delete conteudo.dados[chave];
  else conteudo.dados[chave] = valor;
  try {
    const cache = JSON.parse(localStorage.getItem(CACHE) || '{}');
    if (valor === undefined) delete cache[chave]; else cache[chave] = valor;
    localStorage.setItem(CACHE, JSON.stringify(cache));
  } catch { /* sem armazenamento local */ }
}

export function limparCache() {
  try { localStorage.removeItem(CACHE); } catch { /* nada a fazer */ }
}

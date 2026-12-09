/* ============================================================================
   Supabase — conteúdo editado que vale para todos os visitantes.
   ----------------------------------------------------------------------------
   • Leitura (todo visitante): uma chamada REST simples, sem baixar o SDK.
   • Login e gravação (só o admin): o supabase-js é carregado sob demanda de
     vendor/supabase.js — visitantes nunca baixam esse arquivo.
   Tabela e regras de segurança: supabase/setup.sql (inalterados). As linhas
   desta versão do site usam chaves "txt:v2.…", "json:v2.…" e "img:v2.…".
   ============================================================================ */
import { SUPABASE, PREFIXO } from '../config.js';

const TABELA = 'site_content';
let cliente = null;
let sessao = null;

export const configurado = () => !!(SUPABASE?.url && SUPABASE?.anonKey);
export const logado = () => !!sessao;

/** Lê todo o conteúdo publicado desta versão do site. null = indisponível. */
export async function lerConteudo() {
  if (!configurado()) return null;
  const filtro = encodeURIComponent(`*:${PREFIXO}*`);
  const url = `${SUPABASE.url}/rest/v1/${TABELA}?select=key,html&key=like.${filtro}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const res = await fetch(url, {
      headers: { apikey: SUPABASE.anonKey, Accept: 'application/json' },
      signal: ctrl.signal
    });
    if (!res.ok) return null;
    return decodificar(await res.json());
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function decodificar(linhas) {
  const out = Object.create(null);
  if (!Array.isArray(linhas)) return out;
  for (const linha of linhas) {
    const { key, html } = linha || {};
    if (typeof key !== 'string' || typeof html !== 'string') continue;
    const i = key.indexOf(':');
    const tipo = key.slice(0, i);
    const nome = key.slice(i + 1);
    if (!nome.startsWith(PREFIXO) || ['__proto__', 'constructor', 'prototype'].includes(nome)) continue;
    if (tipo === 'json') {
      try { out[nome] = JSON.parse(html); } catch { /* linha corrompida: ignora */ }
    } else {
      out[nome] = html;
    }
  }
  return out;
}

async function obterCliente() {
  if (cliente) return cliente;
  const { createClient } = await import('../../vendor/supabase.js');
  cliente = createClient(SUPABASE.url, SUPABASE.anonKey, {
    auth: {
      // A sessão de admin morre ao fechar/recarregar a aba: ninguém fica
      // logado num computador compartilhado sem perceber.
      persistSession: false,
      autoRefreshToken: true,
      detectSessionInUrl: false
    }
  });
  return cliente;
}

/** Login validado no servidor (Supabase Auth). */
export async function entrar(email, senha) {
  if (!configurado()) return { ok: false, motivo: 'offline' };
  try {
    const sb = await obterCliente();
    const { data, error } = await sb.auth.signInWithPassword({ email, password: senha });
    if (error || !data?.session) return { ok: false, motivo: 'invalido' };
    if (SUPABASE.adminUid && data.user?.id !== SUPABASE.adminUid) {
      await sb.auth.signOut().catch(() => {});
      return { ok: false, motivo: 'invalido' };
    }
    sessao = data.session;
    return { ok: true };
  } catch {
    return { ok: false, motivo: 'rede' };
  }
}

export async function sair() {
  sessao = null;
  try { await cliente?.auth.signOut(); } catch { /* sessão já expirada */ }
}

/** Publica uma chave. tipo: 'txt' | 'json' | 'img' */
export async function salvar(chave, valor, tipo = 'txt') {
  if (!cliente || !sessao) return false;
  const html = tipo === 'json' ? JSON.stringify(valor) : String(valor ?? '');
  try {
    const { error } = await cliente
      .from(TABELA)
      .upsert({ key: `${tipo}:${chave}`, html }, { onConflict: 'key' });
    return !error;
  } catch {
    return false;
  }
}

/** Apaga tudo o que ESTA versão do site publicou (botão Restaurar). */
export async function limparTudo() {
  if (!cliente || !sessao) return false;
  try {
    const { error } = await cliente.from(TABELA).delete().like('key', `%:${PREFIXO}%`);
    return !error;
  } catch {
    return false;
  }
}

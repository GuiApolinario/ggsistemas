/* ============================================================================
   Configuração central do site.
   Número do WhatsApp comercial e mensagens prontas usadas nos botões.
   ============================================================================ */

export const WHATSAPP = '5515997365401';

export const MENSAGENS = {
  hero:     'Olá! Vim pelo site da GG Sistemas e quero tirar minha ideia do papel. 🚀',
  contato:  'Olá! Vim pelo site da GG Sistemas e quero conversar sobre um projeto.',
  diferente:'Olá! Vim pelo site da GG Sistemas. Tenho uma ideia diferente e quero descobrir como transformá-la em realidade.',
  /** Mensagem montada a partir do campo "Quero criar ___". */
  criar: oque => `Olá! Vim pelo site da GG Sistemas e quero criar ${oque}. Podemos conversar?`,
  // "Projeto Pé no Chão" já começa com "Projeto": evita "o projeto Projeto…"
  projeto: nome => `Olá! Vi ${/^projeto\b/i.test(nome) ? 'o' : 'o projeto'} ${nome} no site da GG Sistemas e quero algo parecido para o meu negócio.`
};

/* Supabase (opcional) — valores em supabase-config.js, na raiz do site.
   Com eles preenchidos, o conteúdo editado no modo de edição vale para todos
   os visitantes. As chaves desta versão do site usam o prefixo "v2." para
   não colidir com o que foi salvo pela versão anterior. */
export const SUPABASE = window.GG_SUPABASE || null;
export const PREFIXO = 'v2.';

/* ============================================================================
   GG Sistemas — ponto de entrada (módulo ES, sem bibliotecas externas)
   ----------------------------------------------------------------------------
   Cada seção é um componente independente em js/secoes/. O universo de
   código e os projetos iniciam já; o globo da chamada final e o modo de
   edição só são baixados quando necessários.
   ============================================================================ */
import { $ } from './core/dom.js';
import { revelar, medirTudo } from './core/movimento.js';
import { iniciarNav, iniciarRodape } from './secoes/nav.js';
import { iniciarHero } from './secoes/hero.js';
import { iniciarCodigo } from './secoes/codigo.js';
import { renderizarProjetos } from './secoes/projetos.js';
import { iniciarSolucoes } from './secoes/solucoes.js';
import { iniciarContato } from './secoes/contato.js';
import { capturarPadroes, aplicarCache, carregar } from './admin/conteudo.js';

const html = document.documentElement;
// Se a rede de segurança do inicio.js já desistiu (conexão muito lenta),
// a página segue no modo estático, sem esconder nada que já está na tela.
const tarde = !html.classList.contains('js');
window.__ggOk = true;

const seguro = (nome, fn) => {
  try { fn(); } catch (e) { console.error(`[GG Sistemas] ${nome}:`, e); }
};

/* Conteúdo editado (cache local primeiro, para não "piscar") */
capturarPadroes();
const dados = aplicarCache();
let portfolio = JSON.stringify(dados['v2._portfolio'] ?? null);

seguro('nav', iniciarNav);
seguro('rodapé', iniciarRodape);
seguro('hero', () => iniciarHero({ estatico: tarde }));
if (!tarde) seguro('código', iniciarCodigo);
seguro('projetos', () => renderizarProjetos(dados['v2._portfolio']));
seguro('soluções', iniciarSolucoes);
seguro('contato', iniciarContato);
revelar();

/* Atualiza com o que estiver publicado no Supabase / content.json */
carregar().then(({ dados: novos }) => {
  const atual = JSON.stringify(novos['v2._portfolio'] ?? null);
  if (atual !== portfolio) {
    portfolio = atual;
    seguro('projetos', () => renderizarProjetos(novos['v2._portfolio']));
  }
  medirTudo();
}).catch(() => {});

/* Cadeado do rodapé: carrega o modo de edição sob demanda */
$('#abrirAdmin')?.addEventListener('click', async () => {
  try {
    const { alternarAdmin } = await import('./admin/editor.js');
    alternarAdmin();
  } catch (e) {
    console.error('[GG Sistemas] editor:', e);
  }
});

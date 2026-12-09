/* ============================================================================
   Seção 2 — Por trás do código: as janelas e o código digitado nelas.
   ----------------------------------------------------------------------------
   Marcação de realce: ‹classe|texto›  →  <span class="t-classe">texto</span>
   Classes: com (comentário), kw (palavra-chave), str (texto), fn (função),
   num (número), tag, attr, prop, type, pun (pontuação), var, ok, dim, prompt.
   Use só caracteres latinos (a fonte monoespaçada é recortada para eles) e
   linhas de até ~44 caracteres, para caber também no celular.

   tipo:     'codigo' (padrão) | 'terminal' | 'ia' | 'api' | 'sql' | 'preview'
   movel:    false → não aparece em telas pequenas (menos poluição visual)
   opcional: true  → some na versão estática (movimento reduzido)
   ============================================================================ */

export const JANELAS = [
  {
    id: 'html', arquivo: 'index.html', extra: 'HTML', acento: '#6aa1ff',
    linhas: [
      '‹com|<!-- por trás do código -->›',
      '‹pun|<›‹tag|section› ‹attr|class›‹pun|=›‹str|"hero"›‹pun|>›',
      '  ‹pun|<›‹tag|h1›‹pun|>›Sua ideia, ‹pun|<›‹tag|em›‹pun|>›no ar‹pun|</›‹tag|em›‹pun|></›‹tag|h1›‹pun|>›',
      '  ‹pun|<›‹tag|p›‹pun|>›Rápida, bonita e segura.‹pun|</›‹tag|p›‹pun|>›',
      '  ‹pun|<›‹tag|a› ‹attr|class›‹pun|=›‹str|"btn"› ‹attr|href›‹pun|=›‹str|"#contato"›‹pun|>›',
      '    Começar agora',
      '  ‹pun|</›‹tag|a›‹pun|>›',
      '‹pun|</›‹tag|section›‹pun|>›'
    ]
  },
  {
    id: 'css', arquivo: 'estilos.css', extra: 'CSS', acento: '#f0abfc', movel: false, opcional: true,
    linhas: [
      '‹type|.hero› ‹pun|{›',
      '  ‹prop|display›‹pun|:› ‹kw|grid›‹pun|;›',
      '  ‹prop|place-items›‹pun|:› ‹kw|center›‹pun|;›',
      '  ‹prop|min-height›‹pun|:› ‹num|100svh›‹pun|;›',
      '  ‹prop|background›‹pun|:› ‹str|#05070c›‹pun|;›',
      '‹pun|}›',
      '‹type|.btn›‹pun|:›‹fn|hover› ‹pun|{›',
      '  ‹prop|transform›‹pun|:› ‹fn|translateY›‹pun|(›‹num|-2px›‹pun|);›',
      '  ‹prop|box-shadow›‹pun|:› ‹num|0 0 40px› ‹str|#22d3ee›‹pun|;›',
      '‹pun|}›'
    ]
  },
  {
    id: 'ts', arquivo: 'app.ts', extra: 'TypeScript', acento: '#5ee1f5', opcional: true,
    linhas: [
      '‹kw|import› ‹pun|{› ‹var|criarPedido› ‹pun|}› ‹kw|from› ‹str|\'./api\'›‹pun|;›',
      '',
      '‹kw|type› ‹type|Cliente› ‹pun|=› ‹pun|{›',
      '  ‹prop|nome›‹pun|:› ‹type|string›‹pun|;›',
      '  ‹prop|whatsapp›‹pun|:› ‹type|string›‹pun|;›',
      '‹pun|};›',
      '',
      '‹kw|export async function› ‹fn|enviar›‹pun|(›‹var|c›‹pun|:› ‹type|Cliente›‹pun|) {›',
      '  ‹kw|const› ‹var|pedido› ‹pun|=› ‹kw|await› ‹fn|criarPedido›‹pun|(›‹var|c›‹pun|);›',
      '  ‹fn|avisar›‹pun|(›‹str|`Pedido #${pedido.id} pronto`›‹pun|);›',
      '  ‹kw|return› ‹var|pedido›‹pun|;›',
      '‹pun|}›'
    ]
  },
  {
    id: 'terminal', tipo: 'terminal', arquivo: 'terminal', extra: 'zsh', acento: '#4ade80',
    linhas: [
      '‹prompt|~/sua-ideia $› npm run build',
      '  ‹dim|42 módulos compilados em› ‹num|1,8s›',
      '‹prompt|~/sua-ideia $› npm test',
      '  ‹ok|128 testes passaram›',
      '‹prompt|~/sua-ideia $› git push origin main',
      '  ‹ok|Publicado:› ‹str|https://suaideia.com.br›'
    ]
  },
  {
    id: 'ia', tipo: 'ia', arquivo: 'agente.py', extra: 'Python · IA', acento: '#c4b5fd',
    linhas: [
      '‹kw|from› ‹var|gg.ia› ‹kw|import› ‹type|Agente›‹pun|,› ‹fn|ferramenta›',
      '',
      '‹fn|@ferramenta›',
      '‹kw|def› ‹fn|consultar_estoque›‹pun|(›‹var|item›‹pun|:› ‹type|str›‹pun|) ->› ‹type|int›‹pun|:›',
      '    ‹kw|return› ‹var|estoque›‹pun|.›‹fn|buscar›‹pun|(›‹var|item›‹pun|).›‹prop|total›',
      '',
      '‹var|agente› ‹pun|=› ‹type|Agente›‹pun|(›',
      '    ‹attr|modelo›‹pun|=›‹str|"ia-personalizada"›‹pun|,›',
      '    ‹attr|ferramentas›‹pun|=[›‹var|consultar_estoque›‹pun|],›',
      '    ‹attr|memoria›‹pun|=›‹num|True›‹pun|,›',
      '‹pun|)›',
      '‹var|agente›‹pun|.›‹fn|treinar›‹pun|(›‹str|"atendimentos.jsonl"›‹pun|)›'
    ]
  },
  {
    id: 'api', tipo: 'api', arquivo: 'rotas/pedidos.js', extra: 'Node.js · API', acento: '#7dd3fc',
    linhas: [
      '‹var|rota›‹pun|.›‹fn|post›‹pun|(›‹str|\'/pedidos\'›‹pun|,› ‹kw|async› ‹pun|(›‹var|req›‹pun|,› ‹var|res›‹pun|) => {›',
      '  ‹kw|const› ‹var|pedido› ‹pun|=› ‹fn|validar›‹pun|(›‹var|req›‹pun|.›‹prop|body›‹pun|);›',
      '  ‹kw|const› ‹var|novo› ‹pun|=› ‹kw|await› ‹var|db›‹pun|.›‹fn|salvar›‹pun|(›‹var|pedido›‹pun|);›',
      '  ‹kw|await› ‹var|whatsapp›‹pun|.›‹fn|avisar›‹pun|(›‹var|novo›‹pun|);›',
      '  ‹var|res›‹pun|.›‹fn|status›‹pun|(›‹num|201›‹pun|).›‹fn|json›‹pun|(›‹var|novo›‹pun|);›',
      '‹pun|});›'
    ],
    resposta: {
      status: '201 Created · 38 ms',
      corpo: '‹pun|{› ‹prop|"id"›‹pun|:› ‹num|1042›‹pun|,› ‹prop|"status"›‹pun|:› ‹str|"confirmado"› ‹pun|}›'
    }
  },
  {
    id: 'sql', tipo: 'sql', arquivo: 'banco.sql', extra: 'PostgreSQL', acento: '#f6c177', opcional: true,
    linhas: [
      '‹kw|CREATE TABLE› ‹type|clientes› ‹pun|(›',
      '  ‹var|id›     ‹type|SERIAL› ‹kw|PRIMARY KEY›‹pun|,›',
      '  ‹var|nome›   ‹type|TEXT› ‹kw|NOT NULL›‹pun|,›',
      '  ‹var|cidade› ‹type|TEXT›',
      '‹pun|);›',
      '',
      '‹kw|SELECT› ‹var|cidade›‹pun|,› ‹fn|COUNT›‹pun|(*)› ‹kw|AS› ‹var|total›',
      '  ‹kw|FROM› ‹type|clientes›',
      ' ‹kw|GROUP BY› ‹var|cidade›',
      ' ‹kw|ORDER BY› ‹var|total› ‹kw|DESC›‹pun|;›'
    ],
    tabela: [
      ['#', 'cidade', 'total'],
      ['1', 'São Paulo', '128', 92],
      ['2', 'Sorocaba', '86', 62],
      ['3', 'Campinas', '54', 39]
    ]
  },
  {
    id: 'kotlin', arquivo: 'MainActivity.kt', extra: 'Android', acento: '#fb923c', movel: false, opcional: true,
    linhas: [
      '‹kw|class› ‹type|MainActivity› ‹pun|:› ‹type|ComponentActivity›‹pun|() {›',
      '  ‹kw|override fun› ‹fn|onCreate›‹pun|(›‹var|estado›‹pun|:› ‹type|Bundle?›‹pun|) {›',
      '    ‹kw|super›‹pun|.›‹fn|onCreate›‹pun|(›‹var|estado›‹pun|)›',
      '    ‹fn|setContent› ‹pun|{›',
      '      ‹type|AppTema› ‹pun|{›',
      '        ‹fn|TelaInicial›‹pun|(›‹attr|pedidos› ‹pun|=› ‹var|vm›‹pun|.›‹prop|pedidos›‹pun|)›',
      '      ‹pun|}›',
      '    ‹pun|}›',
      '  ‹pun|}›',
      '‹pun|}›'
    ]
  },
  {
    id: 'preview', tipo: 'preview', arquivo: 'suaideia.com.br', acento: '#22d3ee', final: true
  }
];

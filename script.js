/* ============================================================================
   Guilherme Apolinário Gonçalves — Portfólio
   script.js  |  ES Module
   ----------------------------------------------------------------------------
   Bibliotecas:
     • GSAP + ScrollTrigger .... timeline do hero, scroll reveal, contadores
     • Three.js ................ cena 3D do hero (partículas + icosaedro)
     • anime.js ................ stagger dos badges de skills
     • Motion One .............. micro-interações (spring nos botões/cards)
   ============================================================================ */

// 'motion' (assim como o Three.js) é resolvido via import map — recurso que
// celulares/navegadores mais antigos (ex.: iOS < 16.4) não suportam. Uma
// importação ESTÁTICA que falhasse aqui derrubaria o script.js INTEIRO: nada
// mais funcionaria, nem o alternador de tema, nem a revelação de texto ao
// rolar (que ficaria travada no estado inicial, parecendo texto fora do
// lugar). Por isso vira import dinâmico com fallback — se falhar, o resto
// do site continua funcionando normalmente, só sem essa micro-animação.
let inView = (el, cb) => { cb(); return () => {}; };

/* ==========================================================================
   0. CONFIGURAÇÃO
   ========================================================================== */

const CONFIG = {
  whatsapp: '5515997365401',
  storageKey: 'gag_portfolio_content_v1',
  authKey:    'gag_portfolio_session',
  /* Credenciais da área de edição. O login é sempre validado NO SERVIDOR via
     Supabase Auth (ver supabase-config.js) — sem Supabase configurado, a
     edição fica desativada, em vez de cair num modo local com senha fraca
     fixa no código. Existiu um fallback assim, mas guardava o hash SHA-256
     de uma senha de 4 caracteres direto no bundle público: qualquer um lendo
     o JavaScript do site tinha o alvo pronto para quebrar offline, e com o
     Supabase já em produção esse caminho nunca mais era usado de verdade —
     só sobrava como risco sem benefício. */
  auth: {
    // E-mail usado no Supabase Auth (precisa existir em Authentication → Users)
    email: 'guilhermeapolinario1001@gmail.com'
  }
};

/* Respeita usuários que pedem menos movimento no sistema operacional */
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (REDUCED) document.body.classList.add('no-motion');

/* LEITURA ESTÁVEL — nenhuma animação pode DESLOCAR texto no celular.
   -----------------------------------------------------------------
   Num monitor grande, deslizar um bloco 56px ao entrar na tela é um efeito
   discreto. Num celular é outra história:

     • a tela é curta, e 56px representam ~6% dela;
     • a coluna é estreita, então um deslocamento horizontal empurra a
       linha inteira e a leitura "escorrega" de lado;
     • os reveals disparam com o elemento JÁ VISÍVEL ('top 88%'), ou seja,
       a animação acontece com o texto embaixo dos olhos de quem lê;
     • o parallax do hero é preso à rolagem (scrub), então o título e o
       subtítulo se mexem SEM PARAR enquanto o dedo arrasta.

   Somado, é exatamente a queixa que chegou: "as letras ficam mudando de
   lugar". Em tela de toque ou estreita, portanto, as entradas viram fade
   puro (só opacidade) e o parallax do hero é desligado — o texto aparece
   suavemente, mas nunca sai do lugar. No desktop nada muda.

   Função (e não constante) porque o dispositivo pode ser girado: o HScroll
   reconstrói as animações a cada mudança de largura e precisa da resposta
   atualizada. */
const leituraEstavel = () =>
     REDUCED
  || window.matchMedia('(pointer: coarse)').matches
  || window.innerWidth < 1024;

const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];


/* ==========================================================================
   1. CONTEÚDO PADRÃO (editável no modo admin)
   ========================================================================== */

const DEFAULT_SKILLS = [
  { icon: 'bxl-javascript',  name: 'JavaScript',  level: 'Vanilla / ES6+' },
  { icon: 'bxl-nodejs',      name: 'Node.js',     level: 'Express / APIs' },
  { icon: 'bxl-python',      name: 'Python',      level: 'Automação / Dados' },
  { icon: 'bxl-html5',       name: 'HTML5',       level: 'Semântico' },
  { icon: 'bxl-css3',        name: 'CSS3',        level: 'Responsivo' },
  { icon: 'bx-data',         name: 'Bancos',      level: 'SQL / NoSQL' },
  { icon: 'bxl-git',         name: 'Git',         level: 'Versionamento' },
  { icon: 'bx-server',       name: 'APIs REST',   level: 'Integrações' },
  { icon: 'bxl-react',       name: 'React',       level: 'SPA' },
  { icon: 'bx-bot',          name: 'Automações',  level: 'Bots / Scripts' },
  { icon: 'bxl-firebase',    name: 'Firebase',    level: 'Realtime' },
  { icon: 'bx-mobile-alt',   name: 'Responsivo',  level: 'Mobile-first' }
];

const DEFAULT_SERVICES = [
  {
    icon: 'bx-rocket',
    title: 'Landing Pages de Alta Conversão',
    text: 'Páginas de venda para lançamentos, infoprodutos e campanhas. Cada detalhe pensado para transformar o visitante em comprador.'
  },
  {
    icon: 'bx-buildings',
    title: 'Sites Institucionais',
    text: 'A cara profissional da sua empresa, consultório ou escritório na internet. Elegante, confiável e fácil de achar no Google.'
  },
  {
    icon: 'bx-cart-alt',
    title: 'Lojas Virtuais (E-commerce)',
    text: 'Venda online 24 horas por dia. Catálogo, carrinho, pagamento e controle de estoque, tudo integrado e simples de gerenciar.'
  },
  {
    icon: 'bx-grid-alt',
    title: 'Sistemas Web sob Medida',
    text: 'Painéis, agendamentos, áreas de membros, ERPs e plataformas SaaS construídos exatamente para o jeito que a sua empresa trabalha.'
  },
  {
    icon: 'bx-news',
    title: 'Blogs e Portais de Conteúdo',
    text: 'Blogs e portais que atraem visitantes todos os dias e constroem a sua autoridade — otimizados para aparecer no Google.'
  },
  {
    icon: 'bx-bot',
    title: 'Automações e Integrações',
    text: 'WhatsApp, planilhas, CRM e pagamentos conversando entre si. Menos trabalho manual repetitivo e mais tempo para você vender.'
  }
];

const DEFAULT_PROJECTS = [
  {
    id: 'p1',
    title: 'Sistema de Gestão Comercial',
    tag: 'Sistema',
    category: 'sistemas',
    desc: 'Painel completo para controle de clientes, propostas e faturamento, com dashboard em tempo real e relatórios exportáveis.',
    stack: ['Node.js', 'JavaScript', 'SQL'],
    image: 'assets/projeto-1.svg',
    link: '#'
  },
  {
    id: 'p2',
    title: 'Landing Page de Alta Conversão',
    tag: 'Site',
    category: 'sites',
    desc: 'Página de captura com animações leves, formulário integrado ao WhatsApp e carregamento abaixo de 1 segundo.',
    stack: ['HTML5', 'CSS3', 'GSAP'],
    image: 'assets/projeto-2.svg',
    link: '#'
  },
  {
    id: 'p3',
    title: 'Robô de Automação de Relatórios',
    tag: 'Automação',
    category: 'automacoes',
    desc: 'Script que coleta dados de múltiplas fontes, gera planilhas consolidadas e envia por e-mail todos os dias automaticamente.',
    stack: ['Python', 'Pandas', 'API'],
    image: 'assets/projeto-3.svg',
    link: '#'
  },
  {
    id: 'p4',
    title: 'API REST para E-commerce',
    tag: 'Backend',
    category: 'sistemas',
    desc: 'API com autenticação JWT, controle de estoque e integração com gateway de pagamento, documentada e testada.',
    stack: ['Node.js', 'Express', 'MongoDB'],
    image: 'assets/projeto-4.svg',
    link: '#'
  },
  {
    id: 'p5',
    title: 'Site Institucional Corporativo',
    tag: 'Site',
    category: 'sites',
    desc: 'Presença digital moderna com área de blog gerenciável, multi-idioma e nota máxima no PageSpeed Insights.',
    stack: ['JavaScript', 'CSS3', 'SEO'],
    image: 'assets/projeto-5.svg',
    link: '#'
  },
  {
    id: 'p6',
    title: 'Bot de Atendimento WhatsApp',
    tag: 'Automação',
    category: 'automacoes',
    desc: 'Atendimento automatizado com fluxo de qualificação de leads e repasse inteligente para o time comercial.',
    stack: ['Node.js', 'API', 'Webhooks'],
    image: 'assets/projeto-6.svg',
    link: '#'
  }
];

const FILTERS = [
  { key: 'all',        label: 'Todos'      },
  { key: 'sites',      label: 'Sites'      },
  { key: 'sistemas',   label: 'Sistemas'   },
  { key: 'automacoes', label: 'Automações' }
];


/* ==========================================================================
   1b. SUPABASE — backend opcional
   --------------------------------------------------------------------------
   É o que faz a edição valer PARA TODOS. Sem as chaves preenchidas em
   supabase-config.js, `Remote.sb` fica null e o site inteiro continua
   funcionando em modo local (localStorage), sem nenhum erro na tela.
   ========================================================================== */

const Remote = {
  sb: null,        // cliente Supabase (null = modo local)
  session: null,   // sessão do admin autenticado

  get enabled() { return !!this.sb; },

  /** Carrega o SDK sob demanda; só se houver configuração válida. */
  async init() {
    const cfg = window.GG_SUPABASE;
    if (!cfg?.url || !cfg?.anonKey) return false;

    try {
      const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.47.10/+esm');
      this.sb = createClient(cfg.url, cfg.anonKey, {
        auth: {
          // A sessão de admin morre ao fechar a aba — ninguém fica logado
          // num computador compartilhado sem perceber.
          persistSession: false,
          autoRefreshToken: true
        }
      });
      return true;
    } catch (err) {
      console.warn('[GGSistemas] Supabase indisponível, seguindo em modo local.', err);
      this.sb = null;
      return false;
    }
  },

  /** Login real, validado no servidor. */
  async signIn(email, password) {
    if (!this.sb) return { ok: false, reason: 'offline' };
    try {
      const { data, error } = await this.sb.auth.signInWithPassword({ email, password });
      if (error || !data?.session) return { ok: false, reason: 'invalid' };
      this.session = data.session;
      return { ok: true };
    } catch {
      return { ok: false, reason: 'network' };
    }
  },

  async signOut() {
    this.session = null;
    try { await this.sb?.auth.signOut(); } catch { /* já expirada */ }
  },

  /** Lê todo o conteúdo publicado. */
  async fetchAll() {
    if (!this.sb) return null;
    try {
      const { data, error } = await this.sb.from('site_content').select('key,html');
      if (error || !data) return null;

      const out = {};
      for (const row of data) {
        // Chaves JSON voltam desserializadas (listas de projetos etc.)
        if (row.key.startsWith('json:')) {
          try { out[row.key.slice(5)] = JSON.parse(row.html); } catch { /* ignora linha corrompida */ }
        } else if (row.key.startsWith('img:')) {
          out[row.key.slice(4)] = row.html;
        } else {
          out[row.key.slice(4)] = row.html;   // 'txt:'
        }
      }
      return out;
    } catch {
      return null;
    }
  },

  /** Publica uma chave para todos os visitantes. */
  async save(key, value) {
    if (!this.sb || !this.session) return false;

    const isObj = typeof value === 'object' && value !== null;
    const isImg = typeof value === 'string' && value.startsWith('data:image/');
    const prefix = isObj ? 'json:' : (isImg ? 'img:' : 'txt:');
    const html = isObj ? JSON.stringify(value) : String(value);

    try {
      const { error } = await this.sb
        .from('site_content')
        .upsert({ key: prefix + key, html }, { onConflict: 'key' });
      return !error;
    } catch {
      return false;
    }
  },

  /** Apaga tudo que foi publicado (botão Restaurar). */
  async clearAll() {
    if (!this.sb || !this.session) return false;
    try {
      const { error } = await this.sb.from('site_content').delete().neq('key', '');
      return !error;
    } catch {
      return false;
    }
  }
};


/* ==========================================================================
   2. STORE — camadas: DOM (padrão) → content.json → Supabase → localStorage
   ========================================================================== */

const Store = {
  data: {},        // overrides ativos
  domDefaults: {}, // textos originais lidos do HTML

  /* Elementos que viram editáveis automaticamente. Sem isso, só o que
     tivesse data-edit escrito à mão seria editável — era por isso que os
     TÍTULOS não abriam para edição, apenas os parágrafos. */
  AUTO_EDIT: [
    '.section__title', '.section__lead', '.eyebrow',
    '.about__badge strong', '.about__badge span',
    '.hero__stats li span',
    '.cta-band h2', '.cta-band p',
    '.contact-card > div > span',
    '.footer__bottom p',
    '.h-hint'
    // Os modais ficam de fora de propósito: são a própria interface de
    // administração, não conteúdo do site.
  ].join(','),

  /** Dá uma chave a todo elemento editável e guarda o conteúdo original. */
  captureDom() {
    // 1) Marca automaticamente o que ainda não tem data-edit
    const vistos = {};
    $$(this.AUTO_EDIT).forEach(el => {
      if (el.dataset.edit) return;                    // já tem chave própria
      if (el.closest('[data-edit]')) return;          // dentro de outro editável
      const base = 'a' + chaveConteudo(el.innerHTML);
      const n = (vistos[base] = (vistos[base] || 0) + 1);
      el.dataset.edit = n > 1 ? `${base}-${n}` : base;
    });

    // 2) Guarda o padrão de todos
    $$('[data-edit]').forEach(el => {
      this.domDefaults[el.dataset.edit] = el.innerHTML.trim();
    });
  },

  /* Precedência (o de baixo vence):
       1. padrões do HTML
       2. content.json commitado no repositório
       3. Supabase        ← o que vale PARA TODOS
       4. localStorage    ← só quando não há Supabase */
  async load() {
    let fileData = {};
    try {
      const res = await fetch('content.json', { cache: 'no-store' });
      if (res.ok) fileData = await res.json();
    } catch { /* arquivo ausente é o caso normal — segue com os padrões */ }

    const remoteData = await Remote.fetchAll();   // null se não houver backend

    // Com Supabase ativo o localStorage é ignorado na leitura: a fonte da
    // verdade passa a ser o banco, senão o admin veria a própria cópia local
    // e acharia que publicou algo que os visitantes não estão vendo.
    let localData = {};
    if (!remoteData) {
      try { localData = JSON.parse(localStorage.getItem(CONFIG.storageKey) || '{}'); }
      catch { localData = {}; }
    }

    // Object.assign sobre um objeto "limpo" (sem protótipo) em vez de
    // spread: content.json/Supabase/localStorage passam por JSON.parse,
    // e uma chave "__proto__" nesses dados, combinada com spread, é o
    // padrão clássico de prototype pollution.
    this.data = Object.assign(Object.create(null), fileData, remoteData || {}, localData);
  },

  get(key, fallback) {
    return this.data[key] !== undefined ? this.data[key] : fallback;
  },

  /** Grava. Com Supabase, publica para todos; senão, salva local. */
  set(key, value) {
    // Nunca deixa uma chave vinda de fora (Supabase, content.json) mexer
    // no protótipo do objeto — higiene contra prototype pollution.
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') return;
    this.data[key] = value;

    if (Remote.enabled) {
      Remote.save(key, value).then(ok => {
        if (!ok) toast('Não consegui publicar. Verifique a conexão e tente de novo.');
      });
      return;
    }
    try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(this.data)); }
    catch { toast('Armazenamento local cheio — exporte o content.json.'); }
  },

  async reset() {
    if (Remote.enabled) await Remote.clearAll();
    localStorage.removeItem(CONFIG.storageKey);
    this.data = {};
  },

  /** Baixa o content.json para ser commitado no repositório. */
  export() {
    const payload = {
      ...this.data,
      _skills:   this.get('_skills',   DEFAULT_SKILLS),
      _services: this.get('_services', DEFAULT_SERVICES),
      _projects: this.get('_projects', DEFAULT_PROJECTS)
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = Object.assign(document.createElement('a'), { href: url, download: 'content.json' });
    a.click();
    URL.revokeObjectURL(url);
  },

  /** Aplica os textos salvos aos elementos [data-edit] / [data-edit-img]. */
  apply() {
    $$('[data-edit]').forEach(el => {
      const val = this.data[el.dataset.edit];
      if (typeof val === 'string') el.innerHTML = sanitizeHTML(val);
    });
    $$('[data-edit-img]').forEach(el => {
      const val = this.data[el.dataset.editImg];
      if (typeof val === 'string') aplicarImagem(el, val);
    });
    Layout.apply();
  }
};


/* Marca um contêiner de miniatura (ex.: .project__thumb) como vazio e
   garante que o placeholder "clique para inserir" apareça — usado tanto
   quando não há imagem definida quanto quando o arquivo falha ao carregar
   (404) ou é removido pelo modo de edição. Sem isso, a caixa fica em
   branco, sem nenhuma pista pro visitante/admin. */
function marcarThumbVazio(el) {
  el.classList.add('project__thumb--empty');
  if (!el.querySelector('.thumb-ph')) {
    el.insertAdjacentHTML('beforeend', '<i class="bx bx-image-alt thumb-ph"></i><span class="thumb-ph">clique para inserir</span>');
  }
}

/* Aplica uma imagem tanto em <img> quanto num contêiner (miniatura de card).
   Valor vazio = volta ao estado original / placeholder. */
function aplicarImagem(el, url) {
  if (el.tagName === 'IMG') {
    if (url) { el.src = url; el.classList.remove('is-missing'); }
    else     { el.classList.add('is-missing'); }
    return;
  }

  // Contêiner (ex.: .project__thumb)
  let img = el.querySelector('img');
  if (url) {
    if (!img) {
      img = document.createElement('img');
      img.loading = 'lazy';
      img.alt = '';
      el.prepend(img);
    }
    img.src = url;
    el.classList.remove('project__thumb--empty');
    el.querySelectorAll('.thumb-ph').forEach(n => n.remove());
  } else {
    img?.remove();
    marcarThumbVazio(el);
  }
}


/* ==========================================================================
   3. RENDERIZAÇÃO DAS SEÇÕES DINÂMICAS
   ========================================================================== */

const escapeHtml = str => String(str)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#039;');

/* Só deixa passar links que não conseguem executar JS quando clicados
   (http/https/mailto/relativos). Bloqueia javascript:, data:, vbscript:
   etc. — mesmo vindo de um campo preenchido pelo próprio admin, um link
   assim vira XSS pra qualquer visitante que clicar. */
function sanitizeUrl(url) {
  const v = String(url ?? '').trim();
  if (!v || v === '#') return '#';
  if (/^(https?:|mailto:|tel:|\/|\.\/|#)/i.test(v)) return v;
  return '#';
}

/* Limpa o HTML vindo do contenteditable antes de guardar/exibir.
   O conteúdo passa por innerHTML e pode vir de uma colagem do Word ou de
   um banco compartilhado — só sobrevivem as tags de formatação. */
const TAGS_OK = new Set(['B','STRONG','I','EM','U','SPAN','BR','SMALL','MARK','SUP','SUB']);

function sanitizeHTML(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = String(html);

  const limpar = node => {
    for (const el of [...node.children]) {
      if (!TAGS_OK.has(el.tagName)) {
        // Tag proibida: preserva o texto, descarta o elemento
        el.replaceWith(...el.childNodes);
        continue;
      }
      for (const attr of [...el.attributes]) {
        const nome = attr.name.toLowerCase();
        // Só class é permitida (o .grad dos títulos depende dela)
        if (nome !== 'class') el.removeAttribute(attr.name);
      }
      limpar(el);
    }
  };
  limpar(tpl.content);
  return tpl.innerHTML;
}

/* Chave estável derivada do CONTEÚDO, não da posição. Assim, acrescentar
   ou reordenar seções numa atualização do site não embaralha as edições
   já salvas — problema clássico de usar índices e0, e1, e2… */
function chaveConteudo(texto) {
  const t = String(texto).replace(/\s+/g, ' ').trim();
  let h = 5381;
  for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

function renderSkills() {
  const grid = $('#skillsGrid');
  if (!grid) return;
  const skills = Store.get('_skills', DEFAULT_SKILLS);

  grid.innerHTML = skills.map((s, i) => `
    <article class="skill" tabindex="0">
      <i class="bx ${escapeHtml(s.icon)}" aria-hidden="true"></i>
      <span data-edit="skl_${i}_name">${escapeHtml(s.name)}</span>
      <small data-edit="skl_${i}_level">${escapeHtml(s.level)}</small>
    </article>
  `).join('');

  // Halo que acompanha o cursor dentro de cada card
  $$('.skill', grid).forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

function renderServices() {
  const grid = $('#servicesGrid');
  if (!grid) return;
  const services = Store.get('_services', DEFAULT_SERVICES);

  // Sem .reveal aqui: itens dentro do trilho horizontal são animados
  // pela HScroll (o ScrollTrigger normal não funciona dentro de um pin).
  grid.innerHTML = services.map((s, i) => `
    <article class="service h-item">
      <div class="service__icon"><i class="bx ${escapeHtml(s.icon)}" aria-hidden="true"></i></div>
      <h3 data-edit="svc_${i}_title">${escapeHtml(s.title)}</h3>
      <p data-edit="svc_${i}_text">${escapeHtml(s.text)}</p>
    </article>
  `).join('');

  attachCardTilt('.service', 7);
}

function renderProjects(filter = 'all') {
  const grid = $('#projectsGrid');
  if (!grid) return;
  const projects = Store.get('_projects', DEFAULT_PROJECTS);

  grid.innerHTML = projects.map((p, i) => {
    const visible = filter === 'all' || p.category === filter;
    const thumb = p.image
      ? `<img class="js-thumb-img" src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" loading="lazy" />`
      : `<i class="bx bx-image-alt thumb-ph"></i><span class="thumb-ph">clique para inserir</span>`;

    return `
      <article class="project h-item ${visible ? '' : 'is-hidden'}"
               data-id="${escapeHtml(p.id)}" data-category="${escapeHtml(p.category)}">

        <div class="project__thumb ${p.image ? '' : 'project__thumb--empty'}"
             data-edit-img="prj_${escapeHtml(p.id)}_image">
          <span class="project__tag" data-edit="prj_${escapeHtml(p.id)}_tag">${escapeHtml(p.tag)}</span>
          ${thumb}
        </div>

        <div class="project__body">
          <h3 class="project__title" data-edit="prj_${escapeHtml(p.id)}_title">${escapeHtml(p.title)}</h3>
          <p class="project__desc" data-edit="prj_${escapeHtml(p.id)}_desc">${escapeHtml(p.desc)}</p>
          <div class="project__stack">
            ${p.stack.map(t => `<span>${escapeHtml(t)}</span>`).join('')}
          </div>
          <a href="${escapeHtml(sanitizeUrl(p.link))}" class="project__link"
             ${p.link && sanitizeUrl(p.link) !== '#' ? 'target="_blank" rel="noopener noreferrer"' : ''}>
            Ver Projeto <i class="bx bx-right-arrow-alt"></i>
          </a>
        </div>

        <div class="project__admin">
          <button class="btn btn--sm btn--ghost" data-edit-project="${escapeHtml(p.id)}">
            <i class="bx bx-pencil"></i> Editar
          </button>
          <button class="btn btn--sm btn--ghost" data-del-project="${escapeHtml(p.id)}">
            <i class="bx bx-trash"></i>
          </button>
        </div>
      </article>
    `;
  }).join('');

  // Imagem que falha ao carregar (404, arquivo ainda não commitado etc.)
  // vira o mesmo placeholder "clique para inserir" — antes ficava em branco.
  $$('.js-thumb-img', grid).forEach(img => {
    img.addEventListener('error', () => {
      const container = img.closest('.project__thumb');
      img.remove();
      if (container) marcarThumbVazio(container);
    }, { once: true });
  });

  Store.apply();
  attachCardTilt();
  // Cards recriados perdem contenteditable e alças — remonta se estiver editando
  if (document.body.classList.contains('is-editing')) Editor.enableFields();
  HScroll.refresh('#projetos');
}

function renderFilters() {
  const box = $('#projectFilters');
  if (!box) return;
  box.innerHTML = FILTERS.map((f, i) =>
    `<button class="filter ${i === 0 ? 'is-active' : ''}" data-filter="${f.key}">${f.label}</button>`
  ).join('');

  box.addEventListener('click', e => {
    const btn = e.target.closest('.filter');
    if (!btn) return;
    $$('.filter', box).forEach(b => b.classList.toggle('is-active', b === btn));
    renderProjects(btn.dataset.filter);
  });
}

/** Leve efeito 3D de inclinação nos cards (desktop apenas). */
function attachCardTilt(selector = '.project', lift = 8) {
  if (REDUCED || window.matchMedia('(pointer: coarse)').matches) return;

  $$(selector).forEach(card => {
    card.addEventListener('pointermove', e => {
      // No modo edição o transform pertence ao Layout (posição arrastada);
      // sobrescrevê-lo aqui faria a caixa "pular" de volta ao passar o mouse.
      if (document.body.classList.contains('is-editing')) return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width  - 0.5;
      const py = (e.clientY - r.top)  / r.height - 0.5;
      card.style.transform =
        `translateY(-${lift}px) perspective(900px) rotateX(${-py * 5}deg) rotateY(${px * 5}deg)`;
    });
    card.addEventListener('pointerleave', () => {
      if (document.body.classList.contains('is-editing')) return;
      card.style.transform = '';
    });
  });
}


/* ==========================================================================
   3b. TEMA CLARO / ESCURO  (sol ⇄ lua)
   --------------------------------------------------------------------------
   A preferência fica no localStorage. Se nunca foi escolhida, segue o tema
   do sistema operacional. A cena 3D é avisada para trocar as cores junto.
   ========================================================================== */

const Theme = {
  KEY: 'gag_theme',
  onChange: null,          // preenchido pela cena 3D

  init() {
    const saved  = localStorage.getItem(this.KEY);
    const sysDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    this.set(saved || (sysDark ? 'dark' : 'light'), false);

    $('#themeToggle')?.addEventListener('click', () => {
      this.set(this.current() === 'dark' ? 'light' : 'dark', true);
    });

    // Acompanha o sistema enquanto o usuário não escolher manualmente
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
      if (!localStorage.getItem(this.KEY)) this.set(e.matches ? 'dark' : 'light', true);
    });
  },

  current() { return document.documentElement.dataset.theme || 'dark'; },

  set(theme, persist) {
    const root = document.documentElement;

    // A classe .theme-anim liga as transições só durante a troca,
    // senão toda a página ficaria com transition em background/color.
    if (persist) {
      root.classList.add('theme-anim');
      setTimeout(() => root.classList.remove('theme-anim'), 550);
    }

    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#04060d' : '#eef3fc');

    if (persist) localStorage.setItem(this.KEY, theme);
    this.onChange?.(theme);
  }
};


/* ==========================================================================
   3c. SCROLL LATERAL (GSAP pin + translate no eixo X)
   --------------------------------------------------------------------------
   Aplicado em #servicos e #projetos. No mobile e com reduced-motion o pin
   não é criado — o trilho continua funcionando com swipe nativo, que é a
   interação natural em telas de toque.
   ========================================================================== */

const HScroll = {
  instances: new Map(),

  /** Só ativa o pin em telas largas com ponteiro fino (mouse). */
  canPin() {
    return !REDUCED
        && !!window.gsap && !!window.ScrollTrigger
        && window.innerWidth >= 1024
        && !window.matchMedia('(pointer: coarse)').matches;
  },

  init() {
    $$('[data-hscroll]').forEach(section => this.build(section));

    // Recria tudo ao virar o dispositivo / redimensionar a LARGURA.
    // No celular, a barra de endereço some/aparece ao rolar e dispara
    // 'resize' só de altura — reconstruir os pins nesse momento recalcula
    // (e corrompe) o ScrollTrigger do fade do hero, que fica preso num
    // valor errado até recarregar a página. Ignorando resize de altura
    // pura, isso nunca chega a acontecer.
    let t;
    let lastWidth = window.innerWidth;
    window.addEventListener('resize', () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      clearTimeout(t);
      t = setTimeout(() => $$('[data-hscroll]').forEach(s => this.build(s)), 250);
    });
  },

  build(section) {
    this.destroy(section);

    const track = $('.h-track', section);
    const bar   = $('.h-bar span', section);
    if (!track) return;

    this.animateItems(section);

    if (!this.canPin()) {
      section.classList.remove('is-pinned');
      if (bar) this.syncNativeBar(section, track, bar);
      return;
    }

    section.classList.add('is-pinned');

    // Distância a percorrer = quanto o trilho excede a largura da tela
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 40);

    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => `+=${distance()}`,
        pin: true,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: self => {
          if (bar) bar.style.width = `${12 + self.progress * 88}%`;
        }
      }
    });

    this.instances.set(section.id, tween);
  },

  /** Barra de progresso quando o scroll é nativo (mobile). */
  syncNativeBar(section, track, bar) {
    const vp = $('.h-scroll__viewport', section);
    if (!vp) return;
    const update = () => {
      const max = vp.scrollWidth - vp.clientWidth;
      bar.style.width = `${12 + (max > 0 ? vp.scrollLeft / max : 0) * 88}%`;
    };
    update();
    vp.addEventListener('scroll', update, { passive: true });
  },

  /** Entrada em cascata dos cards quando a seção aparece. */
  animateItems(section) {
    // Cancela o observador anterior — build() roda de novo a cada
    // resize/filtro e sem isso os observadores se acumulariam.
    this.watchers?.get(section.id)?.();

    const items = $$('.h-item', section);
    if (!items.length) return;

    if (REDUCED || !window.gsap) {
      items.forEach(el => { el.style.opacity = 1; el.style.transform = 'none'; });
      return;
    }

    // No celular os cards apenas surgem. Deslizar 46px e ainda escalar de
    // .94 a 1 muda o TAMANHO das letras durante a animação — é o efeito
    // mais desconfortável de todos para quem já está lendo o card.
    const estatico = leituraEstavel();

    gsap.set(items, estatico ? { opacity: 0 } : { opacity: 0, y: 46, scale: .94 });

    const stop = inView(section, () => {
      gsap.to(items, estatico
        ? { opacity: 1, duration: .5, ease: 'power2.out', stagger: .05 }
        : { opacity: 1, y: 0, scale: 1, duration: .8, ease: 'power3.out', stagger: .07, clearProps: 'transform' }
      );
    }, { amount: 0.1 });

    (this.watchers ??= new Map()).set(section.id, stop);
  },

  destroy(section) {
    const tween = this.instances.get(section.id);
    if (tween) {
      tween.scrollTrigger?.kill(true);
      tween.kill();
      this.instances.delete(section.id);
    }
    const track = $('.h-track', section);
    if (track) window.gsap?.set(track, { clearProps: 'transform' });
  },

  /** Chamado quando o conteúdo do trilho muda (ex.: filtro de projetos). */
  refresh(selector) {
    const section = $(selector);
    if (!section) return;
    // Espera o layout assentar antes de remedir o trilho
    requestAnimationFrame(() => this.build(section));
  }
};


/* ==========================================================================
   3d. ESTADO DE ROLAGEM COMPARTILHADO
   --------------------------------------------------------------------------
   Antes havia três listeners de 'scroll' separados (navbar, barra de
   progresso, cena 3D), cada um lendo scrollY e forçando reflow. Agora existe
   um único listener, sincronizado com rAF, que distribui o estado.
   ========================================================================== */

const Scroll = {
  y: 0,          // posição em px
  progress: 0,   // 0 → 1 na página inteira
  heroExit: 0,   // 0 → 1 na transição da 1ª para a 2ª dobra
  max: 0,
  vh: 0,
  _subs: [],

  init() {
    let ticking = false;

    const measure = () => {
      this.vh  = window.innerHeight;
      this.max = document.documentElement.scrollHeight - this.vh;
    };

    const update = () => {
      this.y        = window.scrollY;
      this.progress = this.max > 0 ? Math.min(this.y / this.max, 1) : 0;
      this.heroExit = Math.min(this.y / (this.vh || 1), 1);
      for (const fn of this._subs) fn(this);
      ticking = false;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    measure();
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => { measure(); onScroll(); }, { passive: true });
    // O layout muda quando o preloader sai e quando os trilhos são medidos
    window.addEventListener('load', () => { measure(); onScroll(); });
  },

  on(fn) { this._subs.push(fn); fn(this); }
};


/* ==========================================================================
   4. NAVEGAÇÃO
   ========================================================================== */

const Nav = {
  init() {
    const navbar = $('#navbar');
    const burger = $('#burger');
    const links  = $('#navLinks');

    // Menu mobile
    burger.addEventListener('click', () => {
      const open = links.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('is-locked', open);
    });

    // Fecha ao clicar em um link
    $$('.navbar__link, .navbar__cta-mobile a', links).forEach(a => {
      a.addEventListener('click', () => {
        links.classList.remove('is-open');
        burger.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('is-locked');
      });
    });

    // Link ativo conforme a seção visível
    const sections = $$('section[id], footer[id]');
    const navLinks = $$('.navbar__link');
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === `#${id}`));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => spy.observe(s));

    // Tudo que depende da rolagem passa por um único subscriber
    const bar   = $('#scrollProgress');
    const root  = document.documentElement;
    let stuck   = null;   // cache: evita mexer no classList a cada frame

    Scroll.on(s => {
      const isStuck = s.y > 40;
      if (isStuck !== stuck) {
        navbar.classList.toggle('is-stuck', isStuck);
        stuck = isStuck;
      }
      bar.style.width = `${s.progress * 100}%`;
      // Véu da cena 3D: some no topo, entra suave ao rolar para o conteúdo.
      // Com a cena já mais transparente, o véu precisa de menos força.
      root.style.setProperty('--veil-strength', (s.heroExit * 0.6).toFixed(3));
    });
  }
};


/* ==========================================================================
   5. CENA 3D GLOBAL (Three.js)
   --------------------------------------------------------------------------
   Fica fixa atrás do site inteiro, então a animação atravessa todas as
   seções sem corte na dobra.

   • A esfera reage à rolagem: recua, encolhe e desloca para a direita
     conforme você desce. Como tudo é função pura do scroll (nada é
     acumulado), ao voltar ao topo ela retorna exatamente ao estado inicial.
   • Os detritos são geometrias irregulares + sprites desenhados em canvas,
     no lugar dos pontos quadrados padrão do PointsMaterial.
   • O loop pausa fora da tela e com a aba em segundo plano.
   ========================================================================== */

/* Poeira: grão redondo com queda suave até zero.
   Sem polígono e sem alphaTest — as bordas duras eram justamente o que
   deixava as partículas com cara de caco de vidro em tamanho pequeno. */
function makeDustTexture(THREE) {
  const S = 64;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const ctx = c.getContext('2d');

  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0,    'rgba(255,255,255,1)');
  g.addColorStop(.16,  'rgba(226,242,255,.82)');
  g.addColorStop(.42,  'rgba(150,200,255,.24)');
  g.addColorStop(.72,  'rgba(96,165,250,.06)');
  g.addColorStop(1,    'rgba(60,130,246,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/* Rocha irregular no estilo dos asteroides reais (Eros, Itokawa).
   Quatro camadas somadas, cada uma resolvendo um aspecto da silhueta:

     1. ALONGAMENTO  — escala diferente em cada eixo. Asteroide é batata
                       ou amendoim, quase nunca bola.
     2. LOBOS        — ruído de frequência baixa e amplitude alta, criando
                       as protuberâncias que quebram o contorno.
     3. CRATERAS     — depressões esféricas suaves em pontos aleatórios.
     4. GRÃO         — ruído fino que dá textura às facetas.

   Cada chamada devolve uma geometria única (sementes aleatórias). */
function makeRockGeometry(THREE, detail = 1) {
  const geo = new THREE.IcosahedronGeometry(1, detail);
  const pos = geo.attributes.position;

  // 1. Eixos de alongamento — é o que mais muda a silhueta
  const ax = 0.58 + Math.random() * 0.84;
  const ay = 0.58 + Math.random() * 0.84;
  const az = 0.58 + Math.random() * 0.84;

  /* 3. Crateras: direção, raio angular e profundidade.
     Em detail 0 a esfera tem só 12 vértices — uma cratera funda ali não
     "escava", ela puxa um vértice inteiro para o centro e produz um
     espinho. Por isso, quanto menor a malha, menos e mais rasas. */
  const grosseira  = detail === 0;
  const nCrateras  = grosseira ? 1 + Math.floor(Math.random() * 2)
                               : 2 + Math.floor(Math.random() * 4);
  const crateras = [];
  for (let i = 0; i < nCrateras; i++) {
    crateras.push({
      dir:  new THREE.Vector3().randomDirection(),
      raio: 0.40 + Math.random() * 0.55,                                  // radianos
      prof: grosseira ? 0.05 + Math.random() * 0.07
                      : 0.10 + Math.random() * 0.20
    });
  }

  // Sementes das oitavas de ruído
  const s1 = Math.random() * 100, s2 = Math.random() * 100, s3 = Math.random() * 100;
  const f1 = 1.6 + Math.random() * 1.4;    // frequência dos lobos, variável
  const f2 = 4.0 + Math.random() * 2.5;

  const dir = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    dir.fromBufferAttribute(pos, i).normalize();

    // 2. Lobos + 4. grão
    let r = 1
      + Math.sin(dir.x * f1 + s1) * Math.cos(dir.y * f1 * 1.3 + s1) * 0.26
      + Math.sin(dir.y * f2 + s2) * Math.cos(dir.z * f2 * 0.9 + s2) * 0.12
      + Math.sin(dir.z * 11.3 + s3) * Math.cos(dir.x * 12.1 + s3) * 0.035;

    // 3. Escava as crateras
    for (const c of crateras) {
      const ang = Math.acos(Math.min(1, Math.max(-1, dir.dot(c.dir))));
      if (ang < c.raio) {
        const f = Math.cos((ang / c.raio) * Math.PI * 0.5);  // 1 no centro → 0 na borda
        r -= c.prof * f * f;
      }
    }

    // Piso de segurança: nenhum vértice pode desabar em direção ao centro,
    // senão a face vira um espinho invertido em vez de uma depressão.
    if (r < 0.55) r = 0.55;

    // 1. Aplica o alongamento por último
    pos.setXYZ(i, dir.x * r * ax, dir.y * r * ay, dir.z * r * az);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();   // normais corretas = sombreamento correto
  return geo;
}

async function initScene() {
  const canvas = $('#scene');
  if (!canvas || REDUCED) return;

  // WebGL indisponível (navegador antigo, GPU bloqueada): sai em silêncio,
  // o site continua perfeitamente utilizável sem a cena.
  try {
    const probe = document.createElement('canvas');
    if (!probe.getContext('webgl2') && !probe.getContext('webgl')) return;
  } catch { return; }

  let THREE;
  try {
    THREE = await import('three');
  } catch {
    return; // CDN fora do ar — sem cena, sem erro na tela
  }

  const isMobile = window.innerWidth < 768;
  const isSmall  = window.innerWidth < 1024;

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 6;

  const renderer = new THREE.WebGLRenderer({
    canvas, alpha: true,
    antialias: !isMobile,                                   // AA custa caro no celular
    powerPreference: isMobile ? 'low-power' : 'high-performance'
  });
  // DPR menor no mobile: telas 3x renderizariam 9x mais pixels sem ganho visível
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  // Grupo que carrega tudo — é ele que a rolagem move
  const world = new THREE.Group();
  scene.add(world);

  /* ------------------------------------------------------------------
     ILUMINAÇÃO
     Era isso que faltava. Sem luz, MeshBasicMaterial pinta cada face de
     uma cor chapada e a rocha vira um amontoado de triângulos. Com luz
     direcional + preenchimento, cada face ganha sombreamento próprio e
     o volume aparece.
     ------------------------------------------------------------------ */

  // Preenchimento azulado: impede que o lado escuro fique preto puro
  scene.add(new THREE.AmbientLight(0x1e3a8a, 1.1));

  // Luz principal, vinda de cima e da esquerda
  const keyLight = new THREE.DirectionalLight(0xdbeafe, 2.4);
  keyLight.position.set(-4, 5, 3);
  scene.add(keyLight);

  // Contraluz fria: desenha a borda das rochas contra o fundo
  const rimLight = new THREE.DirectionalLight(0x22d3ee, 1.3);
  rimLight.position.set(3, -2, -4);
  scene.add(rimLight);

  // A esfera central "emite" luz sobre os detritos ao redor —
  // é o detalhe que amarra os fragmentos à cena em vez de flutuarem soltos.
  const coreLight = new THREE.PointLight(0x3b82f6, 14, 14, 2);
  world.add(coreLight);

  /* Blending aditivo = as linhas somam luz em vez de só sobrepor.
     É o que faz o globo "acender" de verdade em vez de parecer apagado. */
  const ADD = THREE.AdditiveBlending;

  /* --- Núcleo: icosaedro wireframe azul cobalto --- */
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.9, 1),
    new THREE.MeshBasicMaterial({ color: 0x3b82f6, wireframe: true, transparent: true, opacity: .95, blending: ADD })
  );
  world.add(core);

  /* --- Núcleo interno, dá volume e um brilho central --- */
  const inner = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.25, 2),
    new THREE.MeshBasicMaterial({ color: 0x0047ff, wireframe: true, transparent: true, opacity: .5, blending: ADD })
  );
  world.add(inner);

  /* --- Casca externa em neon, girando ao contrário --- */
  const shell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.65, 0),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, wireframe: true, transparent: true, opacity: .6, blending: ADD })
  );
  world.add(shell);

  /* --- Halo: esfera grande e translúcida por trás de tudo --- */
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(3.1, isMobile ? 20 : 32, isMobile ? 20 : 32),
    new THREE.MeshBasicMaterial({ color: 0x1d4ed8, transparent: true, opacity: .07, side: THREE.BackSide, blending: ADD })
  );
  world.add(halo);

  /* ------------------------------------------------------------------
     DETRITOS — duas técnicas combinadas:
     1) Fragmentos reais (InstancedMesh): silhueta irregular de rocha,
        cada um com rotação e tamanho próprios. É o que dá o aspecto
        de meteoro em vez de "pontinho".
     2) Poeira (Points com sprite de canvas): milhares de partículas
        baratas ao fundo, já sem o quadrado do PointsMaterial padrão.
     ------------------------------------------------------------------ */

  /* 1) Fragmentos rochosos.
     Três grupos de tamanho: poucos grandes (leem como asteroide, com
     detalhe alto) e muitos pequenos (leem como cascalho, detalhe baixo).
     Distribuir assim evita o efeito "tudo do mesmo tamanho" e economiza
     triângulos onde eles não seriam percebidos. */
  const rockMaterial = new THREE.MeshPhongMaterial({
    color: 0x6c8fc7,
    specular: 0x9fd8ff,
    shininess: 14,          // rocha: brilho baixo e largo
    flatShading: true,      // facetas visíveis = superfície mineral
    transparent: true,
    opacity: .95
    // Sem blending aditivo: era ele que estourava as faces e apagava a forma
  });

  /* Um InstancedMesh só consegue desenhar UMA geometria. Por isso cada
     faixa de tamanho é dividida em variantes: v geometrias distintas,
     cada uma com sua fatia de instâncias. Somando a escala não-uniforme
     por instância (abaixo), nenhuma rocha repete a silhueta da outra.
     Custo: uma chamada de desenho por variante — 13 no total, irrelevante. */
  const TIERS = isMobile
    ? [{ n: 3,  d: 1, v: 3, s: [.16, .32] },
       { n: 12, d: 1, v: 3, s: [.07, .14] },
       { n: 22, d: 0, v: 3, s: [.03, .06] }]
    : isSmall
    ? [{ n: 6,  d: 2, v: 3, s: [.18, .36] },
       { n: 22, d: 1, v: 4, s: [.07, .15] },
       { n: 46, d: 0, v: 3, s: [.03, .07] }]
    : [{ n: 9,  d: 2, v: 4, s: [.20, .40] },
       { n: 36, d: 1, v: 5, s: [.08, .17] },
       { n: 80, d: 0, v: 4, s: [.03, .07] }];

  const _m = new THREE.Matrix4();
  const _q = new THREE.Quaternion();
  const _p = new THREE.Vector3();

  /* Órbita elíptica com plano próprio: cada rocha percorre uma trajetória
     inclinada diferente. Uma casca esférica única daria aspecto de anel. */
  const novaOrbita = tier => {
    const a    = 3.2 + Math.random() * 4.6;
    const base = tier.s[0] + Math.random() * (tier.s[1] - tier.s[0]);
    return {
      a,
      b: a * (0.55 + Math.random() * 0.45),                 // achatamento da elipse
      theta: Math.random() * Math.PI * 2,
      speed: (0.08 + Math.random() * 0.26) / Math.sqrt(a),  // longe = mais lento
      plane: new THREE.Quaternion().setFromEuler(new THREE.Euler(
        Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI
      )),
      bob: Math.random() * Math.PI * 2,                     // oscilação vertical sutil
      // Escala NÃO-uniforme: estica a mesma geometria de forma diferente
      // em cada instância. É o multiplicador barato de variedade.
      scale: new THREE.Vector3(
        base * (0.72 + Math.random() * 0.56),
        base * (0.72 + Math.random() * 0.56),
        base * (0.72 + Math.random() * 0.56)
      ),
      spin: new THREE.Vector3(
        (Math.random() - .5) * .85,
        (Math.random() - .5) * .85,
        (Math.random() - .5) * .85
      ),
      rot: new THREE.Euler(Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28)
    };
  };

  const rockGroups = [];
  const rockGeometries = [];   // guardadas para dispose()

  for (const tier of TIERS) {
    const porVariante = Math.ceil(tier.n / tier.v);
    let restantes = tier.n;

    for (let i = 0; i < tier.v && restantes > 0; i++) {
      const count = Math.min(porVariante, restantes);
      restantes -= count;

      const geo = makeRockGeometry(THREE, tier.d);
      rockGeometries.push(geo);

      const mesh = new THREE.InstancedMesh(geo, rockMaterial, count);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      // As instâncias se espalham por ±8 unidades, mas a esfera delimitadora
      // é calculada só a partir da geometria (raio ~1). Sem desligar o culling,
      // o Three descartaria o grupo inteiro e as rochas sumiriam da tela.
      mesh.frustumCulled = false;
      world.add(mesh);

      rockGroups.push({
        mesh, count,
        data: Array.from({ length: count }, () => novaOrbita(tier))
      });
    }
  }

  /* 2) Poeira */
  const makeField = (count, min, max) => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r     = min + Math.random() * (max - min);
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(2 * Math.random() - 1);
      pos[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  };

  const dustTex = makeDustTexture(THREE);

  const dustMat = (color, size, opacity) => new THREE.PointsMaterial({
    color, size, opacity,
    map: dustTex,
    transparent: true, sizeAttenuation: true,
    blending: ADD, depthWrite: false
    // Sem alphaTest: ele cortava o degradê no meio e devolvia a borda dura
  });

  const near = new THREE.Points(
    makeField(isMobile ? 320 : 700, 3.2, 6.8),
    dustMat(0xbfdbfe, .10, .8)
  );
  world.add(near);

  const far = new THREE.Points(
    makeField(isMobile ? 600 : 1600, 7, 15),
    dustMat(0x60a5fa, .07, .5)
  );
  world.add(far);

  /* --- Troca de paleta ao alternar o tema --- */
  // As rochas ficam de fora: já usam blending normal e luz de verdade.
  const glowParts = [core, inner, shell, halo, near, far];
  Theme.onChange = theme => {
    const light = theme === 'light';
    core.material.color.set(light  ? 0x1d4ed8 : 0x3b82f6);
    inner.material.color.set(light ? 0x1e40af : 0x0047ff);
    shell.material.color.set(light ? 0x0e7490 : 0x22d3ee);
    halo.material.color.set(light  ? 0x93c5fd : 0x1d4ed8);
    near.material.color.set(light  ? 0x1d4ed8 : 0xbfdbfe);
    far.material.color.set(light   ? 0x2563eb : 0x60a5fa);

    // Rocha escurece no tema claro para não sumir no fundo branco
    rockMaterial.color.set(light ? 0x3f5f96 : 0x6c8fc7);
    rockMaterial.needsUpdate = true;

    // No claro o blending aditivo desaparece no branco — troca para normal
    glowParts.forEach(m => {
      m.material.blending = light ? THREE.NormalBlending : ADD;
      m.material.needsUpdate = true;
    });
  };
  Theme.onChange(Theme.current());

  /* --- Interação com o mouse (só onde há mouse) --- */
  const mouse  = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  if (!window.matchMedia('(pointer: coarse)').matches) {
    window.addEventListener('pointermove', e => {
      target.x = (e.clientX / window.innerWidth  - 0.5) * 2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  /* ------------------------------------------------------------------
     ALVOS DIRIGIDOS PELA ROLAGEM
     Tudo aqui é função pura de Scroll.heroExit / Scroll.progress: nada é
     somado quadro a quadro. Por isso, ao voltar ao topo, os valores
     retornam sozinhos ao estado inicial — sem "deriva" acumulada.
     ------------------------------------------------------------------ */
  const sc = {
    x: 0, y: 0, z: 0, scale: 1, spin: 0,  // valores suavizados (lerp)
    tx: 0, ty: 0, tz: 0, tScale: 1, tSpin: 0
  };

  Scroll.on(s => {
    const e = s.heroExit;                 // 0 no topo → 1 na 2ª dobra
    const p = s.progress;                 // 0 → 1 na página toda

    // No mobile a esfera sai menos do centro (tela estreita)
    const side = isMobile ? 1.2 : 3.4;

    sc.tx     =  e * side;                // desliza para a direita
    sc.ty     =  e * (isMobile ? 0.7 : 1.5) + p * 1.1;   // sobe um pouco
    sc.tz     = -e * (isMobile ? 1.8 : 3.0);             // recua no eixo Z
    sc.tScale = 1 - e * (isMobile ? 0.42 : 0.35);        // encolhe
    sc.tSpin  = p * Math.PI * 3.0;        // giro extra proporcional à página
  });

  /* --- Loop --- */
  const clock = new THREE.Clock();
  let running = true;
  let rafId;

  const lerp = (a, b, n) => a + (b - a) * n;
  let prevT = 0;

  function tick() {
    rafId = requestAnimationFrame(tick);
    if (!running) return;

    // Atenção: getElapsedTime() já consome o delta interno do Clock, então
    // chamar getDelta() em seguida retornaria ~0. O dt é calculado à mão.
    const t  = clock.getElapsedTime();
    const dt = Math.min(t - prevT, 0.05);
    prevT = t;

    /* Rotação contínua dos corpos */
    core.rotation.x  = t * 0.21;
    core.rotation.y  = t * 0.29;
    inner.rotation.x = -t * 0.33;
    inner.rotation.z =  t * 0.25;
    shell.rotation.x = -t * 0.15;
    shell.rotation.y = -t * 0.20;
    shell.scale.setScalar(1 + Math.sin(t * 0.9) * 0.08); // respiração

    /* Pulso de luminosidade */
    const beat = 0.75 + Math.sin(t * 1.1) * 0.25;
    core.material.opacity  = 0.95 * beat;
    shell.material.opacity = 0.60 * (1.1 - (beat - 0.75));

    /* Fragmentos: órbita elíptica no plano próprio + tumbling individual */
    for (const grp of rockGroups) {
      for (let i = 0; i < grp.count; i++) {
        const c = grp.data[i];

        c.theta += c.speed * dt;
        c.rot.x += c.spin.x * dt;
        c.rot.y += c.spin.y * dt;
        c.rot.z += c.spin.z * dt;

        // Elipse no plano XZ local, depois inclinada para o plano orbital
        _p.set(
          Math.cos(c.theta) * c.a,
          Math.sin(t * 0.34 + c.bob) * 0.24,   // respiração vertical sutil
          Math.sin(c.theta) * c.b
        ).applyQuaternion(c.plane);

        _q.setFromEuler(c.rot);
        grp.mesh.setMatrixAt(i, _m.compose(_p, _q, c.scale));
      }
      grp.mesh.instanceMatrix.needsUpdate = true;
    }

    // A luz central pulsa junto com o brilho do núcleo: os detritos que
    // passam perto acendem e apagam conforme a órbita.
    coreLight.intensity = 10 + Math.sin(t * 1.1) * 5;

    /* Poeira */
    near.rotation.y = t * 0.07;
    near.rotation.x = Math.sin(t * 0.24) * 0.18;
    far.rotation.y  = -t * 0.03;

    /* Aplica a rolagem, suavizada — é isso que dá a sensação de inércia */
    sc.x     = lerp(sc.x,     sc.tx,     0.07);
    sc.y     = lerp(sc.y,     sc.ty,     0.07);
    sc.z     = lerp(sc.z,     sc.tz,     0.07);
    sc.scale = lerp(sc.scale, sc.tScale, 0.07);
    sc.spin  = lerp(sc.spin,  sc.tSpin,  0.07);

    world.position.set(sc.x, sc.y, sc.z);
    world.scale.setScalar(sc.scale);
    world.rotation.y = sc.spin;
    world.rotation.z = sc.spin * 0.12;

    /* Câmera acompanha o mouse com lerp */
    mouse.x = lerp(mouse.x, target.x, 0.07);
    mouse.y = lerp(mouse.y, target.y, 0.07);
    camera.position.x = mouse.x * 1.3;
    camera.position.y = -mouse.y * 0.85;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }

  /* Pausa com a aba em segundo plano — não gasta bateria à toa.
     (A cena agora cobre a página inteira, então não há mais o teste
     de "hero visível": ela está sempre em tela.) */
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) prevT = clock.getElapsedTime();   // evita um dt gigante ao voltar
  });

  /* Resize com debounce */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1.5 : 2));
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    }, 200);
  }, { passive: true });

  tick();
  canvas.classList.add('is-ready');   // dispara o fade-in da cena

  return () => {
    cancelAnimationFrame(rafId);
    rockGeometries.forEach(g => g.dispose());
    rockMaterial.dispose();
    dustTex.dispose();
    renderer.dispose();
  };
}


/* ==========================================================================
   6. ANIMAÇÕES — GSAP (entrada + scroll reveal) e anime.js (skills)
   ========================================================================== */

const Anim = {
  init() {
    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      // Por padrão o ScrollTrigger recalcula TODOS os triggers a cada
      // 'resize'. No celular, a barra de endereço soma/some ao rolar e
      // dispara 'resize' o tempo todo — refazer o cálculo no meio da
      // rolagem confunde o trigger do fade do hero (fica preso num
      // valor errado até recarregar a página). Sem 'resize' na lista,
      // só recalcula em mudanças reais de contexto.
      ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load' });
    }
    this.heroIntro();
    this.scrollReveal();
    this.counters();
    this.skillsStagger();
    this.codeTyping();
    this.magnetic();
  },

  /* --- Entrada impactante do hero --- */
  heroIntro() {
    if (REDUCED || !window.gsap) return;

    const estatico = leituraEstavel();
    // No celular o título e o subtítulo só surgem (fade); no desktop
    // continuam subindo. `y: 0` mantém a mesma estrutura de timeline sem
    // deslocar nada.
    const sobe = px => (estatico ? 0 : px);

    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

    tl.from('#heroGreet', { y: sobe(20), opacity: 0, duration: .8 })
      // As linhas do título sobem "de dentro" do overflow hidden
      .from('.hero__title .line__inner', {
        yPercent: sobe(115), opacity: 0, duration: 1.1, stagger: .12
      }, '-=.45')
      .from('.hero__subtitle', { y: sobe(26), opacity: 0, duration: .9 }, '-=.7')
      // clearProps: os botões têm transition:transform (hover + efeito
      // magnético) — sem limpar o transform inline que o GSAP deixa para
      // trás, essa transition "briga" com o tween da entrada e o botão
      // fica preso a meio caminho, deslocado do lugar certo.
      .from('.hero__actions .btn', { y: sobe(22), opacity: 0, duration: .7, stagger: .1, clearProps: 'transform' }, '-=.6')
      .from('.hero__stats', { y: sobe(30), opacity: 0, duration: .8 }, '-=.5')
      .from('.hero__scroll', { opacity: 0, duration: .6 }, '-=.3')
      // A navbar não é texto de leitura corrida — pode continuar descendo.
      .from('.navbar', { y: -80, opacity: 0, duration: .9 }, 0);

    // Parallax sutil: só desloca, não desmaia mais o texto. Antes também
    // ia a opacity:0 preso ao scroll — qualquer dessincronia entre o
    // ScrollTrigger e a posição real da rolagem (comum ao voltar pro topo
    // depois de descer) deixava o texto preso semitransparente, difícil
    // de ler, até recarregar a página.
    // No celular esse parallax é o pior ofensor: preso à rolagem (scrub),
    // ele arrasta o título e o subtítulo 40px PARA SEMPRE enquanto o dedo
    // desliza — o texto literalmente não para de se mexer durante a
    // leitura da primeira tela. Fica só no desktop, onde o mouse rola em
    // saltos e a tela é alta o bastante para o efeito passar despercebido.
    if (window.ScrollTrigger && !estatico) {
      gsap.to('.hero__content', {
        y: -40, ease: 'none',
        scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
      });
    }
  },

  /* --- Fade-in + slide-up ao rolar --- */
  scrollReveal(scope = document) {
    const items = $$('.reveal:not(.is-revealed)', scope);
    if (!items.length) return;

    if (REDUCED || !window.gsap) {
      items.forEach(el => { el.style.opacity = 1; el.classList.add('is-revealed'); });
      return;
    }

    // No celular o texto não desliza: aparece no lugar definitivo (ver
    // leituraEstavel, no topo do arquivo).
    const estatico = leituraEstavel();

    items.forEach(el => {
      el.classList.add('is-revealed');
      const dir   = el.dataset.reveal || 'up';
      const delay = parseFloat(el.dataset.delay || 0);

      // Estado inicial conforme a direção pedida em data-reveal
      const from = { opacity: 0 };
      if (!estatico) {
        if (dir === 'up')    from.y = 56;
        if (dir === 'left')  from.x = -56;
        if (dir === 'right') from.x = 56;
      }

      // Sem x/y no destino quando estático: assim o GSAP nem chega a
      // escrever um transform no elemento.
      const to = estatico ? { opacity: 1 } : { opacity: 1, x: 0, y: 0, clearProps: 'transform' };

      gsap.fromTo(el, from, {
        ...to,
        duration: estatico ? .5 : .95, ease: 'power3.out', delay,
        // once:true é o que garante "só uma vez": toggleActions sozinho não
        // impede o GSAP de tocar de novo ao re-entrar na área do trigger —
        // rolar um pouco pra cima e descer de novo bastava pra disparar a
        // animação outra vez, dando a impressão de texto se mexendo sozinho.
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
  },

  /* --- Contadores numéricos do hero --- */
  counters() {
    $$('[data-count]').forEach(el => {
      const end    = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';

      if (REDUCED || !window.gsap) { el.textContent = end + suffix; return; }

      const obj = { v: 0 };
      gsap.to(obj, {
        v: end, duration: 1.8, ease: 'power2.out',
        onUpdate: () => { el.textContent = Math.round(obj.v) + suffix; },
        scrollTrigger: { trigger: el, start: 'top 92%', once: true }
      });
    });
  },

  /* --- Skills entrando em cascata (anime.js) --- */
  skillsStagger() {
    const grid = $('#skillsGrid');
    if (!grid || REDUCED || !window.anime) return;

    // Mesma regra dos demais: no celular, só opacidade (ver leituraEstavel).
    const estatico = leituraEstavel();

    anime.set('.skill', estatico ? { opacity: 0 } : { opacity: 0, translateY: 34, scale: .92 });

    inView(grid, () => {
      anime(estatico ? {
        targets: '.skill',
        opacity: [0, 1],
        duration: 500,
        delay: anime.stagger(40, { grid: [4, 3], from: 'first' }),
        easing: 'linear'
      } : {
        targets: '.skill',
        opacity: [0, 1],
        translateY: [34, 0],
        scale: [.92, 1],
        duration: 900,
        delay: anime.stagger(55, { grid: [4, 3], from: 'first' }),
        easing: 'cubicBezier(.22,1,.36,1)'
      });
    }, { amount: 0.15 });
  },

  /* --- Painel de código do "Sobre mim": linhas aparecem em cascata,
     como se estivessem sendo digitadas, quando o painel entra na tela. */
  codeTyping() {
    const panel = $('.about__code');
    const lines = $$('.about__code-line', panel || undefined);
    if (!panel || !lines.length) return;

    if (REDUCED) { lines.forEach(l => { l.style.opacity = 1; l.style.transform = 'none'; }); return; }

    inView(panel, () => {
      lines.forEach((line, i) => {
        setTimeout(() => { line.style.opacity = 1; line.style.transform = 'none'; }, i * 90);
      });
    }, { amount: 0.4 });
  },

  /* --- Micro-interação magnética nos botões ---
     Aplicado direto via style.transform (suavizado pela transition que
     o .btn/.contact-card já têm) — nada de Motion aqui. O Motion escreve
     o transform por trás de custom properties (--motion-x etc.), o que
     por si só já é um segundo sistema mexendo no "transform"; somado ao
     ":hover" do CSS (.btn--primary/.btn--ghost também animam transform
     no hover) dava um tremor visível nos botões do hero. Com um só
     sistema (JS) escrevendo o transform — e o CSS de hover neutralizado
     para quem tem [data-magnetic], logo abaixo — o conflito acaba. */
  magnetic() {
    if (REDUCED || window.matchMedia('(pointer: coarse)').matches) return;

    $$('[data-magnetic]').forEach(el => {
      const tilt = el.hasAttribute('data-tilt');

      el.addEventListener('pointermove', e => {
        const r  = el.getBoundingClientRect();
        const mx = (e.clientX - r.left - r.width  / 2) * (tilt ? 0.18 : 0.25);
        const my = (e.clientY - r.top  - r.height / 2) * (tilt ? 0.22 : 0.3) - 3;

        if (tilt) {
          const px = (e.clientX - r.left) / r.width  - 0.5;
          const py = (e.clientY - r.top)  / r.height - 0.5;
          el.style.transform =
            `translate(${mx}px, ${my}px) perspective(700px) rotateX(${-py * 12}deg) rotateY(${px * 12}deg)`;
        } else {
          el.style.transform = `translate(${mx}px, ${my}px)`;
        }
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }
};

/** Remede os gatilhos depois que o conteúdo muda de tamanho. */
function refreshTriggers() {
  if (window.ScrollTrigger) ScrollTrigger.refresh();
}


/* ==========================================================================
   7. AUTENTICAÇÃO + MODO EDIÇÃO
   ========================================================================== */

const Editor = {
  init() {
    const modal   = $('#loginModal');
    const trigger = $('#loginTrigger');
    const form    = $('#loginForm');
    const errorEl = $('#loginError');

    const open  = () => { modal.hidden = false; document.body.classList.add('is-locked'); $('#loginEmail').focus(); };
    const close = () => { modal.hidden = true;  document.body.classList.remove('is-locked'); errorEl.hidden = true; form.reset(); };

    trigger.addEventListener('click', () => {
      if (this.isLogged()) { this.logout(); return; }
      open();
    });

    $$('[data-close-modal]', modal).forEach(el => el.addEventListener('click', close));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) close(); });

    let falhas = 0, bloqueadoAte = 0;

    const recusar = msg => {
      errorEl.textContent = msg;
      errorEl.hidden = false;
      form.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' },
         { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }],
        { duration: 260 }
      );
    };

    form.addEventListener('submit', async e => {
      e.preventDefault();

      // Anti-força-bruta: 5 erros travam por 30s
      const agora = Date.now();
      if (agora < bloqueadoAte) {
        recusar(`Muitas tentativas — aguarde ${Math.ceil((bloqueadoAte - agora) / 1000)}s.`);
        return;
      }

      const btn = form.querySelector('button[type="submit"]');
      const user = $('#loginEmail').value.trim().toLowerCase();
      const pass = $('#loginPass').value;

      if (!Remote.enabled) {
        recusar('Edição indisponível: Supabase não está configurado neste ambiente.');
        return;
      }

      let ok = false;

      if (user === CONFIG.auth.email.toLowerCase()) {
        // Validação REAL no servidor (Supabase Auth) — única via de login.
        btn.disabled = true;
        btn.textContent = 'Entrando…';
        const r = await Remote.signIn(CONFIG.auth.email, pass);
        btn.disabled = false;
        btn.textContent = 'Entrar';

        if (r.reason === 'network') {
          recusar('Sem conexão com o servidor. Tente novamente.');
          return;
        }
        ok = r.ok;
      }

      if (ok) {
        falhas = 0;
        sessionStorage.setItem(CONFIG.authKey, '1');
        close();
        this.enable();
        toast('Modo edição ativado — suas alterações valem para todos os visitantes.');
      } else {
        falhas++;
        if (falhas >= 5) {
          bloqueadoAte = Date.now() + 30_000;
          falhas = 0;
          recusar('Muitas tentativas — bloqueado por 30 segundos.');
        } else {
          recusar('Login ou senha incorretos.');
        }
      }
    });

    // Barra de edição
    $('#logoutBtn').addEventListener('click', () => this.logout());
    $('#exportBtn').addEventListener('click', () => {
      Store.export();
      toast('content.json baixado — suba no repositório para publicar as alterações.');
    });
    $('#resetBtn').addEventListener('click', async () => {
      const aviso = Remote.enabled
        ? 'Restaurar o conteúdo original? Isso apaga as alterações PARA TODOS os visitantes.'
        : 'Restaurar todo o conteúdo original? As alterações locais serão perdidas.';
      if (!confirm(aviso)) return;
      await Store.reset();
      location.reload();
    });
    $('#layoutResetBtn').addEventListener('click', () => {
      if (!Layout.ativo) {
        toast('Os ajustes de layout só valem em telas a partir de 900px.');
        return;
      }
      if (!confirm('Devolver TODAS as caixas ao lugar e tamanho originais?')) return;
      Layout.restaurarTudo();
      Layout.montarAlcas();
      toast('Layout restaurado.');
    });

    $('#addProjectBtn').addEventListener('click', () => this.addProject());
    ImgPicker.init();

    // Delegação para editar/excluir projetos
    $('#projectsGrid').addEventListener('click', e => {
      const edit = e.target.closest('[data-edit-project]');
      const del  = e.target.closest('[data-del-project]');
      if (edit) this.editProject(edit.dataset.editProject);
      if (del)  this.deleteProject(del.dataset.delProject);
    });

    /* Restaura a sessão (dura até fechar a aba).
       Com Supabase, `persistSession: false` faz a sessão do servidor morrer
       no reload. Se o flag local sobreviveu mas o token não, o admin
       conseguiria editar sem nada ser publicado — então forçamos novo login. */
    if (this.isLogged()) {
      if (Remote.enabled && !Remote.session) {
        sessionStorage.removeItem(CONFIG.authKey);
      } else {
        this.enable();
      }
    }
  },

  isLogged() { return sessionStorage.getItem(CONFIG.authKey) === '1'; },

  enable() {
    document.body.classList.add('is-editing');
    $('#editbar').hidden = false;
    $('#loginTrigger').innerHTML = '<i class="bx bx-log-out"></i>';
    $('#loginTrigger').title = 'Sair do modo edição';
    this.enableFields();
  },

  logout() {
    sessionStorage.removeItem(CONFIG.authKey);
    Remote.signOut();
    document.body.classList.remove('is-editing');
    $('#editbar').hidden = true;
    $('#loginTrigger').innerHTML = '<i class="bx bx-lock-alt"></i>';
    $('#loginTrigger').title = 'Área restrita';
    this.disableFields();
    toast('Você saiu do modo edição.');
  },

  /** Torna textos editáveis e imagens clicáveis para troca. */
  enableFields() {
    $$('[data-edit]').forEach(el => {
      el.setAttribute('contenteditable', 'true');
      el.setAttribute('spellcheck', 'false');
      if (el.dataset.bound) return;
      el.dataset.bound = '1';

      el.addEventListener('blur', () => {
        const limpo = sanitizeHTML(el.innerHTML.trim());
        el.innerHTML = limpo;                 // reflete já sanitizado
        Store.set(el.dataset.edit, limpo);
      });

      // Enter salva e sai; Shift+Enter quebra linha
      el.addEventListener('keydown', ev => {
        if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); el.blur(); }
        if (ev.key === 'Escape') el.blur();
      });

      // Colagem sempre como texto puro — evita trazer estilo do Word
      el.addEventListener('paste', ev => {
        ev.preventDefault();
        const txt = (ev.clipboardData || window.clipboardData).getData('text/plain');
        document.execCommand('insertText', false, txt);
      });

      // Se a caixa é um link, o clique não pode navegar durante a edição
      const link = el.closest('a');
      if (link && !link.dataset.editGuard) {
        link.dataset.editGuard = '1';
        link.addEventListener('click', ev => {
          if (document.body.classList.contains('is-editing')) ev.preventDefault();
        });
      }
    });

    $$('[data-edit-img]').forEach(el => {
      if (el.dataset.bound) return;
      el.dataset.bound = '1';
      el.addEventListener('click', ev => {
        if (!document.body.classList.contains('is-editing')) return;
        ev.preventDefault();
        ev.stopPropagation();
        ImgPicker.abrir(el);
      });
    });

    Layout.montarAlcas();
  },

  disableFields() {
    $$('[data-edit]').forEach(el => el.removeAttribute('contenteditable'));
    Layout.removerAlcas();
  },

  /* --- CRUD simples de projetos --- */
  currentProjects() { return structuredClone(Store.get('_projects', DEFAULT_PROJECTS)); },

  saveProjects(list) {
    Store.set('_projects', list);
    renderProjects($('.filter.is-active')?.dataset.filter || 'all');
    refreshTriggers();
  },

  addProject() {
    const list = this.currentProjects();
    list.push({
      id: `p${Date.now()}`,
      title: 'Novo Projeto',
      tag: 'Site',
      category: 'sites',
      desc: 'Descreva aqui o desafio, a solução construída e o resultado obtido.',
      stack: ['JavaScript'],
      image: '',
      link: '#'
    });
    this.saveProjects(list);
    toast('Projeto adicionado. Use "Editar" para preencher os dados.');
  },

  editProject(id) {
    const list = this.currentProjects();
    const p = list.find(x => x.id === id);
    if (!p) return;

    const title = prompt('Título do projeto:', p.title);            if (title === null) return;
    const tag   = prompt('Etiqueta (ex.: Site, Sistema, Automação):', p.tag); if (tag === null) return;
    const cat   = prompt('Categoria (sites | sistemas | automacoes):', p.category); if (cat === null) return;
    const desc  = prompt('Descrição breve:', p.desc);               if (desc === null) return;
    const stack = prompt('Tecnologias (separadas por vírgula):', p.stack.join(', ')); if (stack === null) return;
    const image = prompt('Caminho da imagem (ex.: assets/projeto-1.jpg):', p.image);  if (image === null) return;
    const link  = prompt('Link do projeto:', p.link);               if (link === null) return;

    const linkLimpo = sanitizeUrl(link.trim());
    if (link.trim() && linkLimpo === '#' && link.trim() !== '#') {
      toast('Link inválido — use um endereço http(s), mailto ou um caminho do site.');
    }

    Object.assign(p, {
      title: title.trim(),
      tag: tag.trim(),
      category: cat.trim().toLowerCase(),
      desc: desc.trim(),
      stack: stack.split(',').map(s => s.trim()).filter(Boolean),
      image: image.trim(),
      link: linkLimpo
    });

    // O card também pode ter sido editado direto na página (prj_<id>_*).
    // Sem limpar, esse override mascararia o que acabou de ser digitado aqui.
    this.limparOverrides(id);

    this.saveProjects(list);
    toast('Projeto atualizado.');
  },

  /** Remove as edições inline de um projeto. */
  limparOverrides(id) {
    ['title', 'desc', 'tag', 'image'].forEach(campo => {
      const chave = `prj_${id}_${campo}`;
      if (Store.data[chave] !== undefined) Store.set(chave, '');
      delete Store.data[chave];
    });
  },

  deleteProject(id) {
    if (!confirm('Excluir este projeto?')) return;
    this.limparOverrides(id);
    this.saveProjects(this.currentProjects().filter(p => p.id !== id));
    toast('Projeto excluído.');
  }
};


/* ==========================================================================
   7b. LAYOUT AJUSTÁVEL — mover e redimensionar caixas no modo admin
   --------------------------------------------------------------------------
   Os deslocamentos ficam num único registro (`_layout`), então o conjunto
   inteiro vira uma linha só no banco em vez de uma por caixa.

   Só valem a partir de 900px. Abaixo disso o layout é outro (uma coluna) e
   aplicar um deslocamento pensado no desktop quebraria a página no celular.
   ========================================================================== */

const Layout = {
  MIN_WIDTH: 900,

  /* Caixas que o admin pode mover/redimensionar. */
  BOXES: [
    '.contact-card', '.service', '.project', '.skill',
    '.about__badge', '.hero__stats', '.cta-band__inner',
    '.section__head', '.about__code-wrap', '.hero__actions'
  ].join(','),

  data: {},

  /** Marca as caixas com uma chave estável. */
  tag() {
    const vistos = {};
    $$(this.BOXES).forEach(el => {
      if (el.dataset.box) return;
      const base = 'b' + chaveConteudo(
        el.className + '|' + (el.textContent || '').slice(0, 40)
      );
      const n = (vistos[base] = (vistos[base] || 0) + 1);
      el.dataset.box = n > 1 ? `${base}-${n}` : base;
    });
  },

  get ativo() { return window.innerWidth >= this.MIN_WIDTH; },

  /** Aplica os ajustes salvos. */
  apply() {
    this.tag();
    this.data = Store.get('_layout', {}) || {};

    $$('[data-box]').forEach(el => {
      const t = this.data[el.dataset.box];

      if (!t || !this.ativo) {
        el.style.transform = '';
        el.style.width = '';
        el.style.height = '';
        el.classList.remove('is-tweaked');
        return;
      }

      el.style.transform = (t.x || t.y) ? `translate(${t.x || 0}px, ${t.y || 0}px)` : '';
      el.style.width  = t.w ? `${t.w}px` : '';
      el.style.height = t.h ? `${t.h}px` : '';
      el.classList.add('is-tweaked');
    });
  },

  salvar(key, patch) {
    const atual = this.data[key] || {};
    this.data[key] = { ...atual, ...patch };
    Store.set('_layout', this.data);
  },

  restaurar(key) {
    delete this.data[key];
    Store.set('_layout', this.data);
    this.apply();
  },

  restaurarTudo() {
    this.data = {};
    Store.set('_layout', {});
    this.apply();
  },

  /** Cria as alças dentro de cada caixa (só no modo edição). */
  montarAlcas() {
    if (!this.ativo) return;
    this.tag();

    $$('[data-box]').forEach(el => {
      if (el.querySelector(':scope > .box-handle')) return;   // já montado

      // As alças são posicionadas em relação à caixa
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';

      const criar = (cls, icone, titulo) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `box-handle box-handle--${cls}`;
        b.title = titulo;
        b.innerHTML = `<i class="bx ${icone}"></i>`;
        // Não deixa o clique virar navegação (várias caixas são links)
        b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); });
        el.appendChild(b);
        return b;
      };

      this.ligarMover(el, criar('move', 'bx-move', 'Arraste para mover'));
      this.ligarRedimensionar(el, criar('size', 'bx-expand-alt', 'Arraste para redimensionar'));
      criar('reset', 'bx-undo', 'Voltar ao lugar original')
        .addEventListener('pointerup', () => {
          this.restaurar(el.dataset.box);
          toast('Caixa restaurada.');
        });
    });
  },

  removerAlcas() {
    $$('.box-handle').forEach(h => h.remove());
  },

  ligarMover(el, alca) {
    alca.addEventListener('pointerdown', ev => {
      ev.preventDefault();
      ev.stopPropagation();
      alca.setPointerCapture(ev.pointerId);
      document.body.classList.add('is-dragging');

      const inicio = this.data[el.dataset.box] || {};
      const x0 = inicio.x || 0, y0 = inicio.y || 0;
      const px = ev.clientX, py = ev.clientY;
      let x = x0, y = y0;

      const mover = e => {
        x = Math.round(x0 + (e.clientX - px));
        y = Math.round(y0 + (e.clientY - py));
        el.style.transform = `translate(${x}px, ${y}px)`;
      };

      const soltar = () => {
        alca.removeEventListener('pointermove', mover);
        alca.removeEventListener('pointerup', soltar);
        alca.removeEventListener('pointercancel', soltar);
        document.body.classList.remove('is-dragging');
        this.salvar(el.dataset.box, { x, y });
        el.classList.add('is-tweaked');
      };

      alca.addEventListener('pointermove', mover);
      alca.addEventListener('pointerup', soltar);
      alca.addEventListener('pointercancel', soltar);
    });
  },

  ligarRedimensionar(el, alca) {
    alca.addEventListener('pointerdown', ev => {
      ev.preventDefault();
      ev.stopPropagation();
      alca.setPointerCapture(ev.pointerId);
      document.body.classList.add('is-dragging');

      const r = el.getBoundingClientRect();
      const px = ev.clientX, py = ev.clientY;
      let w = Math.round(r.width), h = Math.round(r.height);

      const mover = e => {
        w = Math.max(80, Math.round(r.width  + (e.clientX - px)));
        h = Math.max(48, Math.round(r.height + (e.clientY - py)));
        el.style.width  = `${w}px`;
        el.style.height = `${h}px`;
      };

      const soltar = () => {
        alca.removeEventListener('pointermove', mover);
        alca.removeEventListener('pointerup', soltar);
        alca.removeEventListener('pointercancel', soltar);
        document.body.classList.remove('is-dragging');
        this.salvar(el.dataset.box, { w, h });
        el.classList.add('is-tweaked');
        if (window.ScrollTrigger) ScrollTrigger.refresh();
      };

      alca.addEventListener('pointermove', mover);
      alca.addEventListener('pointerup', soltar);
      alca.addEventListener('pointercancel', soltar);
    });
  }
};


/* ==========================================================================
   7c. IMAGEM POR NOME DE ARQUIVO
   --------------------------------------------------------------------------
   O admin digita "imagem1.png"; o site procura assets/imagem1.png no
   repositório e só aceita se o arquivo realmente carregar. Guardar o
   caminho (e não a imagem em base64) mantém o banco leve e a imagem
   servida pelo CDN do GitHub.
   ========================================================================== */

const ImgPicker = {
  EXT_OK: /\.(png|jpe?g|webp|gif|svg|avif)$/i,
  alvo: null,      // elemento sendo editado
  preview: null,
  timer: null,

  init() {
    this.modal   = $('#imgModal');
    this.form    = $('#imgForm');
    this.input   = $('#imgName');
    this.erro    = $('#imgError');
    this.preview = $('#imgPreview');
    this.previewEl = $('#imgPreviewEl');
    if (!this.modal) return;

    $$('[data-close-img]', this.modal).forEach(el =>
      el.addEventListener('click', () => this.fechar()));

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !this.modal.hidden) this.fechar();
    });

    // Pré-visualização enquanto digita
    this.input.addEventListener('input', () => {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.testar(this.input.value.trim(), true), 400);
    });

    this.form.addEventListener('submit', async e => {
      e.preventDefault();
      const nome = this.input.value.trim();

      const problema = this.validar(nome);
      if (problema) { this.mostrarErro(problema); return; }

      const caminho = `assets/${nome}`;
      const existe = await this.carrega(caminho);
      if (!existe) {
        this.mostrarErro(`Não encontrei "${caminho}" no repositório. Confira o nome e a extensão.`);
        return;
      }

      Store.set(this.alvo.dataset.editImg, caminho);
      aplicarImagem(this.alvo, caminho);
      this.fechar();
      toast('Imagem aplicada.');
    });

    $('#imgDelete').addEventListener('click', () => {
      if (!this.alvo) return;
      Store.set(this.alvo.dataset.editImg, '');
      aplicarImagem(this.alvo, '');
      this.fechar();
      toast('Imagem removida.');
    });
  },

  validar(nome) {
    if (!nome) return 'Digite o nome do arquivo.';
    if (nome.includes('/') || nome.includes('\\') || nome.includes('..'))
      return 'Digite só o nome do arquivo, sem pastas.';
    if (!this.EXT_OK.test(nome))
      return 'Faltou a extensão. Use .png, .jpg, .jpeg, .webp, .gif, .svg ou .avif';
    return null;
  },

  /** Resolve true se a imagem realmente carregar. */
  carrega(src) {
    return new Promise(resolve => {
      const img = new Image();
      img.onload  = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = src;
    });
  },

  async testar(nome, silencioso) {
    if (this.validar(nome)) { this.preview.hidden = true; return; }
    const caminho = `assets/${nome}`;
    const ok = await this.carrega(caminho);
    this.preview.hidden = !ok;
    if (ok) {
      this.previewEl.src = caminho;
      this.erro.hidden = true;
    } else if (!silencioso) {
      this.mostrarErro(`Não encontrei "${caminho}".`);
    }
  },

  mostrarErro(msg) {
    this.erro.textContent = msg;
    this.erro.hidden = false;
    this.preview.hidden = true;
  },

  abrir(el) {
    this.alvo = el;
    const atual = Store.get(el.dataset.editImg, '') ||
                  (el.tagName === 'IMG' ? el.getAttribute('src') : '') || '';
    this.input.value = atual.replace(/^assets\//, '');
    this.erro.hidden = true;
    this.preview.hidden = true;
    this.modal.hidden = false;
    document.body.classList.add('is-locked');
    setTimeout(() => this.input.focus(), 60);
    if (this.input.value) this.testar(this.input.value, true);
  },

  fechar() {
    this.modal.hidden = true;
    document.body.classList.remove('is-locked');
    this.alvo = null;
  }
};


/* ==========================================================================
   8. TOAST
   ========================================================================== */

let toastTimer;
function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.hidden = false;
  requestAnimationFrame(() => el.classList.add('is-visible'));

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('is-visible');
    setTimeout(() => { el.hidden = true; }, 300);
  }, 3800);
}


/* Remonta o link de e-mail a partir de data-mail-user/data-mail-domain (ver
   index.html) em vez de deixar o endereço como texto puro no HTML servido —
   dificulta a raspagem automática por regex de e-mail sem afetar quem
   realmente visita o site. Roda depois de Store.apply(): se o admin já
   tiver sobrescrito o texto exibido, respeita a escolha dele e só completa
   o href; sem override, preenche o texto padrão também. */
function montarEmailContato() {
  const link = $('#emailContactLink');
  const { mailUser: user, mailDomain: domain } = link?.dataset || {};
  if (!link || !user || !domain) return;

  const endereco = `${user}@${domain}`;
  link.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(endereco)}&su=Contato%20via%20site`;

  const texto = $('[data-edit="email"]', link);
  if (texto && !texto.textContent.trim()) texto.textContent = endereco;
}

/* ==========================================================================
   9. BOOT
   ========================================================================== */

async function boot() {
  Theme.init();          // antes de tudo, evita "flash" do tema errado

  // Resolve 'motion' cedo, ANTES de qualquer coisa que use inView (Anim.init,
  // HScroll.init). Import dinâmico: se o navegador não suportar import map
  // (ou a rede falhar), cai no fallback já definido no topo do arquivo em
  // vez de travar o boot inteiro.
  try {
    const m = await import('motion');
    if (m?.inView) inView = m.inView;
  } catch { /* segue com o fallback — perde a animação, não o site */ }

  Store.captureDom();
  await Remote.init();   // define se o site roda em modo global ou local
  await Store.load();
  Store.apply();
  montarEmailContato();

  renderSkills();
  renderServices();
  renderFilters();
  renderProjects();
  attachCardTilt('.about__code', 0);
  attachCardTilt('.cta-band__inner', 0);

  Layout.apply();        // ajustes de posição/tamanho salvos
  Scroll.init();         // fonte única de estado de rolagem
  Nav.init();
  Anim.init();

  /* Espera as fontes web terminarem antes de medir os trilhos pinados
     (Serviços/Projetos). Trocar de fonte DEPOIS que o pin já foi medido
     muda a altura do que vem antes dele — o "top top" do ScrollTrigger
     fica desatualizado e a seção pinada gruda cedo demais, sobrepondo a
     anterior. Timeout de segurança pro caso raro de fonts.ready não resolver. */
  await Promise.race([
    document.fonts?.ready?.catch(() => {}) ?? Promise.resolve(),
    new Promise(resolve => setTimeout(resolve, 1200))
  ]);

  HScroll.init();        // depois dos renders (e das fontes): precisa medir os trilhos
  Editor.init();

  // A cena 3D carrega em paralelo, sem travar a primeira pintura
  initScene();

  $('#year').textContent = new Date().getFullYear();

  // Esconde o preloader assim que tudo estiver pronto
  const hide = () => {
    $('#preloader').classList.add('is-done');

    /* Rede de segurança final, só pro caso raro de algo ainda ter mudado de
       altura depois que os trilhos foram medidos. NUNCA reancorar enquanto
       o visitante já estiver dentro de uma seção pinada (Serviços/Projetos):
       recalcular o pin em pleno scroll corrompe a medição (o trigger "pensa"
       que a posição fixa atual É a posição natural) e deixa um vão em branco
       na página. Como o pin já é medido depois das fontes carregarem, essa
       chamada é só um reforço — por isso é seguro pular quando o risco existe. */
    if (window.ScrollTrigger) {
      setTimeout(() => {
        const dentroDeAlgumPin = ScrollTrigger.getAll().some(st => st.pin && st.isActive);
        if (!dentroDeAlgumPin) ScrollTrigger.refresh();
      }, 700);
    }
  };
  if (document.readyState === 'complete') setTimeout(hide, 350);
  else window.addEventListener('load', () => setTimeout(hide, 350));
}

boot();

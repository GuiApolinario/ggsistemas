/* ============================================================================
   Modo de edição (somente o administrador)
   ----------------------------------------------------------------------------
   Carregado sob demanda quando o cadeado do rodapé é clicado.
   • Login validado no servidor (Supabase Auth) + conferência do UID do admin.
   • Textos marcados com data-edit ficam editáveis direto na página.
   • Imagens marcadas com data-edit-img trocam por um arquivo da pasta assets/.
   • Projetos: editar, remover e adicionar (salvo como um "patch" sobre
     js/dados/projetos.js — o arquivo original nunca é alterado).
   • Exportar baixa um content.json (cópia de segurança / publicação sem banco).
   Tudo o que vem do banco ou do formulário passa por sanitização antes de
   tocar no DOM (ver js/core/dom.js).
   ============================================================================ */
import { $, $$, sanitizeHTML, sanitizeAsset, sanitizeUrl, toast, icone } from '../core/dom.js';
import { conteudo, definir, limparCache } from './conteudo.js';
import { configurado, entrar, sair, logado, salvar, limparTudo } from './remoto.js';
import { renderizarProjetos } from '../secoes/projetos.js';
import { PROJETOS } from '../dados/projetos.js';

const CHAVE_PORTFOLIO = 'v2._portfolio';
let editando = false;
let dlgLogin, dlgImagem, dlgProjeto, barra;

/* ---------- Infra ---------- */

function carregarCss() {
  if ($('link[data-admin]')) return Promise.resolve();
  return new Promise(resolve => {
    const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'css/admin.css' });
    link.dataset.admin = '';
    link.onload = link.onerror = () => resolve();
    document.head.append(link);
  });
}

function criarDialogo(id, html, largo = false) {
  const d = document.createElement('dialog');
  d.className = `painel${largo ? ' painel--largo' : ''}`;
  d.id = id;
  d.setAttribute('aria-labelledby', `${id}Titulo`);
  d.innerHTML = html;
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  $$('[data-fechar]', d).forEach(b => b.addEventListener('click', () => d.close()));
  d.addEventListener('close', () => document.documentElement.classList.remove('trava'));
  document.body.append(d);
  return d;
}

function abrir(d) {
  document.documentElement.classList.add('trava');
  d.showModal();
}

const topo = (id, ico, titulo, lead) => `
  <div class="painel__topo">
    <span class="painel__ico">${icone(ico)}</span>
    <button type="button" class="painel__fechar" data-fechar aria-label="Fechar">${icone('fechar')}</button>
  </div>
  <h2 id="${id}Titulo">${titulo}</h2>
  ${lead ? `<p class="painel__lead">${lead}</p>` : ''}`;

function erro(form, msg) {
  const el = $('.erro', form);
  el.textContent = msg;
  el.hidden = !msg;
  if (msg) form.animate(
    [{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }],
    { duration: 260 }
  );
}

const carrega = src => new Promise(resolve => {
  const img = new Image();
  img.onload = () => resolve(true);
  img.onerror = () => resolve(false);
  img.src = src;
});

/* ---------- Login ---------- */

let falhas = 0, bloqueadoAte = 0;

export async function alternarAdmin() {
  if (editando) { await desativar(); return; }
  await carregarCss();
  if (!dlgLogin) montarLogin();
  erro($('form', dlgLogin), '');
  abrir(dlgLogin);
  setTimeout(() => $('input[name="email"]', dlgLogin)?.focus(), 40);
}

function montarLogin() {
  dlgLogin = criarDialogo('dlgLogin', `
    <form novalidate>
      ${topo('dlgLogin', 'cadeado', 'Área restrita', 'Entre para editar o conteúdo do site direto na página.')}
      <label class="campo"><span>E-mail</span>
        <input type="email" name="email" autocomplete="username" required maxlength="120" spellcheck="false"></label>
      <label class="campo"><span>Senha</span>
        <input type="password" name="senha" autocomplete="current-password" required maxlength="120"></label>
      <p class="erro" role="alert" hidden></p>
      <button class="btn btn--primario" type="submit">Entrar</button>
    </form>`);

  const form = $('form', dlgLogin);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const agora = Date.now();
    if (agora < bloqueadoAte) {
      erro(form, `Muitas tentativas — aguarde ${Math.ceil((bloqueadoAte - agora) / 1000)}s.`);
      return;
    }
    if (!configurado()) {
      erro(form, 'Edição indisponível: o Supabase não está configurado (supabase-config.js).');
      return;
    }
    const email = form.email.value.trim().toLowerCase();
    const senha = form.senha.value;
    if (!email || !senha) { erro(form, 'Preencha e-mail e senha.'); return; }

    const botao = $('button[type="submit"]', form);
    botao.disabled = true;
    botao.textContent = 'Entrando…';
    const r = await entrar(email, senha);
    botao.disabled = false;
    botao.textContent = 'Entrar';

    if (r.ok) {
      falhas = 0;
      form.reset();
      dlgLogin.close();
      ativar();
      toast('Modo de edição ativado — as alterações valem para todos os visitantes.');
      return;
    }
    if (r.motivo === 'rede') { erro(form, 'Sem conexão com o servidor. Tente novamente.'); return; }
    if (++falhas >= 5) {
      falhas = 0;
      bloqueadoAte = Date.now() + 30_000;
      erro(form, 'Muitas tentativas — bloqueado por 30 segundos.');
    } else {
      erro(form, 'E-mail ou senha incorretos.');
    }
  });
}

/* ---------- Ativar / desativar ---------- */

function ativar() {
  editando = true;
  document.body.classList.add('is-editando');
  const cadeado = $('#abrirAdmin');
  if (cadeado) {
    cadeado.innerHTML = icone('sair');
    cadeado.setAttribute('aria-label', 'Sair do modo de edição');
  }
  montarBarra();
  barra.hidden = false;
  habilitarTextos();
}

async function desativar() {
  editando = false;
  await sair();
  document.body.classList.remove('is-editando');
  if (barra) barra.hidden = true;
  $$('[data-edit]').forEach(el => el.removeAttribute('contenteditable'));
  const cadeado = $('#abrirAdmin');
  if (cadeado) {
    cadeado.innerHTML = icone('cadeado');
    cadeado.setAttribute('aria-label', 'Área restrita');
  }
  toast('Você saiu do modo de edição.');
}

function montarBarra() {
  if (barra) return;
  barra = document.createElement('div');
  barra.className = 'editbar';
  barra.setAttribute('role', 'region');
  barra.setAttribute('aria-label', 'Modo de edição');
  barra.innerHTML = `
    <span class="editbar__tag">Modo edição</span>
    <span class="editbar__dica">Clique num texto para editar · Enter salva · Shift+Enter quebra a linha</span>
    <div class="editbar__acoes">
      <button class="btn btn--fantasma btn--sm" type="button" data-acao="novo">${icone('mais')} Projeto</button>
      <button class="btn btn--fantasma btn--sm" type="button" data-acao="exportar">${icone('baixar')} Exportar</button>
      <button class="btn btn--fantasma btn--sm" type="button" data-acao="restaurar">${icone('desfazer')} Restaurar</button>
      <button class="btn btn--primario btn--sm" type="button" data-acao="sair">${icone('sair')} Sair</button>
    </div>`;
  document.body.append(barra);

  barra.addEventListener('click', async e => {
    const acao = e.target.closest('[data-acao]')?.dataset.acao;
    if (acao === 'sair') desativar();
    if (acao === 'novo') editarProjeto(null);
    if (acao === 'exportar') exportar();
    if (acao === 'restaurar') {
      if (!confirm('Restaurar o conteúdo original? Isso apaga as alterações desta versão do site PARA TODOS os visitantes.')) return;
      const ok = await limparTudo();
      if (!ok) { toast('Não consegui restaurar. Verifique a conexão e tente de novo.'); return; }
      limparCache();
      location.reload();
    }
  });

  // Editar/remover projetos (delegação: os cards são recriados a cada render)
  $('#listaProjetos')?.addEventListener('click', e => {
    if (!editando) return;
    const ed = e.target.closest('[data-projeto-editar]');
    const rm = e.target.closest('[data-projeto-remover]');
    if (ed) { e.stopPropagation(); editarProjeto(ed.dataset.projetoEditar); }
    if (rm) { e.stopPropagation(); removerProjeto(rm.dataset.projetoRemover); }
  });

  // Durante a edição, clicar num texto dentro de um link não navega
  document.addEventListener('click', e => {
    if (editando && e.target.closest('[data-edit]') && e.target.closest('a')) e.preventDefault();
  }, true);

  // Troca de imagem
  document.addEventListener('click', e => {
    const alvo = editando && e.target.closest('[data-edit-img]');
    if (!alvo) return;
    e.preventDefault();
    e.stopPropagation();
    trocarImagem(alvo);
  }, true);
}

/* ---------- Textos ---------- */

function habilitarTextos() {
  $$('[data-edit]').forEach(el => {
    el.setAttribute('contenteditable', 'true');
    el.setAttribute('spellcheck', 'false');
    if (el.dataset.ligado) return;
    el.dataset.ligado = '1';

    el.addEventListener('blur', async () => {
      if (!editando) return;
      const chave = el.dataset.edit;
      const limpo = sanitizeHTML(el.innerHTML.trim());
      el.innerHTML = limpo;
      const anterior = conteudo.dados[chave] ?? conteudo.padroes[chave];
      if (limpo === anterior) return;
      definir(chave, limpo);
      const ok = await salvar(chave, limpo, 'txt');
      toast(ok ? 'Texto publicado.' : 'Não consegui publicar. Verifique a conexão e tente de novo.');
    });
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); el.blur(); }
      if (e.key === 'Escape') el.blur();
    });
    el.addEventListener('paste', e => {
      e.preventDefault();
      const txt = (e.clipboardData || window.clipboardData).getData('text/plain');
      document.execCommand('insertText', false, txt);
    });
  });
}

/* ---------- Imagens ---------- */

function trocarImagem(alvo) {
  if (!dlgImagem) {
    dlgImagem = criarDialogo('dlgImagem', `
      <form novalidate>
        ${topo('dlgImagem', 'galeria', 'Trocar imagem', 'Digite o nome de um arquivo que já está na pasta <code>assets/</code> do repositório, com a extensão.')}
        <label class="campo campo--prefixo"><span>Arquivo</span>
          <i>assets/</i><input type="text" name="arquivo" required maxlength="120" spellcheck="false" autocomplete="off" placeholder="marca/gg-avatar.webp"></label>
        <p class="campo__dica">Aceita .png .jpg .jpeg .webp .gif .svg .avif</p>
        <p class="erro" role="alert" hidden></p>
        <div class="painel__acoes">
          <button class="btn btn--primario" type="submit">Salvar</button>
          <button class="btn btn--fantasma" type="button" data-restaurar>Voltar ao original</button>
        </div>
      </form>`);
    const form = $('form', dlgImagem);
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const caminho = sanitizeAsset(`assets/${form.arquivo.value.trim().replace(/^assets\//, '')}`);
      if (!caminho) { erro(form, 'Nome inválido. Use só letras, números, "-", "_" e "/" e a extensão.'); return; }
      if (!(await carrega(caminho))) { erro(form, `Não encontrei "${caminho}". Confira o nome e a extensão.`); return; }
      const chave = dlgImagem._alvo.dataset.editImg;
      dlgImagem._alvo.setAttribute('src', caminho);
      definir(chave, caminho);
      dlgImagem.close();
      toast((await salvar(chave, caminho, 'img')) ? 'Imagem publicada.' : 'Não consegui publicar a imagem.');
    });
    $('[data-restaurar]', form).addEventListener('click', async () => {
      const chave = dlgImagem._alvo.dataset.editImg;
      const original = conteudo.padroes[chave];
      if (original) dlgImagem._alvo.setAttribute('src', original);
      definir(chave, undefined);
      dlgImagem.close();
      toast((await salvar(chave, '', 'img')) ? 'Imagem original restaurada.' : 'Não consegui publicar.');
    });
  }
  const form = $('form', dlgImagem);
  dlgImagem._alvo = alvo;
  erro(form, '');
  form.arquivo.value = (alvo.getAttribute('src') || '').replace(/^assets\//, '');
  abrir(dlgImagem);
}

/* ---------- Projetos ---------- */

function patchAtual() {
  const p = conteudo.dados[CHAVE_PORTFOLIO];
  const base = p && typeof p === 'object' ? structuredClone(p) : {};
  base.itens = base.itens && typeof base.itens === 'object' ? base.itens : {};
  base.removidos = Array.isArray(base.removidos) ? base.removidos : [];
  base.novos = Array.isArray(base.novos) ? base.novos : [];
  return base;
}

async function publicarPatch(patch, mensagem) {
  definir(CHAVE_PORTFOLIO, patch);
  renderizarProjetos(patch);
  const ok = await salvar(CHAVE_PORTFOLIO, patch, 'json');
  toast(ok ? mensagem : 'Não consegui publicar. Verifique a conexão e tente de novo.');
}

function projetoPorId(id) {
  const patch = patchAtual();
  const base = PROJETOS.find(p => p.id === id);
  if (base) return { ...base, ...(patch.itens[id] || {}) };
  const novo = patch.novos.find(p => p.id === id);
  return novo ? { ...novo, ...(patch.itens[id] || {}) } : null;
}

const semAssets = v => String(v || '').replace(/^assets\//, '');

function editarProjeto(id) {
  if (!dlgProjeto) {
    dlgProjeto = criarDialogo('dlgProjeto', `
      <form novalidate>
        ${topo('dlgProjeto', 'lapis', 'Projeto', 'Imagens: arquivos que já estão na pasta <code>assets/</code> (ex.: <code>projetos/meu-site.webp</code>).')}
        <div class="painel__grade">
          <label class="campo"><span>Nome</span><input name="nome" required maxlength="80"></label>
          <label class="campo"><span>Categoria</span><input name="tag" maxlength="40" placeholder="Site de pedidos"></label>
        </div>
        <label class="campo"><span>Resumo (uma linha)</span><input name="resumo" maxlength="90"></label>
        <label class="campo"><span>Descrição</span><textarea name="descricao" maxlength="600"></textarea></label>
        <label class="campo"><span>Tecnologias (separadas por vírgula)</span><input name="stack" maxlength="200"></label>
        <div class="painel__grade">
          <label class="campo"><span>Link do projeto</span><input name="link" maxlength="200" placeholder="https://"></label>
          <label class="campo"><span>Endereço exibido</span><input name="url" maxlength="80" placeholder="meusite.com.br"></label>
        </div>
        <div class="painel__grade">
          <label class="campo campo--prefixo"><span>Imagem principal (16:10)</span><i>assets/</i><input name="imagem" maxlength="120" spellcheck="false"></label>
          <label class="campo campo--prefixo"><span>Tela de celular</span><i>assets/</i><input name="celular" maxlength="120" spellcheck="false"></label>
        </div>
        <div class="painel__grade">
          <label class="campo campo--prefixo"><span>Página inteira (opcional)</span><i>assets/</i><input name="longa" maxlength="120" spellcheck="false"></label>
          <label class="campo"><span>Cor de destaque</span><input name="acento" type="color" value="#3366ff"></label>
        </div>
        <p class="erro" role="alert" hidden></p>
        <div class="painel__acoes">
          <button class="btn btn--primario" type="submit">Salvar projeto</button>
          <button class="btn btn--fantasma" type="button" data-fechar>Cancelar</button>
        </div>
      </form>`, true);
    $('form', dlgProjeto).addEventListener('submit', salvarProjeto);
  }

  const form = $('form', dlgProjeto);
  const p = id ? projetoPorId(id) : null;
  dlgProjeto._id = p ? p.id : null;
  erro(form, '');
  form.nome.value = p?.nome || '';
  form.tag.value = p?.tag || '';
  form.resumo.value = p?.resumo || '';
  form.descricao.value = p?.descricao || '';
  form.stack.value = (p?.stack || []).join(', ');
  form.link.value = p?.link || '';
  form.url.value = p?.url || '';
  form.imagem.value = semAssets(p?.imagem?.src);
  form.celular.value = semAssets(p?.celular);
  form.longa.value = semAssets(p?.longa);
  form.acento.value = /^#[0-9a-f]{6}$/i.test(p?.acento || '') ? p.acento : '#3366ff';
  $('h2', dlgProjeto).textContent = p ? `Editar: ${p.nome}` : 'Novo projeto';
  abrir(dlgProjeto);
}

async function salvarProjeto(e) {
  e.preventDefault();
  const form = e.currentTarget;
  const nome = form.nome.value.trim();
  if (!nome) { erro(form, 'Dê um nome ao projeto.'); return; }

  const link = form.link.value.trim();
  if (link && !sanitizeUrl(link)) { erro(form, 'Link inválido — use um endereço que comece com https://'); return; }

  const caminhos = {};
  for (const campo of ['imagem', 'celular', 'longa']) {
    const v = form[campo].value.trim();
    if (!v) { caminhos[campo] = ''; continue; }
    const c = sanitizeAsset(`assets/${semAssets(v)}`);
    if (!c) { erro(form, `Nome de arquivo inválido em "${campo}".`); return; }
    if (!(await carrega(c))) { erro(form, `Não encontrei "${c}" no site. Envie o arquivo para a pasta assets/ primeiro.`); return; }
    caminhos[campo] = c;
  }

  const id = dlgProjeto._id || `p${Date.now().toString(36)}`;
  const anterior = dlgProjeto._id ? projetoPorId(id) : null;
  const imagemMudou = caminhos.imagem !== (anterior?.imagem?.src || '');

  const dados = {
    nome,
    tag: form.tag.value.trim(),
    resumo: form.resumo.value.trim(),
    descricao: form.descricao.value.trim(),
    stack: form.stack.value.split(',').map(s => s.trim()).filter(Boolean).slice(0, 12),
    link: sanitizeUrl(link),
    url: form.url.value.trim(),
    acento: form.acento.value,
    celular: caminhos.celular,
    longa: caminhos.longa
  };
  if (!anterior || imagemMudou) {
    dados.imagem = { src: caminhos.imagem, src640: '', alt: `Tela do projeto ${nome}` };
    dados.galeria = [
      caminhos.imagem && { src: caminhos.imagem, legenda: nome },
      caminhos.celular && { src: caminhos.celular, legenda: 'Versão para celular.' },
      caminhos.longa && { src: caminhos.longa, legenda: 'A página inteira, de ponta a ponta.', longa: true }
    ].filter(Boolean);
  }
  if (!anterior) dados.moldura = 'navegador';

  const patch = patchAtual();
  if (PROJETOS.some(p => p.id === id)) {
    patch.itens[id] = { ...(patch.itens[id] || {}), ...dados };
  } else {
    const i = patch.novos.findIndex(p => p.id === id);
    const completo = { ...(i >= 0 ? patch.novos[i] : {}), ...dados, id };
    if (i >= 0) patch.novos[i] = completo; else patch.novos.push(completo);
    delete patch.itens[id];
  }
  dlgProjeto.close();
  await publicarPatch(patch, anterior ? 'Projeto atualizado.' : 'Projeto adicionado.');
  document.querySelector(`.projeto[data-id="${CSS.escape(id)}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

async function removerProjeto(id) {
  const p = projetoPorId(id);
  if (!p || !confirm(`Remover o projeto "${p.nome}" do site?`)) return;
  const patch = patchAtual();
  const i = patch.novos.findIndex(n => n.id === id);
  if (i >= 0) patch.novos.splice(i, 1);
  else if (!patch.removidos.includes(id)) patch.removidos.push(id);
  delete patch.itens[id];
  await publicarPatch(patch, 'Projeto removido.');
}

/* ---------- Exportar ---------- */

function exportar() {
  const dados = { ...conteudo.dados };
  const blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: 'content.json' });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('content.json baixado — suba na raiz do repositório para publicar sem o banco.');
}

export const estaEditando = () => editando && logado();

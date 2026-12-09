/* ============================================================================
   Seção 2 — Por trás do código
   ----------------------------------------------------------------------------
   Uma "câmera" atravessa um corredor de janelas de código em 3D conforme a
   rolagem. Cada janela tem uma profundidade no mundo; a posição da câmera
   vem da rolagem; o código de cada janela é digitado à medida que ela se
   aproxima — e "desdigitado" se a pessoa rolar de volta. No fim, a última
   janela é o site sendo montado.

   Só se usam transform e opacity nas janelas (composição na GPU) e nada é
   medido durante a rolagem. Com movimento reduzido, vira uma composição
   estática com o código já escrito.
   ============================================================================ */
import { $, limitar, mapear, suave } from '../core/dom.js';
import { aoRolar, aoMedir, quandoVisivel, reduzMovimento, telaDeToque } from '../core/movimento.js';
import { JANELAS } from '../dados/codigos.js';

const RE_TOKEN = /‹(\w+)\|([^›]*)›/g;

/* Posição de cada janela no mundo (desktop): x, y, giro em Y */
const POSICOES = {
  html:     [-360, -40,  10],
  css:      [ 380,  50, -10],
  ts:       [-400,  70,  10],
  terminal: [ 370, -80, -10],
  ia:       [-290, -10,   8],
  api:      [ 400,  40, -10],
  sql:      [-380, -60,  10],
  kotlin:   [ 380,  60, -10],
  preview:  [   0,  10,   0]
};

/* Profundidades: a primeira janela fica em Z_INICIO e o site final em Z_FIM */
const Z_INICIO = -1600;
const Z_FIM = -7200;

/* ---------- Construção do DOM ---------- */

function el(tag, classe, texto) {
  const n = document.createElement(tag);
  if (classe) n.className = classe;
  if (texto != null) n.textContent = texto;
  return n;
}

function pintar(alvo, codigo) {
  let i = 0, m, tamanho = 0;
  RE_TOKEN.lastIndex = 0;
  const texto = t => { if (t) { alvo.append(t); tamanho += t.length; } };
  while ((m = RE_TOKEN.exec(codigo))) {
    texto(codigo.slice(i, m.index));
    alvo.append(el('span', `t-${m[1]}`, m[2]));
    tamanho += m[2].length;
    i = RE_TOKEN.lastIndex;
  }
  texto(codigo.slice(i));
  return tamanho;
}

function montarLinhas(corpo, linhas) {
  const lista = [];
  let inicio = 0;
  linhas.forEach((codigo, i) => {
    const ln = el('div', 'ln');
    const txt = el('span', 'ln__txt');
    ln.append(el('span', 'ln__num', String(i + 1)), txt);
    const tam = pintar(txt, codigo);
    corpo.append(ln);
    lista.push({ el: ln, txt, ini: inicio, len: tam, c: -1, estado: -1 });
    inicio += tam + 1;                       // +1 = a quebra de linha
  });
  return { linhas: lista, total: inicio };
}

function barra(dados) {
  const b = el('div', 'jan__barra');
  const pontos = el('span', 'jan__pontos');
  pontos.append(el('i'), el('i'), el('i'));
  b.append(pontos, el('span', 'jan__arquivo', dados.arquivo));
  if (dados.extra) b.append(el('span', 'jan__extra', dados.extra));
  return b;
}

function criarRede() {
  const camadas = [3, 5, 5, 2];
  const W = 176, H = 112;
  const nos = camadas.map((n, c) => Array.from({ length: n }, (_, i) => [
    14 + c * ((W - 28) / (camadas.length - 1)),
    H / 2 + (i - (n - 1) / 2) * 22
  ]));
  let arestas = '', circulos = '';
  for (let c = 0; c < camadas.length - 1; c++) {
    for (const [x1, y1] of nos[c]) for (const [x2, y2] of nos[c + 1]) {
      arestas += `<line class="rede__aresta" data-c="${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    }
  }
  nos.forEach((camada, c) => camada.forEach(([x, y]) => {
    circulos += `<circle class="rede__no" data-c="${c}" cx="${x}" cy="${y}" r="5.5"/>`;
  }));
  const rede = el('div', 'rede');
  rede.innerHTML =
    `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${arestas}${circulos}</svg>` +
    '<div class="rede__lado">' +
      '<div class="rede__grafico"><svg viewBox="0 0 160 44" preserveAspectRatio="none" aria-hidden="true">' +
        '<path class="rede__curva" pathLength="1" d="M2 40 C 28 39, 38 26, 62 19 S 112 7, 158 5"/></svg></div>' +
      '<div class="rede__precisao"><span>precisão</span><b>0,0%</b></div>' +
    '</div>';
  return rede;
}

function criarPreview(dados) {
  const jan = el('div', 'jan jan--preview');
  const b = el('div', 'jan__barra');
  const pontos = el('span', 'jan__pontos');
  pontos.append(el('i'), el('i'), el('i'));
  b.append(pontos, el('span', 'preview__url', dados.arquivo));
  const mock = el('div', 'mock');
  mock.innerHTML = `
    <div class="mock__nav"><span class="mock__logo"></span><span class="mock__links"><i></i><i></i><i></i></span><span class="mock__btn-s"></span></div>
    <div class="mock__hero"><div class="mock__h1"></div><div class="mock__h1"></div><div class="mock__p"></div><div class="mock__p"></div><span class="mock__cta"></span></div>
    <div class="mock__visual"></div>
    <div class="mock__cards">
      <div class="mock__card"><i></i><b></b><u></u></div>
      <div class="mock__card"><i></i><b></b><u></u></div>
      <div class="mock__card"><i></i><b></b><u></u></div>
    </div>
    <div class="mock__scan"></div>
    <div class="mock__selo">no ar</div>`;
  jan.append(b, mock);
  return jan;
}

function criarJanela(dados) {
  if (dados.tipo === 'preview') {
    const node = criarPreview(dados);
    const pecas = ['.mock__nav', '.mock__hero', '.mock__visual', '.mock__cards']
      .map(s => node.querySelector(s));
    return {
      dados, el: node, linhas: [], total: 0,
      pecas, scan: node.querySelector('.mock__scan'), selo: node.querySelector('.mock__selo')
    };
  }

  const jan = el('div', `jan${dados.tipo && dados.tipo !== 'codigo' ? ` jan--${dados.tipo}` : ''}`);
  jan.style.setProperty('--acento', dados.acento);
  const corpo = el('div', 'jan__corpo');
  const j = { dados, el: jan };

  if (dados.tipo === 'ia') {
    const duo = el('div', 'jan__duo');
    const codigo = el('div', 'jan__codigo');
    Object.assign(j, montarLinhas(codigo, dados.linhas));
    const rede = criarRede();
    duo.append(codigo, rede);
    corpo.append(duo);
    j.nos = [...rede.querySelectorAll('.rede__no')];
    j.arestas = [...rede.querySelectorAll('.rede__aresta')];
    j.curva = rede.querySelector('.rede__curva');
    j.precisao = rede.querySelector('.rede__precisao b');
  } else {
    Object.assign(j, montarLinhas(corpo, dados.linhas));
  }

  if (dados.resposta) {
    const r = el('div', 'resposta');
    r.append(el('div', 'resposta__status', dados.resposta.status));
    const c = el('div');
    pintar(c, dados.resposta.corpo);
    r.append(c);
    corpo.append(r);
    j.resposta = r;
  }

  if (dados.tabela) {
    const t = el('div', 'tabela');
    dados.tabela.forEach(([a, b, c, pct]) => {
      const linha = el('div');
      const total = el('span', null, c);
      if (pct) {
        const barraEl = el('i', 'barra');
        barraEl.style.width = `${pct}%`;
        total.append(barraEl);
      }
      linha.append(el('span', null, a), el('span', null, b), total);
      t.append(linha);
    });
    corpo.append(t);
    j.linhasTabela = [...t.children].slice(1);
  }

  jan.append(barra(dados), corpo);
  j.cursor = el('span', 'jan__cursor');
  return j;
}

/* ---------- Digitação ---------- */

function digitar(j, t) {
  if (!j.total) return;
  const n = Math.round(limitar(t) * j.total);
  if (n === j.n) return;
  j.n = n;
  let atual = null;
  for (const l of j.linhas) {
    const c = limitar(n - l.ini, 0, l.len);
    const iniciada = n > l.ini;
    const feita = n > l.ini + l.len;
    const estado = feita ? 2 : iniciada ? 1 : 0;
    if (iniciada) atual = l;
    if (c === l.c && estado === l.estado) continue;
    l.c = c;
    l.estado = estado;
    l.el.classList.toggle('is-iniciada', iniciada);
    l.el.classList.toggle('is-feita', feita);
    l.txt.style.maxWidth = estado === 1 ? `${c}ch` : '';
  }
  if (atual && j.cursor.parentNode !== atual.el) atual.el.append(j.cursor);
  else if (!atual && j.cursor.parentNode) j.cursor.remove();
}

function extras(j, t) {
  const fim = t >= 1;
  if (j.resposta) j.resposta.classList.toggle('is-on', fim);
  if (j.linhasTabela) {
    j.linhasTabela.forEach((linha, i) => linha.classList.toggle('is-on', t >= 0.9 + i * 0.04));
  }
  if (j.nos) {
    const ativas = Math.floor(mapear(t, 0.15, 0.95) * 4.999);
    j.nos.forEach(n => n.classList.toggle('is-on', +n.dataset.c < ativas));
    j.arestas.forEach(a => a.classList.toggle('is-on', +a.dataset.c < ativas - 1));
    const treino = mapear(t, 0.35, 1);
    j.curva.style.setProperty('--treino', treino.toFixed(3));
    const valor = (12 + 86.6 * suave(treino)).toFixed(1).replace('.', ',');
    if (valor !== j.ultimoValor) { j.precisao.textContent = `${valor}%`; j.ultimoValor = valor; }
  }
  if (j.pecas) {
    j.pecas.forEach((p, i) => p.classList.toggle('is-on', t >= 0.08 + i * 0.2));
    j.scan.classList.toggle('is-on', t > 0.05 && t < 0.96);
    j.selo.classList.toggle('is-on', t >= 0.97);
  }
}

/* ---------- Seção ---------- */

export function iniciarCodigo() {
  const secao = $('.codigo');
  if (!secao) return;
  const palco = $('.codigo__palco', secao);
  const cena = $('.codigo__cena', secao);
  const piso = $('.codigo__piso', secao);
  const luz = $('.codigo__luz', secao);

  const janelas = JANELAS.map(criarJanela);
  janelas.forEach(j => {
    if (j.dados.opcional) j.el.dataset.opcional = '';
    cena.append(j.el);
  });

  /* Movimento reduzido: composição estática, tudo já escrito */
  if (reduzMovimento()) {
    secao.classList.add('is-estatico');
    janelas.forEach(j => { digitar(j, 1); extras(j, 1); j.cursor?.remove(); });
    return;
  }

  let ativas = [];           // janelas em uso neste tamanho de tela
  let topo = 0, percurso = 1, vh = innerHeight, celular = false;
  let visivel = true;
  let j0 = -1;               // última posição de câmera desenhada

  aoMedir(e => {
    vh = e.vh;
    celular = e.vw <= 760;
    topo = secao.getBoundingClientRect().top + window.scrollY;
    percurso = Math.max(1, secao.offsetHeight - palco.offsetHeight);

    ativas = janelas.filter(j => !(celular && j.dados.movel === false));
    janelas.forEach(j => {
      const usar = ativas.includes(j);
      j.el.style.display = usar ? '' : 'none';
      j.vis = undefined;
    });

    const passo = (Z_FIM - Z_INICIO) / Math.max(1, ativas.length - 1);
    const k = limitar(e.vw / 1440, 0.5, 1.15);
    let lado = 1;
    ativas.forEach((j, i) => {
      const [x, y, ry] = POSICOES[j.dados.id] || [0, 0, 0];
      j.z = Z_INICIO + passo * i;
      if (j.dados.final) {
        j.x = 0; j.y = celular ? 0 : y; j.ry = 0;
      } else if (celular) {
        lado = -lado;
        j.x = lado * e.vw * 0.05;
        j.y = (i % 2 ? 1 : -1) * Math.min(60, vh * 0.06);
        j.ry = lado * -5;
      } else {
        j.x = x * k; j.y = y; j.ry = ry;
      }
      j.lado = Math.sign(j.x) || 1;
    });
    j0 = -1;               // força redesenho
  });

  /* Quadros-chave da câmera, em alturas de tela rolada (u) */
  const camera = u => {
    const R = percurso / vh;
    const k = [[0, 0], [1, 900], [Math.max(1.2, R - 0.3), -Z_FIM], [R, -Z_FIM + 150]];
    if (u <= 0) return 0;
    for (let i = 1; i < k.length; i++) {
      if (u <= k[i][0]) {
        const [u0, c0] = k[i - 1], [u1, c1] = k[i];
        return c0 + (c1 - c0) * ((u - u0) / (u1 - u0));
      }
    }
    return k[k.length - 1][1];
  };

  function quadro(y) {
    const u = limitar(y - topo, 0, percurso) / vh;
    const cam = camera(u);
    if (cam === j0) return;
    j0 = cam;

    const fadeIni = celular ? -260 : -160;
    const fadeFim = celular ? 260 : 620;

    for (const j of ativas) {
      let z = j.z + cam;
      if (j.dados.final) z = Math.min(z, 120);
      const mostra = z > -4300 && z < fadeFim;
      if (mostra !== j.vis) {
        j.el.style.visibility = mostra ? '' : 'hidden';
        j.vis = mostra;
      }
      if (!mostra) continue;

      const neblina = mapear(z, -4300, -2500);
      const saida = j.dados.final ? 1 : 1 - mapear(z, fadeIni, fadeFim);
      // Ao passar pela câmera, a janela escorrega para o lado
      const desvio = z > 0 && !j.dados.final ? j.lado * z * 0.7 : 0;
      j.el.style.opacity = (neblina * saida).toFixed(3);
      j.el.style.transform =
        `translate(-50%,-50%) translate3d(${(j.x + desvio).toFixed(1)}px,${j.y}px,${z.toFixed(1)}px) rotateY(${j.ry}deg)`;

      const t = j.dados.final ? mapear(z, -2600, -140) : mapear(z, -2300, -280);
      digitar(j, t);
      extras(j, t);
    }

    // Piso andando (só transform, sem repintar a grade) e luz crescendo no fim
    if (piso) piso.style.transform = `rotateX(80deg) translate3d(0,${((cam * 0.45) % 80).toFixed(1)}px,0)`;
    if (luz) luz.style.opacity = (0.35 + 0.65 * suave(mapear(cam, -Z_FIM - 2200, -Z_FIM))).toFixed(3);
  }

  aoRolar(({ y }) => { if (visivel) quadro(y); });
  quandoVisivel(secao, v => {
    visivel = v;
    secao.classList.toggle('is-ativa', v);
    if (v) { j0 = -1; quadro(window.scrollY); }
  }, '200px 0px');

  /* Paralaxe sutil com o ponteiro (desktop) */
  if (!telaDeToque()) {
    let alvoX = 0, alvoY = 0, atualX = 0, atualY = 0, rodando = false;
    const animar = () => {
      atualX += (alvoX - atualX) * 0.07;
      atualY += (alvoY - atualY) * 0.07;
      cena.style.transform = `rotateX(${(-atualY * 1.6).toFixed(3)}deg) rotateY(${(atualX * 2.2).toFixed(3)}deg)`;
      if (Math.abs(alvoX - atualX) > 0.001 || Math.abs(alvoY - atualY) > 0.001) requestAnimationFrame(animar);
      else rodando = false;
    };
    palco.addEventListener('pointermove', e => {
      if (!visivel) return;
      alvoX = e.clientX / innerWidth - 0.5;
      alvoY = e.clientY / innerHeight - 0.5;
      if (!rodando) { rodando = true; requestAnimationFrame(animar); }
    }, { passive: true });
  }
}

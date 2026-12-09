/* ============================================================================
   Seção 1 — Hero
   ----------------------------------------------------------------------------
   • A conversa: o cliente digita no campo, envia, a mensagem é entregue e
     lida (✓ → ✓✓ → ✓✓ azul), a GG Sistemas fica "digitando…" e responde.
   • --saida (0 → 1) enquanto o hero sai da tela: a janela se aproxima e
     some, como uma câmera entrando no universo de código que está atrás.
   • Inclinação 3D discreta da janela acompanhando o ponteiro (desktop).
   Sem JS ou com movimento reduzido, a conversa já aparece pronta.
   ============================================================================ */
import { $, limitar } from '../core/dom.js';
import { aoRolar, aoMedir, reduzMovimento, leituraEstavel, telaDeToque, quandoVisivel } from '../core/movimento.js';

const espera = ms => new Promise(r => setTimeout(r, ms));

export function iniciarHero({ estatico = false } = {}) {
  const hero = $('.hero');
  if (!hero) return;
  const chat = $('.chat', hero);

  /* O texto do hero é a primeira tela: entra logo (com o escalonamento de
     data-atraso), sem esperar o observador — em telas baixas o botão ficaria
     abaixo da margem de revelação e só apareceria ao rolar. */
  const entrar = () => hero.querySelectorAll('.revelar').forEach(el => el.classList.add('is-visivel'));
  requestAnimationFrame(() => requestAnimationFrame(entrar));

  /* ---------- Saída cinematográfica ---------- */
  let altura = 1, ultimo = -1, ligado = false;
  aoMedir(() => {
    altura = Math.max(1, hero.offsetHeight);
    ligado = !estatico && !leituraEstavel();
    if (!ligado && ultimo !== 0) { hero.style.removeProperty('--saida'); ultimo = 0; }
  });
  aoRolar(({ y }) => {
    if (!ligado) return;
    const s = Math.round(limitar(y / altura) * 1000) / 1000;
    if (s !== ultimo) { hero.style.setProperty('--saida', s); ultimo = s; }
  });

  if (!chat) return;
  if (estatico || reduzMovimento()) {
    chat.classList.add('is-no-ar');
    return;
  }

  inclinar(hero, chat);

  /* ---------- A conversa ---------- */
  const cliente = $('[data-msg="cliente"]', chat);
  const digitando = $('.msg--digitando', chat);
  const resposta = $('[data-msg="gg"]', chat);
  const status = $('.chat__status', chat);
  const statusTexto = status?.firstElementChild;
  const campo = $('.chat__texto', chat);
  const rolo = $('.chat__digitado', chat);
  const letras = $('.chat__letras', chat);
  const enviar = $('.chat__enviar', chat);
  const foguete = $('.foguete', chat);
  if (!cliente || !resposta || !campo || !letras) return;

  const frase = cliente.querySelector('p').textContent.trim();
  cliente.dataset.estado = 'enviada';

  // Mantém o FIM do texto visível quando ele passa da largura do campo
  const acompanhar = () => {
    const sobra = rolo.scrollWidth - campo.clientWidth;
    rolo.style.transform = sobra > 0 ? `translateX(${-sobra - 2}px)` : '';
  };

  const trocarStatus = async (texto, escrevendo) => {
    status.classList.add('is-trocando');
    await espera(200);
    statusTexto.textContent = texto;
    status.classList.toggle('is-digitando', escrevendo);
    status.classList.remove('is-trocando');
  };

  let iniciou = false;
  const rodar = async () => {
    if (iniciou) return;
    iniciou = true;
    chat.classList.add('is-no-ar');
    await espera(650);

    campo.classList.add('is-escrevendo');
    for (const ch of frase) {
      letras.textContent += ch;
      enviar.classList.add('is-texto');
      acompanhar();
      const pausa = /[!?.]/.test(ch) ? 220 : ch === ',' ? 140 : ch === ' ' ? 48 : 28;
      await espera(pausa + Math.random() * 22);
    }
    await espera(320);

    enviar.classList.add('is-enviando');
    await espera(140);
    enviar.classList.remove('is-enviando', 'is-texto');
    letras.textContent = '';
    rolo.style.transform = '';
    campo.classList.remove('is-escrevendo');
    cliente.classList.add('is-visivel');

    await espera(450);
    cliente.dataset.estado = 'entregue';
    await espera(600);
    cliente.dataset.estado = 'lida';
    await espera(200);
    await trocarStatus('digitando…', true);
    digitando.classList.add('is-visivel');
    await espera(1300);
    digitando.classList.remove('is-visivel');
    resposta.classList.add('is-visivel');
    trocarStatus('online', false);
    await espera(380);
    foguete?.classList.add('is-decolando');
  };

  // Começa quando a janela está de fato na tela (ex.: recarga no meio da página)
  let parar = () => {};
  parar = quandoVisivel(chat, v => { if (v) { parar(); rodar(); } }, '0px');
}

/* Inclinação 3D discreta acompanhando o ponteiro */
function inclinar(hero, chat) {
  if (telaDeToque()) return;
  let ax = 0, ay = 0, x = 0, y = 0, rodando = false;
  const passo = () => {
    x += (ax - x) * 0.08;
    y += (ay - y) * 0.08;
    chat.style.setProperty('--crx', `${(-y * 6).toFixed(2)}deg`);
    chat.style.setProperty('--cry', `${(x * 8).toFixed(2)}deg`);
    if (Math.abs(ax - x) > 0.002 || Math.abs(ay - y) > 0.002) requestAnimationFrame(passo);
    else rodando = false;
  };
  const mover = (nx, ny) => {
    ax = nx; ay = ny;
    if (!rodando) { rodando = true; requestAnimationFrame(passo); }
  };
  // Coordenadas normalizadas pela janela do navegador: nenhuma medição de
  // layout a cada movimento do mouse.
  hero.addEventListener('pointermove', e => {
    mover(e.clientX / innerWidth - 0.5, limitar(e.clientY / innerHeight - 0.4, -0.5, 0.5));
  }, { passive: true });
  hero.addEventListener('pointerleave', () => mover(0, 0));
}

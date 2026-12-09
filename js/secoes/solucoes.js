/* ============================================================================
   Seção 4 — Sua imaginação é o limite
   ----------------------------------------------------------------------------
   O campo "Quero criar ___" mostra exemplos sendo digitados; escolher uma das
   possibilidades preenche o campo, e qualquer texto vira a mensagem pronta do
   WhatsApp. Funciona sem JS (o botão leva ao WhatsApp com uma mensagem
   padrão; o formulário envia o texto digitado).
   ============================================================================ */
import { $, $$ } from '../core/dom.js';
import { reduzMovimento, quandoVisivel } from '../core/movimento.js';
import { linkWhatsApp } from '../core/whatsapp.js';
import { MENSAGENS } from '../config.js';
import { realce } from '../fx/realce.js';

const espera = ms => new Promise(r => setTimeout(r, ms));

const EXEMPLOS = [
  'um site institucional',
  'uma loja virtual',
  'um aplicativo Android',
  'uma inteligência artificial',
  'um agente de IA para atendimento',
  'um sistema de gestão',
  'um dashboard com meus números',
  'uma automação para a minha empresa',
  'o que você imaginar'
];

export function iniciarSolucoes() {
  const secao = $('#solucoes');
  if (!secao) return;
  const form = $('.prompt', secao);
  const input = $('.prompt__input', secao);
  const fantasma = $('.prompt__fantasma', secao);
  const enviar = $('.prompt__enviar', secao);
  const botoes = $$('.poss', secao);
  if (!form || !input || !enviar) return;

  realce($('.possib', secao), '.poss');

  let digitacao = 0;                               // invalida digitações em andamento

  /* ---------- Link do WhatsApp sempre em dia com o campo ---------- */
  const texto = () => input.value.trim().replace(/\s+/g, ' ').slice(0, 160);
  const atualizar = () => {
    const t = texto();
    enviar.href = linkWhatsApp(t ? MENSAGENS.criar(t) : MENSAGENS.hero);
    form.classList.toggle('is-cheio', !!t);
  };
  input.addEventListener('input', () => {
    digitacao++;                                   // a pessoa assumiu o campo
    const t = texto().toLowerCase();
    botoes.forEach(b => b.setAttribute('aria-pressed', String((b.dataset.frase || '').toLowerCase() === t)));
    atualizar();
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    atualizar();
    enviar.click();
  });

  /* ---------- Escolher uma possibilidade ---------- */
  const escrever = async frase => {
    const id = ++digitacao;
    if (reduzMovimento()) { input.value = frase; atualizar(); return; }
    input.value = '';
    for (const ch of frase) {
      if (id !== digitacao) return;
      input.value += ch;
      atualizar();
      await espera(14);
    }
  };

  botoes.forEach(b => b.addEventListener('click', () => {
    const jaAtivo = b.getAttribute('aria-pressed') === 'true';
    botoes.forEach(o => o.setAttribute('aria-pressed', 'false'));
    if (jaAtivo) {
      digitacao++;
      input.value = '';
      atualizar();
      return;
    }
    b.setAttribute('aria-pressed', 'true');
    escrever(b.dataset.frase);
    enviar.classList.remove('is-pulso');
    void enviar.offsetWidth;                       // reinicia a animação
    enviar.classList.add('is-pulso');
  }));

  atualizar();

  /* ---------- Exemplos "digitados" no campo vazio ---------- */
  if (!fantasma) return;
  if (reduzMovimento()) { fantasma.textContent = 'o que você imaginar'; return; }

  let visivel = false, rodando = false;
  const ocupado = () => !visivel || document.activeElement === input || input.value;
  const ciclo = async () => {
    if (rodando) return;
    rodando = true;
    let i = 0;
    while (!ocupado()) {
      const frase = EXEMPLOS[i % EXEMPLOS.length];
      for (let n = 1; n <= frase.length && !ocupado(); n++) {
        fantasma.textContent = frase.slice(0, n);
        await espera(42);
      }
      await espera(1700);
      for (let n = frase.length; n >= 0 && !ocupado(); n--) {
        fantasma.textContent = frase.slice(0, n);
        await espera(18);
      }
      await espera(260);
      i++;
    }
    if (!input.value) fantasma.textContent = 'o que você imaginar';
    rodando = false;
  };
  quandoVisivel(form, v => { visivel = v; if (v) ciclo(); }, '0px');
  input.addEventListener('blur', () => setTimeout(ciclo, 600));
}

/* Aplica o tema salvo ANTES de pintar a tela (evita o flash de tema errado).
   Precisa rodar síncrono, no <head> — o script.js é módulo e chegaria tarde.
   Externo (em vez de inline) para a CSP não precisar de 'unsafe-inline'. */
(function () {
  try {
    var saved = localStorage.getItem('gag_theme');
    var dark  = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = saved || (dark ? 'dark' : 'light');
  } catch (e) { document.documentElement.dataset.theme = 'dark'; }
})();

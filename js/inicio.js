/* ============================================================================
   GG Sistemas — inicio.js (carregado de forma síncrona no <head>)
   ----------------------------------------------------------------------------
   Marca que o JavaScript está ativo ANTES da primeira pintura, para que as
   animações de entrada comecem do estado certo (sem "piscar" conteúdo).

   Rede de segurança: se o js/main.js não confirmar que iniciou em alguns
   segundos (rede caiu, navegador muito antigo, erro inesperado), a classe é
   retirada e a página inteira aparece no estado estático, legível. Nada fica
   escondido esperando uma animação que nunca vai acontecer.
   Externo (e não inline) para a CSP não precisar liberar scripts inline.
   ============================================================================ */
(function () {
  var html = document.documentElement;
  html.classList.add('js');
  setTimeout(function () {
    if (!window.__ggOk) html.classList.remove('js');
  }, 5000);
})();

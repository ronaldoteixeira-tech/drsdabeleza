/* Ressaca da Black: cronômetro e encerramento automático da oferta.
   Fim: 08/12/2026 às 23h59 (America/Sao_Paulo, UTC-3). Depois disso os blocos
   [data-rb-timer] e [data-rb-short] mostram a mensagem de oferta encerrada. */
(function () {
  'use strict';

  var END = new Date('2026-12-08T23:59:59-03:00').getTime();
  var ENDED_TEXT = 'Oferta encerrada, chame a equipe para ver as condições atuais.';
  var timers = document.querySelectorAll('[data-rb-timer]');
  var shorts = document.querySelectorAll('[data-rb-short]');
  var handle = null;

  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function finish() {
    document.body.classList.add('rb-ended');
    timers.forEach(function (box) {
      box.innerHTML = '<p class="rb-ended-msg">' + ENDED_TEXT + '</p>';
    });
    shorts.forEach(function (el) { el.textContent = 'Oferta encerrada'; });
    if (handle) window.clearInterval(handle);
  }

  function tick() {
    var left = END - Date.now();
    if (left <= 0) { finish(); return; }
    var d = Math.floor(left / 864e5);
    var h = Math.floor((left % 864e5) / 36e5);
    var m = Math.floor((left % 36e5) / 6e4);
    var s = Math.floor((left % 6e4) / 1e3);
    timers.forEach(function (box) {
      var set = function (sel, v) { var el = box.querySelector(sel); if (el) el.textContent = pad(v); };
      set('[data-d]', d); set('[data-h]', h); set('[data-m]', m); set('[data-s]', s);
    });
    shorts.forEach(function (el) {
      el.textContent = 'Termina em ' + (d > 0 ? d + 'd ' : '') + pad(h) + 'h ' + pad(m) + 'min';
    });
  }

  tick();
  if (!document.body.classList.contains('rb-ended')) handle = window.setInterval(tick, 1000);

  /* Formulário (quando existir): grava o lead no webhook original e abre o WhatsApp
     com a mesma mensagem e o mesmo código de rastreio dos botões da página. */
  document.querySelectorAll('form[data-rb-form]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var ref = document.querySelector('.js-whatsapp[data-cta-location="hero_whatsapp"]');
      var target = ref ? ref.href : 'https://wa.me/5511941492612';
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'whatsapp_click', cta_location: 'formulario', service: document.body.getAttribute('data-service') || '', page_path: window.location.pathname });
      var popup = window.open('', '_blank');
      fetch(form.action, { method: 'POST', body: new FormData(form) }).catch(function () {}).finally(function () {
        if (popup) popup.location.href = target; else window.location.href = target;
      });
    });
  });
})();

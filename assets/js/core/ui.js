// Comportamentos de interface compartilhados: toast, animação de entrada,
// campo de quantidade e formulários de demonstração.
(function (Carbox) {
  'use strict';
  const { esc, MAX_QTY } = Carbox.utils;

  // ---------- toast ----------
  const TOAST_MS = 3200;
  let toastTimer;

  /** Mostra uma mensagem rápida no rodapé da tela. `html` deve ser confiável (já escapado). */
  function toast(html) {
    let el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.innerHTML = html;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.hidden = true), TOAST_MS);
  }

  // ---------- animação de entrada ----------
  /** Faz os elementos .reveal aparecerem quando entram na tela. Pode ser chamada de novo após renderizar. */
  function initReveal() {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add('in');
          observer.unobserve(e.target);
        }),
      { rootMargin: '0px 0px -8% 0px' },
    );
    document.querySelectorAll('.reveal:not(.in)').forEach((el) => observer.observe(el));
  }

  // ---------- quantidade ----------
  /** Liga os botões −/+ de um .qty (ver templates.quantityInput); chama onChange(novoValor). */
  function bindQuantity(el, onChange) {
    const input = el.querySelector('input');
    const set = (n) => {
      const value = Math.max(1, Math.min(MAX_QTY, n || 1));
      input.value = value;
      onChange(value);
    };
    el.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-qty]');
      if (btn) set(Number(input.value) + Number(btn.dataset.qty));
    });
    input.addEventListener('change', () => set(Number(input.value)));
  }

  // ---------- formulários de demonstração ----------
  const DEMO_MESSAGE = 'Protótipo: a gravação será ligada à API da Tray.';

  /** Formulários com data-demo-form não enviam nada, só avisam. Na integração viram chamadas à API. */
  function initDemoForms() {
    document.addEventListener('submit', (e) => {
      if (!e.target.matches('[data-demo-form]')) return;
      e.preventDefault();
      toast(esc(DEMO_MESSAGE));
    });
  }

  Carbox.ui = { toast, initReveal, bindQuantity, initDemoForms };
})(window.Carbox);

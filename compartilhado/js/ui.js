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

  // ---------- seletor personalizado ----------
  // A lista nativa do <select> é desenhada pelo sistema (branca, sem o visual do site).
  // Aqui o <select> fica escondido, mas continua no formulário: um botão + lista no estilo
  // da loja mostram e escolhem as opções, e todo `change` sai do próprio <select>.
  const nativeValue = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
  const nativeIndex = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'selectedIndex');
  let openSelect = null;
  let uid = 0;

  function enhanceSelect(select) {
    if (select.dataset.enhanced || select.multiple || select.size > 1) return;
    select.dataset.enhanced = '1';
    const id = `cs${++uid}`;

    const wrap = document.createElement('div');
    wrap.className = 'cselect';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `${select.className} cselect-btn`;
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', `${id}-list`);
    const label = select.getAttribute('aria-label') || select.labels?.[0]?.textContent.trim();
    if (label) btn.setAttribute('aria-label', label);
    btn.innerHTML = '<span></span>';
    const list = document.createElement('ul');
    list.className = 'cselect-list';
    list.id = `${id}-list`;
    list.setAttribute('role', 'listbox');
    list.hidden = true;

    select.before(wrap);
    wrap.append(select, btn);
    document.body.append(list);
    select.classList.add('cselect-native');
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');

    let active = -1;
    let typed = '';
    let typedTimer;
    const options = () => [...select.options];
    // opção que é só rótulo ("Marca", "Escolha"), não uma escolha de verdade como "Destaques" ou "Todos"
    const isPlaceholder = (o) =>
      !!o && o.value === '' && (o.hasAttribute('data-placeholder') || o.textContent.trim() === select.getAttribute('aria-label'));

    function sync() {
      const opt = select.selectedOptions[0];
      btn.firstChild.textContent = opt ? opt.textContent : '';
      btn.classList.toggle('is-placeholder', !opt || isPlaceholder(opt));
      btn.disabled = select.disabled;
      if (select.disabled) close();
    }

    // o rótulo ("Marca", "Escolha") fica só no botão: na lista aparecem apenas as escolhas de verdade
    const optionHtml = (o) =>
      isPlaceholder(o)
        ? ''
        : `<li class="cselect-option" id="${id}-${o.index}" role="option" data-i="${o.index}"` +
          ` aria-selected="${o.selected}"${o.disabled ? ' aria-disabled="true"' : ''}>${esc(o.textContent)}</li>`;

    // <optgroup> vira um título (ex.: marca) seguido das opções dele
    function render() {
      list.innerHTML = [...select.children]
        .map((el) =>
          el.tagName === 'OPTGROUP'
            ? `<li class="cselect-group" role="presentation">${esc(el.label)}</li>` + [...el.children].map(optionHtml).join('')
            : optionHtml(el),
        )
        .join('');
    }

    // `active` é o índice da opção no <select>; a lista pode não ter todas (o rótulo fica de fora)
    const items = () => [...list.querySelectorAll('[data-i]')];
    const posOf = (i) => items().findIndex((li) => Number(li.dataset.i) === i);

    function highlight(i) {
      const all = items();
      if (!all.length) return;
      const li = all[posOf(i)] || all[0];
      active = Number(li.dataset.i);
      all.forEach((x) => x.classList.toggle('is-active', x === li));
      btn.setAttribute('aria-activedescendant', li.id);
      li.scrollIntoView({ block: 'nearest' });
    }

    // anda `step` posições na lista visível
    function move(step) {
      const all = items();
      if (!all.length) return;
      const pos = Math.max(0, Math.min(all.length - 1, posOf(active) + step));
      highlight(Number(all[pos].dataset.i));
    }

    function open() {
      if (select.disabled || !list.hidden) return;
      if (openSelect) openSelect.close();
      render();
      list.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      place();
      highlight(Math.max(0, select.selectedIndex));
      openSelect = { close, list };
      window.addEventListener('scroll', place, true);
      window.addEventListener('resize', place);
    }

    // posiciona embaixo do botão, ou em cima quando não cabe
    function place() {
      const r = btn.getBoundingClientRect();
      const gap = 6;
      const below = window.innerHeight - r.bottom - gap;
      const up = below < Math.min(list.scrollHeight, 340) + 12 && r.top > below;
      list.classList.toggle('is-up', up);
      list.style.minWidth = `${r.width}px`;
      list.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - list.offsetWidth - 8))}px`;
      list.style.top = up ? '' : `${r.bottom + gap}px`;
      list.style.bottom = up ? `${window.innerHeight - r.top + gap}px` : '';
    }

    function close() {
      if (list.hidden) return;
      list.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      btn.removeAttribute('aria-activedescendant');
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
      if (openSelect?.close === close) openSelect = null;
    }

    function choose(i) {
      const opt = select.options[i];
      if (!opt || opt.disabled) return;
      const changed = select.selectedIndex !== i;
      nativeIndex.set.call(select, i);
      sync();
      close();
      btn.focus();
      if (changed) {
        select.dispatchEvent(new Event('input', { bubbles: true }));
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }

    // procura pela primeira letra digitada, como no select nativo
    function typeahead(ch) {
      clearTimeout(typedTimer);
      typed += ch.toLowerCase();
      typedTimer = setTimeout(() => (typed = ''), 600);
      const opts = options();
      const start = typed.length === 1 ? active + 1 : active;
      for (let n = 0; n < opts.length; n++) {
        const i = (start + n) % opts.length;
        if (!isPlaceholder(opts[i]) && opts[i].textContent.trim().toLowerCase().startsWith(typed)) return i;
      }
      return -1;
    }

    btn.addEventListener('click', () => (list.hidden ? open() : close()));
    btn.addEventListener('keydown', (e) => {
      const isOpen = !list.hidden;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!isOpen) return open();
        move(e.key === 'ArrowDown' ? 1 : -1);
      } else if (e.key === 'Home' || e.key === 'End') {
        if (!isOpen) return;
        e.preventDefault();
        move(e.key === 'Home' ? -Infinity : Infinity);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (isOpen && active >= 0) choose(active);
        else open();
      } else if (e.key === 'Escape' || e.key === 'Tab') {
        close();
      } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const i = typeahead(e.key);
        if (i < 0) return;
        if (isOpen) highlight(i);
        else choose(i);
      }
    });
    list.addEventListener('mousedown', (e) => e.preventDefault()); // mantém o foco no botão
    list.addEventListener('click', (e) => {
      const li = e.target.closest('[data-i]');
      if (li) choose(Number(li.dataset.i));
    });
    list.addEventListener('mousemove', (e) => {
      const li = e.target.closest('[data-i]');
      if (li && Number(li.dataset.i) !== active) highlight(Number(li.dataset.i));
    });

    // mudanças feitas por código: novas opções, disabled, value/selectedIndex, reset do formulário
    new MutationObserver(() => {
      sync();
      if (!list.hidden) render(), highlight(active);
    }).observe(select, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
    Object.defineProperty(select, 'value', {
      get: () => nativeValue.get.call(select),
      set: (v) => (nativeValue.set.call(select, v), sync()),
    });
    Object.defineProperty(select, 'selectedIndex', {
      get: () => nativeIndex.get.call(select),
      set: (v) => (nativeIndex.set.call(select, v), sync()),
    });
    // `disabled = …` vira atributo, então o MutationObserver já pega
    select.addEventListener('change', sync);
    select.addEventListener('focus', () => btn.focus()); // ex.: aviso de campo obrigatório
    select.form?.addEventListener('reset', () => setTimeout(sync));
    sync();
  }

  /** Troca a lista nativa de todos os select.select dentro de `root` pela lista no visual do site. */
  function enhanceSelects(root = document) {
    root.querySelectorAll('select.select').forEach(enhanceSelect);
  }

  document.addEventListener('click', (e) => {
    if (openSelect && !e.target.closest('.cselect, .cselect-list')) openSelect.close();
  });
  // páginas que montam selects depois (ex.: modais) podem chamar Carbox.ui.enhanceSelects de novo
  document.addEventListener('DOMContentLoaded', () => enhanceSelects());

  Carbox.ui = { toast, initReveal, bindQuantity, initDemoForms, enhanceSelects };
})(window.Carbox);

// Ícones de traço (24×24, cor herdada do texto).
// Em HTML fixo use <i data-icon="nome"></i> e chame hydrateIcons(); em templates use icon('nome').
(function (Carbox) {
  'use strict';

  const PATHS = {
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-3.5-3.5',
    cart: 'M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L20 8H6.2M9 20.5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1zM17 20.5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1z',
    truck: 'M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19.8a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6zM17 19.8a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5',
    card: 'M3 6h18v12H3zM3 10h18',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    home: 'M3 12l9-8 9 8M5 10v10h14V10',
    orders: 'M4 4h16v16H4zM8 9h8M8 13h8M8 17h5',
    box: 'M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8',
    list: 'M4 6h16M4 12h16M4 18h10',
    ticket: 'M3 7h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4zM10 7v12',
  };

  function icon(name, size = 22, strokeWidth = 1.7) {
    return (
      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" ` +
      `stroke-width="${strokeWidth}" aria-hidden="true"><path d="${PATHS[name]}" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    );
  }

  /** Troca cada <i data-icon="nome" data-size="22" data-stroke="1.7"></i> pelo SVG. */
  function hydrateIcons(root = document) {
    root.querySelectorAll('[data-icon]').forEach((el) => {
      el.outerHTML = icon(el.dataset.icon, Number(el.dataset.size) || 22, Number(el.dataset.stroke) || 1.7);
    });
  }

  Carbox.icons = { icon, hydrateIcons };
})(window.Carbox);

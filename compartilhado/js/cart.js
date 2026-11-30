// Carrinho salvo no localStorage do navegador.
// Avisa as telas por um evento `carbox:cart` (também sincroniza entre abas).
(function (Carbox) {
  'use strict';
  const { MAX_QTY } = Carbox.utils;
  const KEY = 'carbox-cart-v1';
  const EVENT = 'carbox:cart';

  const clampQty = (n) => Math.max(1, Math.min(MAX_QTY, n));
  const sameLine = (a, b) => a.productId === b.productId && a.option === b.option;

  function read() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || '[]');
    } catch {
      return [];
    }
  }

  function write(lines) {
    localStorage.setItem(KEY, JSON.stringify(lines));
    window.dispatchEvent(new CustomEvent(EVENT));
  }

  /**
   * Linha do carrinho:
   * { productId, slug, name, moto, option, image, unitPrice (centavos), qty, weightGrams }
   */
  const cart = {
    lines: read,
    count: () => read().reduce((s, l) => s + l.qty, 0),
    subtotal: () => read().reduce((s, l) => s + l.qty * l.unitPrice, 0),
    add(line) {
      const cur = read();
      const exists = cur.some((c) => sameLine(c, line));
      write(
        exists
          ? cur.map((c) => (sameLine(c, line) ? { ...c, qty: clampQty(c.qty + line.qty), unitPrice: line.unitPrice } : c))
          : [...cur, { ...line, qty: clampQty(line.qty) }],
      );
    },
    setQty(index, qty) {
      write(read().map((c, i) => (i === index ? { ...c, qty: clampQty(qty) } : c)));
    },
    remove(index) {
      write(read().filter((_, i) => i !== index));
    },
    clear() {
      write([]);
    },
    /** Executa `fn` agora e sempre que o carrinho mudar. */
    subscribe(fn) {
      fn();
      window.addEventListener(EVENT, fn);
      window.addEventListener('storage', (e) => e.key === KEY && fn());
    },
  };

  Carbox.cart = cart;
})(window.Carbox);

// Busca de pedido por código + e-mail (protótipo: procura nos pedidos de exemplo).
(function (Carbox) {
  'use strict';
  const { $, esc, params } = Carbox.utils;
  const { listOrders, getOrderByCode } = Carbox.orders;

  const form = $('[data-lookup]');
  const notFound = $('[data-not-found]');
  notFound.hidden = !params().erro;

  const example = listOrders().find((o) => o.trackingCode) || listOrders()[0];
  $('[data-example]').innerHTML = `Protótipo: teste com <b>${esc(example.code)}</b> e <b>${esc(example.customerEmail)}</b>.`;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const order = getOrderByCode(form.elements.code.value);
    const email = form.elements.email.value.trim().toLowerCase();
    if (!order || order.customerEmail !== email) {
      notFound.hidden = false;
      return;
    }
    location.href = `pedido.html?codigo=${order.code}`;
  });
})(window.Carbox);

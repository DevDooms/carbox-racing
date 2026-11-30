// Lista de pedidos do painel (?status=&q=): abas por status, busca e tabela.
(function (Carbox) {
  'use strict';
  const { $, params, url, STATUS_LABEL, ORDER_STATUSES } = Carbox.utils;

  const { status = '', q = '' } = params();
  const all = Carbox.orders.listOrders();
  const term = q.trim().toLowerCase();
  const orders = all.filter(
    (o) =>
      (!status || o.status === status) && (!term || [o.code, o.customerName, o.customerEmail].some((v) => v.toLowerCase().includes(term))),
  );
  const count = all.reduce((acc, o) => ({ ...acc, [o.status]: (acc[o.status] || 0) + 1 }), {});

  const form = $('[data-search]');
  form.elements.status.value = status;
  form.elements.q.value = q;

  const tab = (label, value, n) =>
    `<a href="${url('pedidos.html', { status: value, q })}" ${status === value ? 'class="on"' : ''}>${label}<em>${n}</em></a>`;
  $('[data-status-tabs]').innerHTML = [
    tab('Todos', '', all.length),
    ...ORDER_STATUSES.map((s) => tab(STATUS_LABEL[s], s, count[s] || 0)),
  ].join('');

  $('[data-orders]').innerHTML = Carbox.adminTables.ordersTable(orders);
})(window.Carbox);

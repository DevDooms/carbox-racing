// Visão geral do painel: indicadores e últimos pedidos.
(function (Carbox) {
  'use strict';
  const { $, money } = Carbox.utils;

  const PAID_STATUSES = ['pago', 'em_producao', 'enviado', 'entregue'];
  const orders = Carbox.orders.listOrders();
  const paid = orders.filter((o) => PAID_STATUSES.includes(o.status));
  const revenue = paid.reduce((s, o) => s + o.total, 0);

  const kpis = [
    { label: 'Faturamento', value: money(revenue), hint: `${paid.length} pedidos pagos` },
    { label: 'Ticket médio', value: money(paid.length ? Math.round(revenue / paid.length) : 0), hint: 'por pedido pago' },
    {
      label: 'Fila de produção',
      value: orders.filter((o) => o.status === 'pago' || o.status === 'em_producao').length,
      hint: 'pagos ou em produção',
      highlight: true,
    },
    {
      label: 'Aguardando pagamento',
      value: orders.filter((o) => o.status === 'aguardando_pagamento').length,
      hint: `${Carbox.catalog.listProducts().length} produtos ativos`,
    },
  ];

  $('[data-kpis]').innerHTML = kpis
    .map((k) => `<div class="kpi${k.highlight ? ' hl' : ''}"><span>${k.label}</span><b>${k.value}</b><small>${k.hint}</small></div>`)
    .join('');
  $('[data-orders]').innerHTML = Carbox.adminTables.ordersTable(orders.slice(0, 8));
})(window.Carbox);

// Visão geral do painel: indicadores, alertas de produção, faturamento de 14 dias e últimos pedidos.
(function (Carbox) {
  'use strict';
  const { $, esc, money } = Carbox.utils;
  const { productionInfo, inProduction, salesByDay, paidOrders } = Carbox.adminData;

  const orders = Carbox.orders.listOrders();
  const month = paidOrders(30);
  const revenue = month.reduce((s, o) => s + o.total, 0);
  const queue = orders.filter(inProduction);
  const late = queue.filter((o) => productionInfo(o).late);

  const kpis = [
    { label: 'Faturamento · 30 dias', value: money(revenue), hint: `${month.length} pedidos pagos` },
    { label: 'Ticket médio', value: money(month.length ? Math.round(revenue / month.length) : 0), hint: 'por pedido pago' },
    {
      label: 'Fila de produção',
      value: queue.length,
      hint: late.length ? `${late.length} atrasado(s)` : 'nenhum atrasado',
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

  // Atrasados primeiro, depois os que vencem em até 3 dias.
  const alerts = queue
    .map((o) => ({ o, info: productionInfo(o) }))
    .filter(({ info }) => info.daysLeft !== null && info.daysLeft <= 3)
    .sort((a, b) => a.info.daysLeft - b.info.daysLeft);
  $('[data-alerts]').innerHTML = alerts.length
    ? `<ul class="alert-list">${alerts
        .map(({ o, info }) => {
          const when = info.late
            ? `<span class="red">atrasado ${-info.daysLeft}d</span>`
            : info.daysLeft === 0
              ? '<span class="warn">vence hoje</span>'
              : `<span class="warn">vence em ${info.daysLeft}d</span>`;
          return `<li><a class="row-link mono" href="pedido.html?id=${o.id}">${esc(o.code)}</a><span>${esc(o.items[0].name)}${o.items.length > 1 ? ` +${o.items.length - 1}` : ''}</span>${when}</li>`;
        })
        .join('')}</ul>`
    : '<p class="panel-empty">Nenhum pedido atrasado ou perto do prazo.</p>';

  const series = salesByDay(14);
  const max = Math.max(1, ...series.map((d) => d.total));
  const dayLabel = (d) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  $('[data-chart]').innerHTML = series
    .map((d, i) => {
      const tip = `${dayLabel(d.date)} · ${money(d.total)}`;
      return `<div class="col" tabindex="0" data-tip="${tip}" aria-label="${tip}"><i style="height:${(d.total / max) * 100}%"></i><span class="col-x">${i % 3 === 0 ? dayLabel(d.date) : ''}</span></div>`;
    })
    .join('');

  $('[data-orders]').innerHTML = Carbox.adminTables.ordersTable(orders.slice(0, 8));
})(window.Carbox);

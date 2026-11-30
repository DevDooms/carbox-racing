// Detalhe do cliente (?email=): dados, motos que ele tem e histórico de pedidos.
(function (Carbox) {
  'use strict';
  const { $, esc, money, params, formatPhone } = Carbox.utils;
  const { addressLines } = Carbox.templates;
  const c = Carbox.adminData.getCustomer(params().email);
  if (!c) {
    location.replace('clientes.html');
    return;
  }
  const paidCount = c.orders.filter((o) => !['aguardando_pagamento', 'cancelado'].includes(o.status)).length;

  document.title = `${c.name} · Painel Carbox`;
  $('[data-name]').textContent = c.name;
  $('[data-since]').textContent = `Cliente desde ${c.orders[c.orders.length - 1].createdAt.toLocaleDateString('pt-BR')}`;
  $('[data-whatsapp]').href = Carbox.site.customerWhatsappLink(c.phone, `Olá ${c.name.split(' ')[0]}! Aqui é da Carbox Racing.`);

  $('[data-kpis]').innerHTML = [
    { label: 'Total comprado', value: money(c.spent) },
    { label: 'Pedidos', value: c.orders.length, hint: `${paidCount} pagos` },
    { label: 'Ticket médio', value: money(paidCount ? Math.round(c.spent / paidCount) : 0) },
  ]
    .map((k) => `<div class="kpi"><span>${k.label}</span><b>${k.value}</b>${k.hint ? `<small>${k.hint}</small>` : ''}</div>`)
    .join('');

  $('[data-info]').innerHTML = [
    ['E-mail', `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`],
    ['Telefone', formatPhone(c.phone)],
    ['Endereço', addressLines(c.address)],
  ]
    .map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`)
    .join('');

  // As motos saem dos pedidos: base para avisar o cliente de lançamentos para a moto dele.
  $('[data-motos]').innerHTML = c.motos
    .map((m) => `<a class="tag" href="produtos.html?q=${encodeURIComponent(m.split(' ').slice(1).join(' '))}">${esc(m)}</a>`)
    .join(' ');

  $('[data-orders]').innerHTML = Carbox.adminTables.ordersTable(c.orders);
})(window.Carbox);

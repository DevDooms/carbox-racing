// Página do pedido (?codigo=): status, linha do tempo, rastreio, itens e totais.
(function (Carbox) {
  'use strict';
  const { $, esc, money, params, STATUS_LABEL, ORDER_FLOW } = Carbox.utils;
  const { orderTotals, addressLines, paymentLabel } = Carbox.templates;
  const { icon } = Carbox.icons;

  const query = params();
  const order = Carbox.orders.getOrderByCode(query.codigo);
  if (!order) {
    location.replace('rastreio.html?erro=1');
    return;
  }

  const paid = order.status !== 'aguardando_pagamento' && order.status !== 'cancelado';
  const copy =
    order.status === 'cancelado'
      ? { title: 'Pedido cancelado', text: 'Fale com a gente se precisar de ajuda.' }
      : order.status === 'aguardando_pagamento'
        ? { title: 'Pedido recebido', text: 'Assim que o pagamento for confirmado, sua peça entra na fila de fabricação.' }
        : {
            title: 'Valeu, piloto!',
            text: `Status atual: ${STATUS_LABEL[order.status]}. Enviamos as atualizações para ${order.customerEmail}.`,
          };

  // ---------- topo ----------
  $('[data-hero]').classList.toggle('ok', paid);
  $('[data-badge]').innerHTML = icon(paid ? 'check' : 'clock', 34, 2.2);
  $('[data-code]').textContent = order.code;
  $('[data-title]').textContent = copy.title;
  $('[data-text]').textContent = copy.text;

  // ---------- linha do tempo ----------
  const timeline = $('[data-timeline]');
  const current = ORDER_FLOW.indexOf(order.status);
  const DESCRIPTION = {
    aguardando_pagamento: 'Aguardando a confirmação',
    pago: 'Pagamento aprovado',
    em_producao: 'Sendo fabricado',
    enviado: 'A caminho',
    entregue: 'Chegou!',
  };
  timeline.hidden = order.status === 'cancelado';
  timeline.innerHTML = ORDER_FLOW.map((step, i) => {
    const cls = ['tl-step', i <= current && 'done', i === current && 'current'].filter(Boolean).join(' ');
    return `<li class="${cls}"${i === current ? ' aria-current="step"' : ''}><b>${STATUS_LABEL[step]}</b>${DESCRIPTION[step]}</li>`;
  }).join('');

  // ---------- avisos ----------
  if (order.trackingCode) {
    $('[data-tracking]').hidden = false;
    $('[data-tracking]').innerHTML = `Código de rastreio (${esc(order.shippingService)}): <b>${esc(order.trackingCode)}</b>`;
  }
  $('[data-demo-notice]').hidden = !query.novo;

  // ---------- itens, entrega e totais ----------
  $('[data-items]').innerHTML = order.items
    .map(
      (it) => `
      <div class="cart-item cart-item-compact">
        <div class="thumb">${it.image ? `<img src="${esc(it.image)}" alt="" />` : ''}</div>
        <div>
          <span class="card-moto">${esc(it.moto)}</span>
          <h3><a href="produto.html?slug=${encodeURIComponent(it.slug)}">${esc(it.name)}</a></h3>
          <div class="opt-line">${it.qty}x ${money(it.unitPrice)}${it.option ? ` · ${esc(it.option)}` : ''}</div>
        </div>
        <b>${money(it.unitPrice * it.qty)}</b>
      </div>`,
    )
    .join('');
  $('[data-address]').innerHTML = `${esc(order.customerName)}<br />${addressLines(order.address)}`;
  $('[data-totals]').innerHTML = orderTotals(order);
  $('[data-payment]').textContent = paymentLabel(order);
  $('[data-whatsapp]').href = Carbox.site.whatsappLink(`Olá! Tenho uma dúvida sobre o pedido ${order.code}.`);
})(window.Carbox);

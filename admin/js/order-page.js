// Detalhe do pedido no painel (?id=): itens, totais, cliente e formulário de atualização (demonstração).
(function (Carbox) {
  'use strict';
  const { $, esc, money, formatDateTime, formatPhone, maskDoc, params, STATUS_LABEL, ORDER_STATUSES } = Carbox.utils;
  const { orderTotals, addressLines, paymentLabel } = Carbox.templates;
  const { thumb } = Carbox.adminTables;

  const order = Carbox.orders.getOrderById(Number(params().id));
  if (!order) {
    location.replace('pedidos.html');
    return;
  }

  document.title = `${order.code} · Painel Carbox`;
  $('[data-code]').textContent = order.code;
  $('[data-dates]').textContent =
    `Criado em ${formatDateTime(order.createdAt)}${order.paidAt ? ` · pago em ${formatDateTime(order.paidAt)}` : ''}`;
  $('[data-status]').innerHTML = Carbox.templates.statusPill(order.status);

  // Prazo de produção (só enquanto o pedido está na fábrica).
  const { productionInfo, inProduction, saveOrder, PRODUCTION_STEPS } = Carbox.adminData;
  if (inProduction(order)) {
    const info = productionInfo(order);
    const step = order.status === 'em_producao' ? ` · etapa: ${PRODUCTION_STEPS[order.productionStep ?? 0]}` : '';
    const late = info.late ? ` (<span class="red">atrasado ${-info.daysLeft}d</span>)` : '';
    $('[data-dates]').insertAdjacentHTML(
      'afterend',
      `<p>Fabricação até <b>${info.dueAt.toLocaleDateString('pt-BR')}</b>${late}${esc(step)}</p>`,
    );
  }

  // ---------- itens e totais ----------
  $('[data-items]').innerHTML = order.items
    .map(
      (it) => `
      <tr>
        <td class="cell-thumb">${thumb(it.image)}</td>
        <td><b>${esc(it.name)}</b><div class="cell-sub">${esc(it.moto)}${it.option ? ` · Ponteira: ${esc(it.option)}` : ''}</div></td>
        <td class="num">${it.qty} × ${money(it.unitPrice)}</td>
        <td class="num"><b>${money(it.qty * it.unitPrice)}</b></td>
      </tr>`,
    )
    .join('');
  const discountLabel = order.couponCode ? `Cupom ${order.couponCode}${order.paymentMethod === 'pix' ? ' + PIX' : ''}` : 'Desconto PIX';
  $('[data-totals]').innerHTML = orderTotals(order, discountLabel);

  // ---------- cliente ----------
  const firstName = order.customerName.split(' ')[0];
  $('[data-whatsapp]').href = Carbox.site.customerWhatsappLink(
    order.customerPhone,
    `Olá ${firstName}! Aqui é da Carbox Racing, sobre o seu pedido ${order.code}.`,
  );
  const rows = [
    ['Nome', esc(order.customerName)],
    ['E-mail', `<a href="mailto:${esc(order.customerEmail)}">${esc(order.customerEmail)}</a>`],
    ['Telefone', formatPhone(order.customerPhone)],
    ['CPF/CNPJ', maskDoc(order.customerDoc)],
    ['Endereço', addressLines(order.address)],
    ['Pagamento', paymentLabel(order)],
  ];
  $('[data-customer]').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');

  // ---------- formulário (demonstração) ----------
  const form = $('[data-update]');
  form.elements.status.innerHTML = ORDER_STATUSES.map((s) => `<option value="${s}">${STATUS_LABEL[s]}</option>`).join('');
  form.elements.status.value = order.status;
  form.elements.trackingCode.value = order.trackingCode || '';
  form.elements.notes.value = order.notes || '';

  // Demonstração: grava no navegador. Na integração vira a atualização do pedido na API da Tray.
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    saveOrder(order.id, {
      status: form.elements.status.value,
      trackingCode: form.elements.trackingCode.value.trim() || null,
      notes: form.elements.notes.value.trim() || null,
    });
    location.reload();
  });
})(window.Carbox);

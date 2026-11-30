// Tabelas do painel compartilhadas entre telas.
(function (Carbox) {
  'use strict';
  const { esc, money, formatDateTime } = Carbox.utils;
  const { statusPill } = Carbox.templates;

  function ordersTable(orders) {
    if (!orders.length) return '<p class="panel-empty">Nenhum pedido encontrado.</p>';
    const rows = orders
      .map(
        (o) => `
        <tr>
          <td><a class="row-link" href="pedido.html?id=${o.id}">${esc(o.code)}</a></td>
          <td class="muted">${formatDateTime(o.createdAt)}</td>
          <td>${esc(o.customerName)}<div class="cell-sub">${esc(o.address.city)}/${esc(o.address.state)}</div></td>
          <td>${o.items.reduce((s, i) => s + i.qty, 0)}</td>
          <td>${o.paymentMethod === 'pix' ? 'PIX' : 'Cartão/boleto'}</td>
          <td>${statusPill(o.status)}</td>
          <td class="num"><b>${money(o.total)}</b></td>
        </tr>`,
      )
      .join('');
    return `
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Pedido</th><th>Data</th><th>Cliente</th><th>Itens</th><th>Pagamento</th><th>Status</th><th class="num">Total</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }

  const thumb = (src) => `<div class="thumb">${src ? `<img src="${esc(src)}" alt="" loading="lazy" />` : ''}</div>`;

  Carbox.adminTables = { ordersTable, thumb };
})(window.Carbox);

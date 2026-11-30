// Lista de clientes (?q=), montada a partir dos pedidos.
(function (Carbox) {
  'use strict';
  const { $, esc, money, params, formatPhone } = Carbox.utils;
  const { listCustomers } = Carbox.adminData;

  const { q = '' } = params();
  const customers = listCustomers(q);
  $('[data-search]').elements.q.value = q;
  $('[data-count]').textContent = `${customers.length} clientes · quem comprou na loja`;

  $('[data-rows]').innerHTML = customers.length
    ? customers
        .map(
          (c) => `
        <tr>
          <td><a class="row-link" href="cliente.html?email=${encodeURIComponent(c.email)}">${esc(c.name)}</a><div class="cell-sub">${esc(c.email)}</div></td>
          <td>${esc(c.address.city)}/${esc(c.address.state)}</td>
          <td>${c.motos.map((m) => `<span class="tag">${esc(m)}</span>`).join(' ')}</td>
          <td>${c.orders.length}</td>
          <td class="num"><b>${money(c.spent)}</b></td>
          <td class="muted">${c.lastOrder.toLocaleDateString('pt-BR')}</td>
          <td class="num"><a class="link-more" href="${Carbox.site.customerWhatsappLink(c.phone, `Olá ${c.name.split(' ')[0]}! Aqui é da Carbox Racing.`)}" target="_blank" rel="noreferrer" title="${formatPhone(c.phone)}">WhatsApp ↗</a></td>
        </tr>`,
        )
        .join('')
    : '<tr><td colspan="7" class="panel-empty">Nenhum cliente encontrado.</td></tr>';
})(window.Carbox);

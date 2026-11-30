// Cupons do painel: lista com quantidade de usos (formulários de demonstração).
(function (Carbox) {
  'use strict';
  const { $, esc } = Carbox.utils;
  const { listCoupons, listOrders } = Carbox.orders;

  const uses = listOrders().reduce((acc, o) => (o.couponCode ? { ...acc, [o.couponCode]: (acc[o.couponCode] || 0) + 1 } : acc), {});

  $('[data-rows]').innerHTML = listCoupons()
    .map(
      (c) => `
      <tr>
        <td><b class="mono">${esc(c.code)}</b></td>
        <td>${c.percent}%</td>
        <td>${uses[c.code] || 0}</td>
        <td><form data-demo-form><button class="pill pill-button ${c.active ? 'on' : 'off'}">${c.active ? 'Ativo' : 'Pausado'}</button></form></td>
        <td class="num"><form data-demo-form><button class="link-btn">Excluir</button></form></td>
      </tr>`,
    )
    .join('');
})(window.Carbox);

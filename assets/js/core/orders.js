// Pedidos e cupons sobre os dados de exemplo.
// Ponto de troca: na integração, estas funções passam a ler os pedidos e cupons da Tray.
(function (Carbox) {
  'use strict';
  const { ORDERS, COUPONS } = Carbox.data;

  const normalizeCode = (code) =>
    String(code || '')
      .trim()
      .toUpperCase();

  /** Mais recentes primeiro. */
  const listOrders = () => [...ORDERS].sort((a, b) => b.createdAt - a.createdAt);
  const getOrderById = (id) => ORDERS.find((o) => o.id === id) || null;
  const getOrderByCode = (code) => ORDERS.find((o) => o.code === normalizeCode(code)) || null;

  const listCoupons = () => COUPONS;
  const findActiveCoupon = (code) => (code ? COUPONS.find((c) => c.active && c.code === normalizeCode(code)) || null : null);

  Carbox.orders = { listOrders, getOrderById, getOrderByCode, listCoupons, findActiveCoupon };
})(window.Carbox);

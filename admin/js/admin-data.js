// Dados e cálculos só do painel: prazo de produção, clientes, relatórios e as
// alterações de demonstração (status, rastreio, etapa) guardadas no navegador.
// Ponto de troca: na integração, `saveOrder` vira um PUT na API da Tray e o resto
// passa a ler os pedidos e clientes que vêm de lá.
(function (Carbox) {
  'use strict';
  const { normalize } = Carbox.utils;
  const STORE_KEY = 'carbox-admin-demo';

  // "Hoje" fixo para os prazos baterem com os pedidos de exemplo.
  const TODAY = new Date(2026, 10, 30, 12, 0);

  // Etapas da fábrica dentro de "Em produção" (não existem na Tray: ficam só no painel).
  const PRODUCTION_STEPS = ['Corte e dobra', 'Solda', 'Acabamento', 'Conferência e embalagem'];

  // ---------- alterações de demonstração ----------
  function readStore() {
    try {
      return JSON.parse(localStorage.getItem(STORE_KEY)) || {};
    } catch {
      return {};
    }
  }
  function writeStore(data) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch {
      // sem armazenamento (aba anônima etc.): a alteração vale só até recarregar
    }
  }
  const resetDemo = () => writeStore({});

  /** Grava status, rastreio, observações ou etapa de um pedido. */
  function saveOrder(id, changes) {
    const store = readStore();
    store[id] = { ...store[id], ...changes };
    // Pedido que passa a pago sem data de pagamento: o prazo de produção começa hoje.
    const original = Carbox.data.ORDERS.find((o) => o.id === id);
    if (PAID.includes(changes.status) && original && !original.paidAt && !store[id].paidAt) {
      store[id].paidAt = TODAY.toISOString();
    }
    writeStore(store);
  }

  // Aplica as alterações por cima dos pedidos de exemplo em todo o painel.
  const { listOrders: baseList, getOrderById: baseGet } = Carbox.orders;
  function applyChanges(o) {
    const c = readStore()[o.id];
    if (!c) return o;
    return { ...o, ...c, paidAt: c.paidAt ? new Date(c.paidAt) : o.paidAt };
  }
  Carbox.orders.listOrders = () => baseList().map(applyChanges);
  Carbox.orders.getOrderById = (id) => {
    const o = baseGet(id);
    return o ? applyChanges(o) : null;
  };

  // ---------- prazo de produção ----------
  function addBusinessDays(date, days) {
    const d = new Date(date);
    let left = days;
    while (left > 0) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0 && d.getDay() !== 6) left -= 1;
    }
    return d;
  }
  const dayDiff = (a, b) => Math.round((new Date(a).setHours(0, 0, 0, 0) - new Date(b).setHours(0, 0, 0, 0)) / 86400000);

  /** Prazo do pedido: o maior prazo de fabricação entre os itens, contado em dias úteis a partir do pagamento. */
  function productionInfo(order) {
    const leadDays = Math.max(
      ...order.items.map((it) => {
        const p = Carbox.catalog.getProductById(it.productId);
        return p ? p.leadTimeDays : 15;
      }),
    );
    if (!order.paidAt) return { leadDays, dueAt: null, daysLeft: null, late: false, progress: 0 };
    const dueAt = addBusinessDays(order.paidAt, leadDays);
    const total = Math.max(1, dayDiff(dueAt, order.paidAt));
    const daysLeft = dayDiff(dueAt, TODAY);
    const progress = Math.min(1, Math.max(0, dayDiff(TODAY, order.paidAt) / total));
    return { leadDays, dueAt, daysLeft, late: daysLeft < 0, progress };
  }

  const inProduction = (o) => o.status === 'pago' || o.status === 'em_producao';

  // ---------- clientes (montados a partir dos pedidos) ----------
  const PAID = ['pago', 'em_producao', 'enviado', 'entregue'];

  function listCustomers(q = '') {
    const map = new Map();
    Carbox.orders.listOrders().forEach((o) => {
      const c = map.get(o.customerEmail) || {
        email: o.customerEmail,
        name: o.customerName,
        phone: o.customerPhone,
        address: o.address,
        orders: [],
        motos: new Set(),
        spent: 0,
      };
      c.orders.push(o);
      o.items.forEach((it) => it.moto && c.motos.add(it.moto));
      if (PAID.includes(o.status)) c.spent += o.total;
      map.set(o.customerEmail, c);
    });
    const term = normalize(q.trim());
    return [...map.values()]
      .map((c) => ({ ...c, motos: [...c.motos], lastOrder: c.orders[0].createdAt }))
      .filter((c) => !term || normalize(`${c.name} ${c.email} ${c.address.city} ${c.motos.join(' ')}`).includes(term))
      .sort((a, b) => b.lastOrder - a.lastOrder);
  }
  const getCustomer = (email) => listCustomers().find((c) => c.email === email) || null;

  // ---------- relatórios ----------
  /** Pedidos pagos dos últimos `days` dias (contando hoje). */
  function paidOrders(days) {
    const from = new Date(TODAY);
    from.setHours(0, 0, 0, 0);
    from.setDate(from.getDate() - (days - 1));
    return Carbox.orders.listOrders().filter((o) => PAID.includes(o.status) && o.createdAt >= from);
  }

  /** [{ date, total, count }] de cada dia do período, inclusive os dias sem venda. */
  function salesByDay(days) {
    const orders = paidOrders(days);
    return Array.from({ length: days }, (_, i) => {
      const date = new Date(TODAY);
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (days - 1 - i));
      const sameDay = orders.filter((o) => dayDiff(o.createdAt, date) === 0);
      return { date, total: sameDay.reduce((s, o) => s + o.total, 0), count: sameDay.length };
    });
  }

  /** Soma os itens vendidos agrupando por `keyFn(item, produto)`. */
  function groupItems(orders, keyFn) {
    const map = new Map();
    orders.forEach((o) =>
      o.items.forEach((it) => {
        const key = keyFn(it, Carbox.catalog.getProductById(it.productId));
        if (!key) return;
        const row = map.get(key) || { label: key, qty: 0, total: 0 };
        row.qty += it.qty;
        row.total += it.qty * it.unitPrice;
        map.set(key, row);
      }),
    );
    return [...map.values()].sort((a, b) => b.total - a.total);
  }

  Carbox.adminData = {
    TODAY,
    PRODUCTION_STEPS,
    saveOrder,
    resetDemo,
    productionInfo,
    inProduction,
    listCustomers,
    getCustomer,
    paidOrders,
    salesByDay,
    groupItems,
    dayDiff,
  };
})(window.Carbox);

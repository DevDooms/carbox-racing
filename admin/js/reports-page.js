// Relatórios (?dias=7|30): faturamento por dia, mais vendidos, marcas, materiais, estados e pagamento.
// Uma série por gráfico, numa cor só; valores também em texto e em tabela.
(function (Carbox) {
  'use strict';
  const { $, esc, money, params } = Carbox.utils;
  const { paidOrders, salesByDay, groupItems } = Carbox.adminData;

  const days = params().dias === '7' ? 7 : 30;
  document.querySelectorAll('[data-period] a').forEach((a) => a.classList.toggle('on', a.dataset.days === String(days)));
  $('[data-period-label]').textContent = `Últimos ${days} dias · só pedidos pagos`;

  const orders = paidOrders(days);
  const revenue = orders.reduce((s, o) => s + o.total, 0);
  const items = orders.reduce((s, o) => s + o.items.reduce((n, it) => n + it.qty, 0), 0);

  $('[data-kpis]').innerHTML = [
    { label: 'Faturamento', value: money(revenue) },
    { label: 'Pedidos pagos', value: orders.length },
    { label: 'Ticket médio', value: money(orders.length ? Math.round(revenue / orders.length) : 0) },
    { label: 'Peças vendidas', value: items },
  ]
    .map((k) => `<div class="kpi"><span>${k.label}</span><b>${k.value}</b></div>`)
    .join('');

  // ---------- faturamento por dia (colunas com tooltip) ----------
  const series = salesByDay(days);
  const max = Math.max(1, ...series.map((d) => d.total));
  const dayLabel = (d) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  $('[data-chart]').innerHTML = series
    .map((d, i) => {
      const tip = `${dayLabel(d.date)} · ${money(d.total)} · ${d.count} ${d.count === 1 ? 'pedido' : 'pedidos'}`;
      const showTick = days === 7 || i % 5 === 0;
      return `
        <div class="col" tabindex="0" data-tip="${tip}" aria-label="${tip}">
          <i style="height:${(d.total / max) * 100}%"></i>
          <span class="col-x">${showTick ? dayLabel(d.date) : ''}</span>
        </div>`;
    })
    .join('');
  $('[data-chart-max]').textContent = money(max);
  $('[data-chart-table]').innerHTML = series
    .filter((d) => d.count)
    .map((d) => `<tr><td>${dayLabel(d.date)}</td><td>${d.count}</td><td class="num">${money(d.total)}</td></tr>`)
    .join('');

  // ---------- rankings com barra horizontal ----------
  function ranking(rows, { qtyLabel = 'un.' } = {}) {
    if (!rows.length) return '<p class="panel-empty">Sem vendas no período.</p>';
    const top = rows[0].total || 1;
    return `<div class="rank">${rows
      .map(
        (r) => `
        <div class="rank-row">
          <div class="rank-head"><span>${esc(r.label)}</span><span class="mono">${r.qty} ${qtyLabel} · <b>${money(r.total)}</b></span></div>
          <span class="rank-bar"><i style="width:${(r.total / top) * 100}%"></i></span>
        </div>`,
      )
      .join('')}</div>`;
  }

  $('[data-top-products]').innerHTML = ranking(groupItems(orders, (it) => it.name).slice(0, 6));
  $('[data-by-brand]').innerHTML = ranking(groupItems(orders, (it, p) => (p && p.brandName) || 'Universal'));
  $('[data-by-material]').innerHTML = ranking(groupItems(orders, (it) => it.option || 'Acessórios (sem variação)'));

  const byState = {};
  const byPay = {};
  orders.forEach((o) => {
    const add = (map, key) => {
      map[key] = map[key] || { label: key, qty: 0, total: 0 };
      map[key].qty += 1;
      map[key].total += o.total;
    };
    add(byState, o.address.state);
    add(byPay, o.paymentMethod === 'pix' ? 'PIX' : 'Cartão / boleto');
  });
  const sorted = (map) => Object.values(map).sort((a, b) => b.total - a.total);
  $('[data-by-state]').innerHTML = ranking(sorted(byState), { qtyLabel: 'ped.' });
  $('[data-by-pay]').innerHTML = ranking(sorted(byPay), { qtyLabel: 'ped.' });
})(window.Carbox);

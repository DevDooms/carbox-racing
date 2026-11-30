// Visão geral do painel: indicadores, alertas de produção, faturamento de 14 dias e últimos pedidos.
// O botão "Personalizar visão" esconde os blocos que a pessoa não quer ver (salvo no navegador).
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
    { key: 'faturamento', label: 'Faturamento · 30 dias', value: money(revenue), hint: `${month.length} pedidos pagos` },
    { key: 'ticket', label: 'Ticket médio', value: money(month.length ? Math.round(revenue / month.length) : 0), hint: 'por pedido pago' },
    {
      key: 'fila',
      label: 'Fila de produção',
      value: queue.length,
      hint: late.length ? `${late.length} atrasado(s)` : 'nenhum atrasado',
      highlight: true,
    },
    {
      key: 'aguardando',
      label: 'Aguardando pagamento',
      value: orders.filter((o) => o.status === 'aguardando_pagamento').length,
      hint: `${Carbox.catalog.listProducts().length} produtos ativos`,
    },
  ];
  $('[data-kpis]').innerHTML = kpis
    .map(
      (k) =>
        `<div class="kpi${k.highlight ? ' hl' : ''}" data-dash-block="${k.key}"><span>${k.label}</span><b>${k.value}</b><small>${k.hint}</small></div>`,
    )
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

  initCustomize();

  // ---------- personalizar visão: mostrar/esconder blocos ----------
  function initCustomize() {
    const KEY = 'carbox-admin-dash-hidden';
    const groups = [
      { title: 'Indicadores', items: kpis.map((k) => ({ key: k.key, label: k.label })) },
      {
        title: 'Quadros',
        items: [
          { key: 'producao', label: 'Atenção na produção' },
          { key: 'grafico', label: 'Faturamento · 14 dias' },
          { key: 'pedidos', label: 'Últimos pedidos' },
        ],
      },
    ];

    const read = () => {
      try {
        return new Set(JSON.parse(localStorage.getItem(KEY)) || []);
      } catch {
        return new Set();
      }
    };
    const hidden = read();
    const save = () => {
      try {
        localStorage.setItem(KEY, JSON.stringify([...hidden]));
      } catch {
        // sem armazenamento (aba anônima etc.): vale só até recarregar
      }
    };

    const box = $('[data-dash-custom]');
    const btn = $('button', box);
    const menu = $('.dash-custom-menu', box);
    $('[data-dash-options]', box).innerHTML = groups
      .map(
        (g) => `
        <fieldset class="dash-custom-group">
          <legend>${g.title}</legend>
          ${g.items.map((it) => `<label class="check"><input type="checkbox" value="${it.key}" /> ${esc(it.label)}</label>`).join('')}
        </fieldset>`,
      )
      .join('');

    function apply() {
      document.querySelectorAll('[data-dash-block]').forEach((el) => {
        el.hidden = hidden.has(el.dataset.dashBlock);
      });
      box.querySelectorAll('input[type="checkbox"]').forEach((input) => {
        input.checked = !hidden.has(input.value);
      });
      // os 4 indicadores se reorganizam; contêineres vazios somem
      const kpiBox = $('[data-kpis]');
      const visibleKpis = kpis.filter((k) => !hidden.has(k.key)).length;
      kpiBox.hidden = visibleKpis === 0;
      kpiBox.style.setProperty('--kpi-cols', Math.max(1, visibleKpis));
      const grid = $('.dash-grid');
      const visiblePanels = [...grid.children].filter((el) => !el.hidden).length;
      grid.hidden = visiblePanels === 0;
      grid.classList.toggle('is-single', visiblePanels === 1);
      $('[data-dash-empty]').hidden = hidden.size < groups.reduce((n, g) => n + g.items.length, 0);
      btn.textContent = hidden.size ? `Personalizar visão (${hidden.size} oculto${hidden.size > 1 ? 's' : ''})` : 'Personalizar visão';
    }

    box.addEventListener('change', (e) => {
      const input = e.target.closest('input[type="checkbox"]');
      if (!input) return;
      if (input.checked) hidden.delete(input.value);
      else hidden.add(input.value);
      save();
      apply();
    });
    $('[data-dash-show-all]', box).addEventListener('click', () => {
      hidden.clear();
      save();
      apply();
    });

    const setOpen = (open) => {
      btn.setAttribute('aria-expanded', String(open));
      menu.hidden = !open;
    };
    btn.addEventListener('click', () => setOpen(menu.hidden));
    document.addEventListener('click', (e) => !box.contains(e.target) && setOpen(false));
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btn.focus();
      }
    });

    apply();
  }
})(window.Carbox);

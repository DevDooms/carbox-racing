// Fila de produção: quadro com A iniciar → Em produção → Enviados, prazo de cada pedido
// e o resumo de peças por material. Os botões gravam no navegador (demonstração).
(function (Carbox) {
  'use strict';
  const { $, esc } = Carbox.utils;
  const { productionInfo, inProduction, saveOrder, PRODUCTION_STEPS, dayDiff, TODAY } = Carbox.adminData;
  const { toast } = Carbox.ui;

  const fmtDate = (d) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

  function deadline(o) {
    const info = productionInfo(o);
    if (!info.dueAt) return '';
    let label;
    let cls = '';
    if (info.late) {
      label = `Atrasado ${-info.daysLeft} ${info.daysLeft === -1 ? 'dia' : 'dias'}`;
      cls = 'is-late';
    } else if (info.daysLeft === 0) {
      label = 'Vence hoje';
      cls = 'is-soon';
    } else {
      label = `${info.daysLeft} ${info.daysLeft === 1 ? 'dia' : 'dias'} restantes`;
      if (info.daysLeft <= 3) cls = 'is-soon';
    }
    return `
      <div class="prod-deadline ${cls}">
        <div class="prod-deadline-row"><span>${label}</span><span class="mono">até ${fmtDate(info.dueAt)}</span></div>
        <span class="prod-meter"><i style="width:${Math.round(info.progress * 100)}%"></i></span>
      </div>`;
  }

  function card(o) {
    const items = o.items
      .map(
        (it) => `<li><b>${it.qty}×</b> ${esc(it.name)}<span>${esc(it.moto)}${it.option ? ` · <em>${esc(it.option)}</em>` : ''}</span></li>`,
      )
      .join('');
    let actions = '';
    if (o.status === 'pago') {
      actions = `<button type="button" class="btn btn-red btn-sm no-arrow" data-move="${o.id}" data-to="em_producao">Iniciar produção →</button>`;
    } else if (o.status === 'em_producao') {
      const step = o.productionStep ?? 0;
      actions = `
        <label class="prod-step">
          <span class="mono">Etapa</span>
          <select class="select" data-step="${o.id}">
            ${PRODUCTION_STEPS.map((s, i) => `<option value="${i}" ${i === step ? 'selected' : ''}>${i + 1}. ${s}</option>`).join('')}
          </select>
        </label>
        <button type="button" class="btn btn-sm no-arrow" data-move="${o.id}" data-to="enviado">Marcar como enviado</button>`;
    }
    const notes = o.notes ? `<p class="prod-note">“${esc(o.notes)}”</p>` : '';
    return `
      <article class="prod-card${productionInfo(o).late && inProduction(o) ? ' late' : ''}">
        <header>
          <a class="row-link mono" href="pedido.html?id=${o.id}">${esc(o.code)}</a>
          <span class="cell-sub">${esc(o.customerName)} · ${esc(o.address.city)}/${esc(o.address.state)}</span>
        </header>
        <ul class="prod-items">${items}</ul>
        ${notes}
        ${inProduction(o) ? deadline(o) : `<p class="cell-sub">Rastreio: <span class="mono">${esc(o.trackingCode || 'a informar')}</span></p>`}
        ${actions ? `<div class="prod-actions">${actions}</div>` : ''}
      </article>`;
  }

  function render() {
    const orders = Carbox.orders.listOrders();
    const byDue = (a, b) => (productionInfo(a).dueAt || 0) - (productionInfo(b).dueAt || 0);
    const toStart = orders.filter((o) => o.status === 'pago').sort(byDue);
    const making = orders.filter((o) => o.status === 'em_producao').sort(byDue);
    // Enviados recentes (pagos nas últimas 3 semanas, já que os exemplos não têm data de envio).
    const shipped = orders.filter((o) => o.status === 'enviado' && o.paidAt && dayDiff(TODAY, o.paidAt) <= 21);
    const queue = toStart.concat(making);
    const late = queue.filter((o) => productionInfo(o).late);
    const soon = queue.filter((o) => {
      const d = productionInfo(o).daysLeft;
      return d !== null && d >= 0 && d <= 3;
    });

    $('[data-kpis]').innerHTML = [
      { label: 'A iniciar', value: toStart.length, hint: 'pagos, aguardando a fábrica' },
      { label: 'Em produção', value: making.length, hint: 'na bancada agora' },
      { label: 'Atrasados', value: late.length, hint: 'prazo de fabricação vencido', hl: late.length > 0 },
      { label: 'Vencem em 3 dias', value: soon.length, hint: 'priorizar' },
    ]
      .map((k) => `<div class="kpi${k.hl ? ' hl' : ''}"><span>${k.label}</span><b>${k.value}</b><small>${k.hint}</small></div>`)
      .join('');

    // Peças a fabricar por material: ajuda a separar matéria-prima (titânio, carbono…).
    const materials = {};
    queue.forEach((o) =>
      o.items.forEach((it) => {
        const key = it.option || 'Sem variação (acessórios)';
        materials[key] = (materials[key] || 0) + it.qty;
      }),
    );
    $('[data-materials]').innerHTML = Object.entries(materials)
      .sort((a, b) => b[1] - a[1])
      .map(([name, n]) => `<div class="mat-chip"><b>${n}</b><span>${esc(name)}</span></div>`)
      .join('');

    const column = (title, list, hint) => `
      <section class="prod-col">
        <h2>${title} <em>${list.length}</em></h2>
        <p class="cell-sub">${hint}</p>
        ${list.length ? list.map(card).join('') : '<p class="panel-empty">Nada aqui.</p>'}
      </section>`;
    $('[data-board]').innerHTML =
      column('A iniciar', toStart, 'Ordenado pelo prazo mais próximo') +
      column('Em produção', making, 'Atualize a etapa conforme a peça avança') +
      column('Enviados', shipped, 'Últimos envios');
  }

  $('[data-board]').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-move]');
    if (!btn) return;
    const id = Number(btn.dataset.move);
    const to = btn.dataset.to;
    saveOrder(id, to === 'em_producao' ? { status: to, productionStep: 0 } : { status: to });
    toast(to === 'enviado' ? 'Pedido marcado como enviado. Informe o rastreio no pedido.' : 'Produção iniciada.');
    render();
  });
  $('[data-board]').addEventListener('change', (e) => {
    const sel = e.target.closest('[data-step]');
    if (!sel) return;
    saveOrder(Number(sel.dataset.step), { productionStep: Number(sel.value) });
    toast(`Etapa atualizada: ${esc(PRODUCTION_STEPS[sel.value])}`);
  });

  render();
})(window.Carbox);

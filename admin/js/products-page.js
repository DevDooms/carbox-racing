// Lista de produtos do painel (?tipo=&q=).
(function (Carbox) {
  'use strict';
  const { $, esc, money, params, TYPE_LABEL } = Carbox.utils;
  const { listProducts, motoLabel } = Carbox.catalog;
  const { thumb } = Carbox.adminTables;

  const filters = params();
  const products = listProducts({ tipo: filters.tipo, q: filters.q }, { includeInactive: true });

  const form = $('[data-filters]');
  form.elements.tipo.value = filters.tipo || '';
  form.elements.q.value = filters.q || '';
  $('[data-count]').textContent = `${products.length} produtos`;

  function stockCell(p) {
    if (p.stock === null) return `<span class="muted">Sob encomenda (${p.leadTimeDays}d)</span>`;
    if (p.stock === 0) return '<span class="red">Esgotado</span>';
    return String(p.stock);
  }

  $('[data-rows]').innerHTML = products
    .map((p) => {
      const sub = [motoLabel(p) || 'Sem moto', p.sku && `REF ${p.sku}`, p.featured && '★ destaque'].filter(Boolean).join(' · ');
      const oldPrice = p.compareAt && p.compareAt > p.price ? `<div class="cell-sub strike">${money(p.compareAt)}</div>` : '';
      return `
        <tr>
          <td class="cell-thumb">${thumb(p.images[0])}</td>
          <td><a class="row-link" href="produto.html?id=${p.id}">${esc(p.name)}</a><div class="cell-sub">${esc(sub)}</div></td>
          <td>${TYPE_LABEL[p.type]}</td>
          <td>${stockCell(p)}</td>
          <td class="num"><b>${money(p.price)}</b>${oldPrice}</td>
          <td><span class="pill ${p.active ? 'on' : 'off'}">${p.active ? 'Ativo' : 'Oculto'}</span></td>
          <td class="num"><a class="link-more" href="../loja/produto.html?slug=${encodeURIComponent(p.slug)}" target="_blank">Ver ↗</a></td>
        </tr>`;
    })
    .join('');
})(window.Carbox);

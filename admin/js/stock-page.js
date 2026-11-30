// Edição rápida de preço, estoque, prazo e visibilidade de vários produtos de uma vez (?tipo=&q=).
// Linhas alteradas ficam marcadas; "Salvar" é de demonstração (data-demo-form).
(function (Carbox) {
  'use strict';
  const { $, esc, params } = Carbox.utils;
  const { listProducts, motoLabel } = Carbox.catalog;
  const { thumb } = Carbox.adminTables;

  const filters = params();
  const products = listProducts({ tipo: filters.tipo, q: filters.q }, { includeInactive: true });
  const search = $('[data-filters]');
  search.elements.tipo.value = filters.tipo || '';
  search.elements.q.value = filters.q || '';

  const toReais = (cents) => (cents == null ? '' : (cents / 100).toFixed(2).replace('.', ','));

  $('[data-rows]').innerHTML = products
    .map(
      (p) => `
      <tr data-row>
        <td class="cell-thumb">${thumb(p.images[0])}</td>
        <td><a class="row-link" href="produto.html?id=${p.id}">${esc(p.name)}</a><div class="cell-sub">${esc(motoLabel(p) || 'Universal')}${p.sku ? ` · REF ${esc(p.sku)}` : ''}</div></td>
        <td><input class="input input-sm" name="price-${p.id}" value="${toReais(p.price)}" inputmode="decimal" aria-label="Preço" /></td>
        <td><input class="input input-sm" name="compare-${p.id}" value="${toReais(p.compareAt)}" inputmode="decimal" placeholder="—" aria-label="Preço riscado" /></td>
        <td><input class="input input-sm" name="stock-${p.id}" value="${p.stock ?? ''}" inputmode="numeric" placeholder="Encomenda" aria-label="Estoque (vazio = sob encomenda)" /></td>
        <td><input class="input input-sm" name="lead-${p.id}" value="${p.leadTimeDays}" inputmode="numeric" aria-label="Prazo de fabricação em dias" /></td>
        <td><label class="check"><input type="checkbox" name="active-${p.id}" ${p.active ? 'checked' : ''} /> Visível</label></td>
      </tr>`,
    )
    .join('');

  // Marca as linhas alteradas e mostra quantas faltam salvar.
  const form = $('[data-stock-form]');
  const counter = $('[data-changed]');
  form.addEventListener('input', (e) => {
    const row = e.target.closest('[data-row]');
    if (row) row.classList.add('is-changed');
    const n = form.querySelectorAll('.is-changed').length;
    counter.textContent = n ? `${n} ${n === 1 ? 'produto alterado' : 'produtos alterados'}` : '';
  });
  form.addEventListener('submit', () => {
    form.querySelectorAll('.is-changed').forEach((r) => r.classList.remove('is-changed'));
    counter.textContent = '';
  });
})(window.Carbox);

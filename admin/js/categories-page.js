// Categorias do painel: as marcas (com quantidade de produtos) e as categorias extras do menu.
(function (Carbox) {
  'use strict';
  const { $, esc } = Carbox.utils;
  const { getBrandsWithModels, getCategories, listProducts } = Carbox.catalog;

  const all = listProducts({}, { includeInactive: true });
  const count = (fn) => all.filter(fn).length;

  const row = (name, n, href, kind) => `
    <tr>
      <td><b>${esc(name)}</b><div class="cell-sub">${kind}</div></td>
      <td>${n}</td>
      <td><a class="link-more" href="../loja/${href}" target="_blank">Ver na loja ↗</a></td>
      <td class="num"><form data-demo-form><button class="link-btn">Editar</button></form></td>
    </tr>`;

  const brandRows = getBrandsWithModels().map((b) =>
    row(
      b.name,
      count((p) => p.brandSlug === b.slug),
      `catalogo.html?marca=${b.slug}`,
      `Marca · ${b.models.length} modelos`,
    ),
  );
  const extraRows = getCategories().map((c) =>
    row(
      c.name,
      count((p) => (c.tipo ? p.type === c.tipo : p.categories.includes(c.slug))),
      c.href,
      'Categoria do menu',
    ),
  );
  $('[data-rows]').innerHTML = brandRows.concat(extraRows).join('');
})(window.Carbox);

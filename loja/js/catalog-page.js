// Catálogo: lê os filtros da URL (?marca=&modelo=&tipo=&categoria=&q=&ordem=) e monta filtros, chips e a grade.
(function (Carbox) {
  'use strict';
  const { $, esc, params, url, pad2, TYPE_LABEL } = Carbox.utils;
  const { getBrandsWithModels, getCategories, listProducts } = Carbox.catalog;
  const { breadcrumbs, productGrid, emptyState } = Carbox.templates;
  const { whatsappLink } = Carbox.site;

  const filters = params();
  const brands = getBrandsWithModels();
  const products = listProducts(filters);
  const brand = brands.find((b) => b.slug === filters.marca);
  const model = brand && brand.models.find((m) => m.slug === filters.modelo);
  const typeLabel = TYPE_LABEL[filters.tipo];
  const categories = getCategories().filter((c) => !c.tipo);
  const category = categories.find((c) => c.slug === filters.categoria);

  /** URL do catálogo com os filtros atuais + uma alteração. */
  const href = (patch) => url('catalogo.html', { ...filters, ...patch });
  const link = (label, patch, active, extra = '') => `<a ${active ? 'class="on"' : ''} href="${href(patch)}">${esc(label)}${extra}</a>`;

  // ---------- cabeçalho ----------
  const title = filters.q
    ? `“${filters.q}”`
    : (model && model.name) || (brand && brand.name) || (category && category.name) || typeLabel || 'Catálogo';
  document.title = `${title} · Carbox Racing`;
  $('[data-title]').textContent = title;
  $('[data-count]').textContent = `${pad2(products.length)} ${products.length === 1 ? 'produto encontrado' : 'produtos encontrados'}`;
  $('[data-crumbs]').innerHTML = breadcrumbs([
    { label: 'Início', href: 'index.html' },
    { label: 'Catálogo', href: 'catalogo.html' },
    ...(brand ? [{ label: brand.name, href: href({ modelo: '' }) }] : []),
    ...(model ? [{ label: model.name }] : []),
    ...(category && !brand ? [{ label: category.name }] : []),
  ]);

  // ---------- filtros ----------
  $('[data-type-filters]').innerHTML = [
    `<li>${link('Todos', { tipo: '' }, !filters.tipo)}</li>`,
    ...Object.entries(TYPE_LABEL).map(([type, label]) => `<li>${link(label, { tipo: type }, filters.tipo === type)}</li>`),
  ].join('');

  $('[data-category-filters]').innerHTML = [
    `<li>${link('Todas', { categoria: '' }, !filters.categoria)}</li>`,
    ...categories.map((c) => `<li>${link(c.name, { categoria: c.slug }, filters.categoria === c.slug)}</li>`),
  ].join('');

  $('[data-brand-filters]').innerHTML = [
    `<li>${link('Todas as marcas', { marca: '', modelo: '' }, !filters.marca)}</li>`,
    ...brands.map((b) => {
      const models =
        filters.marca === b.slug
          ? `<ul class="sub">${b.models.map((m) => `<li>${link(m.name, { modelo: m.slug }, filters.modelo === m.slug)}</li>`).join('')}</ul>`
          : '';
      const own = link(
        b.name,
        { marca: b.slug, modelo: '' },
        filters.marca === b.slug && !filters.modelo,
        `<span class="muted">${b.models.length}</span>`,
      );
      return `<li>${own}${models}</li>`;
    }),
  ].join('');

  // ---------- chips dos filtros ativos ----------
  const chips = [
    brand && { label: brand.name, patch: { marca: '', modelo: '' } },
    model && { label: model.name, patch: { modelo: '' } },
    typeLabel && { label: typeLabel, patch: { tipo: '' } },
    category && { label: category.name, patch: { categoria: '' } },
    filters.q && { label: `Busca: ${filters.q}`, patch: { q: '' } },
  ].filter(Boolean);
  $('[data-chips]').innerHTML = chips.map((c) => `<a class="chip" href="${href(c.patch)}">${esc(c.label)} ✕</a>`).join('');

  // ---------- ordenação ----------
  const sort = $('[data-sort]');
  sort.value = filters.ordem || '';
  sort.addEventListener('change', () => (location.href = href({ ordem: sort.value })));

  // ---------- resultados ----------
  const moto = [brand && brand.name, model && model.name].filter(Boolean).join(' ') || (category && category.name) || 'minha moto';
  $('[data-results]').innerHTML = products.length
    ? productGrid(products, 3)
    : emptyState(
        'Ainda não temos pronto',
        'Mas a Carbox fabrica sob medida. Fale com a equipe técnica e peça o escapamento da sua moto.',
        `<a class="btn btn-wa" href="${whatsappLink(`Olá! Procuro escapamento para ${moto}.`)}" target="_blank" rel="noreferrer">Pedir pelo WhatsApp</a>
         <a class="btn btn-ghost" href="catalogo.html">Ver tudo</a>`,
      );
})(window.Carbox);

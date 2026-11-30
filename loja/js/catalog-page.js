// Catálogo: lê os filtros da URL (?marca=&modelo=&tipo=&categoria=&q=&ordem=) e monta filtros, chips e a grade.
(function (Carbox) {
  'use strict';
  const { $, esc, params, url, pad2, TYPE_LABEL } = Carbox.utils;
  const { getBrandsWithModels, getCategories, listProducts } = Carbox.catalog;
  const { breadcrumbs, productGrid, productCard, emptyState } = Carbox.templates;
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

  // só as marcas (o modelo se escolhe no seletor da home ou fica no chip); o número é de produtos
  $('[data-brand-filters]').innerHTML = [
    `<li>${link('Todas as marcas', { marca: '', modelo: '' }, !filters.marca)}</li>`,
    ...brands.map((b) => {
      const count = listProducts({ marca: b.slug }).length;
      return `<li>${link(b.name, { marca: b.slug, modelo: '' }, filters.marca === b.slug, `<span class="muted">${count}</span>`)}</li>`;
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

  // ---------- botão "Filtrar" (só aparece no celular) ----------
  const toggle = $('[data-filters-toggle]');
  const panel = $('#filters');
  $('[data-filters-active]', toggle).textContent = chips.length ? `(${chips.length})` : '';
  const shade = $('.filters-shade');
  const setFilters = (open) => {
    panel.classList.toggle('is-open', open);
    shade.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    document.documentElement.classList.toggle('cart-open', open); // trava a rolagem da página
    if (open) $('[data-filters-close]', panel).focus();
    else toggle.focus();
  };
  toggle.addEventListener('click', () => setFilters(true));
  document.querySelectorAll('[data-filters-close]').forEach((el) => el.addEventListener('click', () => setFilters(false)));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && panel.classList.contains('is-open') && setFilters(false));

  // ---------- ordenação ----------
  const sort = $('[data-sort]');
  sort.value = filters.ordem || '';
  sort.addEventListener('change', () => (location.href = href({ ordem: sort.value })));

  // ---------- resultados ----------
  const moto = [brand && brand.name, model && model.name].filter(Boolean).join(' ') || (category && category.name) || 'minha moto';
  const results = $('[data-results]');
  if (products.length) {
    // o catálogo tem mais de mil produtos: mostra de 24 em 24, com botão para carregar mais
    const PAGE = window.matchMedia('(max-width: 640px)').matches ? 12 : 24; // menos de uma vez no celular
    let shown = 0;
    results.innerHTML = `${productGrid([], 3)}<div class="load-more" hidden><button type="button" class="btn btn-ghost" data-more></button><span class="mono muted" data-more-count></span></div>`;
    const grid = results.firstElementChild;
    const more = $('.load-more', results);
    const showMore = () => {
      const next = products.slice(shown, shown + PAGE);
      grid.insertAdjacentHTML('beforeend', next.map(productCard).join(''));
      shown += next.length;
      more.hidden = shown >= products.length;
      $('[data-more]', more).textContent = `Ver mais ${Math.min(PAGE, products.length - shown)} produtos`;
      $('[data-more-count]', more).textContent = `${shown} de ${products.length}`;
    };
    $('[data-more]', more).addEventListener('click', showMore);
    showMore();
  } else {
    results.innerHTML = emptyState(
      'Ainda não temos pronto',
      'Mas a Carbox fabrica sob medida. Fale com a equipe técnica e peça o escapamento da sua moto.',
      `<a class="btn btn-wa" href="${whatsappLink(`Olá! Procuro escapamento para ${moto}.`)}" target="_blank" rel="noreferrer">Pedir pelo WhatsApp</a>
       <a class="btn btn-ghost" href="catalogo.html">Ver tudo</a>`,
    );
  }
})(window.Carbox);

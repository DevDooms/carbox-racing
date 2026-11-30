// Página inicial: seletor de moto, produto do hero, marcas e destaques.
(function (Carbox) {
  'use strict';
  const { $, esc, money, url } = Carbox.utils;
  const { getBrandsWithModels, listProducts } = Carbox.catalog;

  const brands = getBrandsWithModels();
  const products = listProducts();
  const featured = products.filter((p) => p.featured).slice(0, 8);

  // ---------- seletor "Encontre sua moto" ----------
  function initFinder() {
    const form = $('[data-finder]');
    const brandSelect = form.elements.marca;
    const modelSelect = form.elements.modelo;

    brandSelect.insertAdjacentHTML('beforeend', brands.map((b) => `<option value="${b.slug}">${esc(b.name)}</option>`).join(''));

    brandSelect.addEventListener('change', () => {
      const models = brands.find((b) => b.slug === brandSelect.value)?.models || [];
      modelSelect.innerHTML =
        '<option value="">Modelo</option>' + models.map((m) => `<option value="${m.slug}">${esc(m.name)}</option>`).join('');
      modelSelect.disabled = !models.length;
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      location.href = url('catalogo.html', { marca: brandSelect.value, modelo: modelSelect.value });
    });
  }

  // ---------- produto em destaque no hero (o primeiro escapamento em destaque) ----------
  function initHero() {
    const product = [...featured].reverse().find((p) => p.type !== 'acessorio') || products[0];
    const box = $('[data-hero-product]');
    if (!product) {
      box.hidden = true;
      return;
    }
    const img = $('img', box);
    img.src = product.images[0];
    img.alt = product.name;
    $('.spec-3', box).href = `produto.html?slug=${encodeURIComponent(product.slug)}`;
    $('[data-hero-tag]', box).textContent = `${product.tags[0] || 'Destaque'} · ${product.modelName}`;
    $('[data-hero-title]', box).textContent = `${product.name.replace('Escapamento Esportivo ', '')} — ${money(product.price)}`;
  }

  // ---------- marcas e destaques ----------
  function renderBrands() {
    const modelCount = brands.reduce((sum, b) => sum + b.models.length, 0);
    $('[data-brand-summary]').textContent =
      `Mais de ${brands.length} marcas e ${modelCount} modelos atendidos. Não achou o seu? A gente fabrica.`;
    $('[data-brand-count]').textContent = `${brands.length}+`;
    $('[data-brands]').innerHTML = brands
      .map(
        (b) => `
        <a href="catalogo.html?marca=${b.slug}" class="brand-tile">
          ${b.icon ? `<img src="${esc(b.icon)}" alt="" />` : ''}
          <div class="meta"><b>${esc(b.name)}</b><span class="mono">${b.models.length} mod.</span></div>
        </a>`,
      )
      .join('');
  }

  initFinder();
  initHero();
  renderBrands();
  $('[data-featured]').innerHTML = Carbox.templates.productGrid(featured);
  Carbox.ui.initReveal();
})(window.Carbox);

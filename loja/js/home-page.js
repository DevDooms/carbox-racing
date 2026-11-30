// Página inicial: seletor de moto, promoções relâmpago do hero, marcas e destaques.
(function (Carbox) {
  'use strict';
  const { $, esc, money, url, pad2, discountPercent } = Carbox.utils;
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

  // ---------- promoções relâmpago no hero (carrossel com setas) ----------
  // Protótipo: escapamentos com desconto, do maior para o menor.
  // Na Tray: produtos de uma categoria/vitrine "Promoção relâmpago" (ou com promoção agendada).
  const FLASH_INTERVAL = 5000;

  function initFlashSale() {
    const box = $('[data-flash]');
    const deals = products
      .filter((p) => p.type !== 'acessorio' && discountPercent(p.price, p.compareAt) > 0)
      .sort((a, b) => discountPercent(b.price, b.compareAt) - discountPercent(a.price, a.compareAt))
      .slice(0, 6);
    if (!deals.length) {
      box.hidden = true;
      return;
    }

    const slides = $('[data-flash-slides]', box);
    const dots = $('[data-flash-dots]', box);
    const link = $('[data-flash-link]', box);
    const shortName = (p) => p.name.replace(/^Escapamento (Esportivo )?/, '');

    slides.innerHTML = deals
      .map(
        (p, i) => `
        <a class="flash-slide" href="produto.html?slug=${encodeURIComponent(p.slug)}" aria-label="${esc(p.name)}"
           role="group" aria-roledescription="slide" ${i ? 'aria-hidden="true" tabindex="-1"' : ''}>
          <img src="${esc(p.images[0])}" alt="${esc(p.name)}" ${i ? 'loading="lazy"' : ''} />
        </a>`,
      )
      .join('');
    dots.innerHTML = deals.map((p, i) => `<button type="button" aria-label="Promoção ${i + 1} de ${deals.length}"></button>`).join('');

    let current = -1;
    let timer = null;

    function show(index) {
      const next = (index + deals.length) % deals.length;
      if (next === current) return;
      const dir = next > current ? 1 : -1;
      current = next;
      const p = deals[current];
      [...slides.children].forEach((el, i) => {
        el.classList.toggle('is-active', i === current);
        el.style.setProperty('--dir', i === current ? 0 : dir);
        el.setAttribute('aria-hidden', i === current ? 'false' : 'true');
        el.tabIndex = i === current ? 0 : -1;
      });
      [...dots.children].forEach((d, i) => d.setAttribute('aria-current', i === current ? 'true' : 'false'));
      link.href = `produto.html?slug=${encodeURIComponent(p.slug)}`;
      $('[data-flash-tag]', box).textContent = `−${discountPercent(p.price, p.compareAt)}% · ${p.modelName}`;
      $('[data-flash-title]', box).textContent = shortName(p);
      $('[data-flash-old]', box).textContent = money(p.compareAt);
      $('[data-flash-price]', box).textContent = money(p.price);
    }

    const stop = () => clearInterval(timer);
    const start = () => {
      stop();
      if (deals.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        timer = setInterval(() => show(current + 1), FLASH_INTERVAL);
      }
    };
    const go = (index) => {
      show(index);
      start();
    };

    $('[data-flash-prev]', box).addEventListener('click', () => go(current - 1));
    $('[data-flash-next]', box).addEventListener('click', () => go(current + 1));
    dots.addEventListener('click', (e) => {
      const i = [...dots.children].indexOf(e.target.closest('button'));
      if (i >= 0) go(i);
    });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') go(current - 1);
      if (e.key === 'ArrowRight') go(current + 1);
    });
    box.addEventListener('mouseenter', stop);
    box.addEventListener('mouseleave', start);
    box.addEventListener('focusin', stop);
    box.addEventListener('focusout', start);

    // arrastar no celular
    let startX = null;
    let swiped = false;
    slides.addEventListener('pointerdown', (e) => {
      startX = e.clientX;
      swiped = false;
    });
    slides.addEventListener('pointerup', (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 40) {
        swiped = true;
        go(current + (dx < 0 ? 1 : -1));
      }
    });
    // um arraste não deve abrir o produto
    slides.addEventListener('click', (e) => swiped && e.preventDefault());
    slides.addEventListener('dragstart', (e) => e.preventDefault());

    if (deals.length < 2) box.classList.add('is-single');
    show(0);
    start();
    initFlashTimer($('[data-flash-timer]', box));
  }

  /** Contagem regressiva até a meia-noite (fim da promoção do dia). */
  function initFlashTimer(el) {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(24, 0, 0, 0);
      const s = Math.max(0, Math.floor((end - now) / 1000));
      el.textContent = `${pad2(Math.floor(s / 3600))}:${pad2(Math.floor((s % 3600) / 60))}:${pad2(s % 60)}`;
    };
    tick();
    setInterval(tick, 1000);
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
        <a href="catalogo.html?marca=${b.slug}" class="brand-tile${b.darkIcon ? ' is-dark-icon' : ''}">
          ${b.icon ? `<img src="${esc(b.icon)}" alt="" />` : `<span class="brand-word" aria-hidden="true">${esc(b.name)}</span>`}
          <div class="meta"><b>${esc(b.name)}</b><span class="mono">${b.models.length} mod.</span></div>
        </a>`,
      )
      .join('');
  }

  initFinder();
  initFlashSale();
  renderBrands();
  $('[data-featured]').innerHTML = Carbox.templates.productGrid(featured);
  Carbox.ui.initReveal();
})(window.Carbox);

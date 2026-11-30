// Página de produto (?slug=): galeria, escolha do material, quantidade, carrinho, frete e ficha técnica.
(function (Carbox) {
  'use strict';
  const { $, esc, money, pixPrice, installment, discountPercent, maskCep, materialClass, params, MAX_INSTALLMENTS, TYPE_LABEL } =
    Carbox.utils;
  const { getProductBySlug, getRelatedProducts, motoLabel } = Carbox.catalog;
  const { ui, templates } = Carbox;

  const p = getProductBySlug(params().slug);
  if (!p) {
    location.replace('404.html');
    return;
  }

  const moto = motoLabel(p);
  const inStock = p.stock !== null && p.stock > 0;
  const state = { option: null, qty: 1 };
  const unitPrice = () => p.price + (state.option ? state.option.delta : 0);

  // ---------- textos fixos ----------
  document.title = `${p.name} ${moto} · Carbox Racing`;
  document.querySelector('meta[name="description"]').content = p.description.slice(0, 160);
  $('[data-crumbs]').innerHTML = templates.breadcrumbs([
    { label: 'Início', href: 'index.html' },
    ...(p.brandSlug ? [{ label: p.brandName, href: `catalogo.html?marca=${p.brandSlug}` }] : []),
    ...(p.modelSlug ? [{ label: p.modelName, href: `catalogo.html?marca=${p.brandSlug}&modelo=${p.modelSlug}` }] : []),
    { label: TYPE_LABEL[p.type] },
  ]);
  $('[data-moto]').textContent = `${moto || 'Universal'} · ${TYPE_LABEL[p.type]}`;
  $('[data-name]').textContent = p.name;
  $('[data-description]').textContent = p.description;
  $('[data-lead-time]').innerHTML = inStock
    ? '<b>Pronta entrega.</b> Despachamos em até 2 dias úteis.'
    : `<b>Feito sob encomenda:</b> fabricação em até ${p.leadTimeDays} dias úteis após o pagamento, mais o prazo do frete.`;

  // ---------- galeria ----------
  const stage = $('[data-stage]');
  function showImage(i) {
    stage.src = p.images[i];
    stage.alt = p.name;
    // reinicia a animação de entrada da foto
    stage.style.animation = 'none';
    void stage.offsetWidth;
    stage.style.animation = '';
    document.querySelectorAll('[data-thumbs] button').forEach((b, j) => b.classList.toggle('on', i === j));
  }
  $('[data-thumbs]').innerHTML = p.images
    .map((src, i) => `<button type="button" data-index="${i}" aria-label="Ver foto ${i + 1}"><img src="${esc(src)}" alt="" /></button>`)
    .join('');
  $('[data-thumbs]').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (btn) showImage(Number(btn.dataset.index));
  });
  showImage(0);
  if (p.tags[0]) {
    $('[data-tag]').textContent = p.tags[0];
    $('[data-tag]').hidden = false;
  }
  $('[data-sku]').textContent = p.sku ? `REF ${p.sku}` : '';

  // ---------- preço ----------
  function renderPrice() {
    const price = unitPrice();
    const off = discountPercent(p.price, p.compareAt);
    $('[data-price-old]').hidden = !off;
    $('[data-price-old]').textContent = off ? `De ${money(p.compareAt)} · economize ${off}%` : '';
    $('[data-price]').textContent = money(price);
    $('[data-price-pix]').textContent = `${money(pixPrice(price))} à vista no PIX`;
    $('[data-price-inst]').textContent = `ou ${MAX_INSTALLMENTS}x de ${installment(price)} sem juros no cartão`;
  }

  // ---------- variação (material) ----------
  const optionError = $('[data-option-error]');
  if (p.options.length) {
    const label = p.optionLabel || 'Opção';
    $('[data-options]').hidden = false;
    $('[data-option-label]').textContent = label;
    $('[data-swatches]').innerHTML = p.options
      .map(
        (o, i) => `
        <button type="button" class="swatch" role="radio" aria-checked="false" data-index="${i}">
          <i class="${materialClass(o.name)}"></i>${esc(o.name)}
          ${o.delta ? `<span class="delta">${o.delta > 0 ? '+' : '−'}${money(Math.abs(o.delta))}</span>` : ''}
        </button>`,
      )
      .join('');
    $('[data-swatches]').addEventListener('click', (e) => {
      const btn = e.target.closest('.swatch');
      if (!btn) return;
      state.option = p.options[Number(btn.dataset.index)];
      document.querySelectorAll('.swatch').forEach((s) => {
        s.classList.toggle('on', s === btn);
        s.setAttribute('aria-checked', String(s === btn));
      });
      $('[data-option-current]').textContent = state.option.name;
      optionError.hidden = true;
      renderPrice();
    });
    optionError.textContent = `Escolha o ${label.toLowerCase()} antes de comprar.`;
  }

  // ---------- quantidade e carrinho ----------
  $('[data-qty-slot]').outerHTML = templates.quantityInput(1, 'data-qty-input');
  ui.bindQuantity($('[data-qty-input]'), (qty) => (state.qty = qty));

  $('[data-add]').addEventListener('click', () => {
    if (p.options.length && !state.option) {
      optionError.hidden = false;
      return;
    }
    Carbox.cart.add({
      productId: p.id,
      slug: p.slug,
      name: p.name,
      moto,
      option: state.option ? state.option.name : null,
      image: p.images[0] || null,
      unitPrice: unitPrice(),
      qty: state.qty,
      weightGrams: p.weightGrams,
    });
    ui.toast('Adicionado ao carrinho · <a href="carrinho.html">Ver carrinho</a>');
  });

  // ---------- frete ----------
  const shipForm = $('[data-ship-form]');
  const cepInput = shipForm.elements.cep;
  cepInput.addEventListener('input', () => (cepInput.value = maskCep(cepInput.value)));
  shipForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const error = $('[data-ship-error]');
    const button = $('button', shipForm);
    button.disabled = true;
    error.hidden = true;
    try {
      const quotes = await Carbox.shipping.quoteShipping(cepInput.value, [{ weightGrams: p.weightGrams, qty: state.qty }]);
      $('[data-ship-results]').innerHTML = quotes
        .map(
          (q) => `
          <div class="ship-opt">
            <span>${q.company} ${q.name}</span>
            <small>${q.days} dias úteis${inStock ? '' : ' após a fabricação'}</small>
            <b>${money(q.price)}</b>
          </div>`,
        )
        .join('');
    } catch (err) {
      error.textContent = err.message;
      error.hidden = false;
      $('[data-ship-results]').innerHTML = '';
    } finally {
      button.disabled = false;
    }
  });

  // ---------- ficha técnica ----------
  const specs = [
    ['Código', p.sku || '—'],
    ['Compatível com', moto || 'Universal'],
    ['Linha', TYPE_LABEL[p.type]],
    p.type !== 'acessorio' && ['Construção', 'Aço inox AISI 304, abraçadeiras inox'],
    p.options.length && [p.optionLabel || 'Opções', p.options.map((o) => o.name).join(' · ')],
    ['Fabricação', inStock ? 'Pronta entrega' : `Até ${p.leadTimeDays} dias úteis`],
    ['Garantia', '90 dias após o recebimento'],
    ['Marca', 'Carbox Racing'],
  ].filter(Boolean);
  $('[data-specs]').innerHTML = specs.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('');

  // ---------- relacionados ----------
  const related = getRelatedProducts(p);
  if (related.length) {
    $('[data-related-section]').hidden = false;
    $('[data-related-title]').innerHTML = `Mais para<br />${esc(p.modelName || 'sua moto')}`;
    $('[data-related]').innerHTML = templates.productGrid(related);
  }

  renderPrice();
  Carbox.icons.hydrateIcons();
})(window.Carbox);

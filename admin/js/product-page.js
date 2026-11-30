// Formulário de produto do painel (?id=N para editar; sem id, novo produto).
// O formulário é de demonstração (data-demo-form): salvar só mostra um aviso.
(function (Carbox) {
  'use strict';
  const { $, esc } = Carbox.utils;
  const { getProductById, getBrandsWithModels, getCategories } = Carbox.catalog;

  const form = $('[data-product-form]');
  const f = form.elements;
  const id = Number(new URLSearchParams(location.search).get('id'));
  const product = id ? getProductById(id) : null;

  /** Centavos → "1377,12" */
  const toReais = (cents) => (cents == null ? '' : (cents / 100).toFixed(2).replace('.', ','));

  // ---------- select de moto agrupado por marca ----------
  f.modelId.insertAdjacentHTML(
    'beforeend',
    getBrandsWithModels()
      .map(
        (b) =>
          `<optgroup label="${esc(b.name)}">${b.models.map((m) => `<option value="${m.id}">${esc(b.name)} ${esc(m.name)}</option>`).join('')}</optgroup>`,
      )
      .join(''),
  );

  // ---------- categorias extras e motos compatíveis ----------
  $('[data-categories]').innerHTML = getCategories()
    .map(
      (c) =>
        `<label class="check"><input type="checkbox" name="categories" value="${c.slug}" ${product && (product.categories.includes(c.slug) || (c.tipo && product.type === c.tipo)) ? 'checked' : ''} /> ${esc(c.name)}</label>`,
    )
    .join('');
  f.compatible.innerHTML = f.modelId.innerHTML.replace(/<option value="">.*?<\/option>/, '');

  // ---------- prévia do Google ----------
  const seoPreview = () => {
    $('[data-seo-preview]').innerHTML = `
      <span class="seo-url">carboxracing.com.br › ${esc(f.slug.value || 'nome-do-produto')}</span>
      <b>${esc(f.seoTitle.value || f.name.value || 'Título do produto')}</b>
      <p>${esc(f.seoDescription.value || 'Descrição que aparece abaixo do título na busca do Google.')}</p>`;
  };
  [f.seoTitle, f.seoDescription, f.slug, f.name].forEach((el) => el.addEventListener('input', seoPreview));

  // ---------- preenche em modo edição ----------
  if (product) {
    document.title = `${product.name} · Painel Carbox`;
    $('[data-title]').textContent = product.name;
    $('[data-submit]').textContent = 'Salvar alterações';
    const storeLink = $('[data-store-link]');
    storeLink.href = `../loja/produto.html?slug=${encodeURIComponent(product.slug)}`;
    storeLink.hidden = false;

    f.name.value = product.name;
    f.type.value = product.type;
    f.modelId.value = product.modelId || '';
    f.sku.value = product.sku || '';
    f.description.value = product.description;
    f.optionLabel.value = product.optionLabel || '';
    f.options.value = product.options.map((o) => (o.delta ? `${o.name} | ${toReais(o.delta)}` : o.name)).join('\n');
    f.price.value = toReais(product.price);
    f.compareAt.value = toReais(product.compareAt);
    f.stock.value = product.stock ?? '';
    f.leadTimeDays.value = product.leadTimeDays;
    f.weightGrams.value = product.weightGrams;
    f.tags.value = product.tags.join(', ');
    f.featured.checked = product.featured;
    f.active.checked = product.active;
    f.slug.value = product.slug;
    f.seoTitle.value = `${product.name} ${Carbox.catalog.motoLabel(product)} | Carbox Racing`.trim();
    // Primeira frase completa que caiba nos 160 caracteres do Google.
    const firstLine = product.description.split('\n')[0];
    f.seoDescription.value = firstLine.length <= 160 ? firstLine : `${firstLine.slice(0, 157).replace(/\s+\S*$/, '')}…`;
  }
  seoPreview();

  // ---------- fotos: remover, escolher capa, enviar arquivo ou colar URL ----------
  let images = product ? [...product.images] : [];
  let previews = [];

  function renderImages() {
    const saved = images.map(
      (src, i) => `
      <div class="img-item">
        <img src="${esc(src)}" alt="" />
        <button type="button" class="img-remove" data-remove="${i}" aria-label="Remover foto">✕</button>
        ${i === 0 ? '<span class="tag tag-red img-badge">Capa</span>' : `<button type="button" class="img-cover" data-cover="${i}">Tornar capa</button>`}
      </div>`,
    );
    const fresh = previews.map(
      (src) => `<div class="img-item is-preview"><img src="${src}" alt="" /><span class="tag img-badge">Nova</span></div>`,
    );
    $('[data-images]').innerHTML = saved.concat(fresh).join('');
  }

  $('[data-images]').addEventListener('click', (e) => {
    const remove = e.target.closest('[data-remove]');
    const cover = e.target.closest('[data-cover]');
    if (remove) images = images.filter((_, i) => i !== Number(remove.dataset.remove));
    if (cover) {
      const i = Number(cover.dataset.cover);
      images = [images[i], ...images.filter((_, j) => j !== i)];
    }
    renderImages();
  });

  $('[data-add-image]').addEventListener('click', () => {
    const value = f.imageUrl.value.trim();
    if (!value) return;
    images.push(value);
    f.imageUrl.value = '';
    renderImages();
  });

  f.newImages.addEventListener('change', () => {
    previews.forEach((p) => URL.revokeObjectURL(p));
    previews = [...f.newImages.files].map((file) => URL.createObjectURL(file));
    renderImages();
  });

  renderImages();
})(window.Carbox);

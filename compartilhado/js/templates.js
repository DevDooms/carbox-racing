// Templates de HTML reutilizados pela loja e pelo painel.
// Todos devolvem strings; todo texto vindo de dados passa por esc().
// Na Tray, cada template corresponde a um trecho (snippet) do tema.
(function (Carbox) {
  'use strict';
  const { esc, money, pixPrice, installment, discountPercent, formatCep, MAX_INSTALLMENTS, STATUS_LABEL } = Carbox.utils;

  const PLACEHOLDER = 'video/estrada.jpg'; // relativo às páginas da loja

  // ---------- produto ----------
  function productCard(p) {
    const off = discountPercent(p.price, p.compareAt);
    const moto = Carbox.catalog.motoLabel(p) || 'Universal';
    return `
      <a href="produto.html?slug=${encodeURIComponent(p.slug)}" class="card">
        <div class="card-media">
          <img src="${esc(p.images[0] || PLACEHOLDER)}" alt="${esc(p.name)}" loading="lazy" />
          ${p.tags[0] ? `<div class="card-tags"><span class="tag tag-red">${esc(p.tags[0])}</span></div>` : ''}
          ${off > 0 ? `<span class="tag tag-off">-${off}%</span>` : ''}
        </div>
        <div class="card-body">
          <span class="card-moto">${esc(moto)}</span>
          <h3 class="card-name">${esc(p.name)}</h3>
          <div class="card-price">
            ${off > 0 ? `<span class="price-old">${money(p.compareAt)}</span>` : ''}
            <span class="price">${money(p.price)}</span>
            <span class="price-pix">${money(pixPrice(p.price))} no PIX</span>
            <span class="price-inst">ou ${MAX_INSTALLMENTS}x de ${installment(p.price)} sem juros</span>
          </div>
        </div>
        <span class="card-go" aria-hidden="true">→</span>
      </a>`;
  }

  const productGrid = (products, columns = 4) =>
    `<div class="${columns === 3 ? 'grid grid-3' : 'grid'}">${products.map(productCard).join('')}</div>`;

  // ---------- navegação e estados ----------
  /** items: [{ label, href? }] — o último normalmente sem link. */
  const breadcrumbs = (items) =>
    items
      .map((c, i) => {
        const sep = i ? '<span aria-hidden="true">/</span>' : '';
        const label = c.href ? `<a href="${esc(c.href)}">${esc(c.label)}</a>` : `<span>${esc(c.label)}</span>`;
        return `<span class="crumb">${sep}${label}</span>`;
      })
      .join('');

  const emptyState = (title, text = '', actions = '') =>
    `<div class="empty"><h3>${esc(title)}</h3>${text ? `<p>${esc(text)}</p>` : ''}${actions ? `<div class="empty-actions">${actions}</div>` : ''}</div>`;

  /** Campo −/+ de quantidade; ligue com Carbox.ui.bindQuantity(). */
  const quantityInput = (value, attrs = '') => `
    <div class="qty" ${attrs}>
      <button type="button" data-qty="-1" aria-label="Diminuir quantidade">−</button>
      <input value="${value}" inputmode="numeric" aria-label="Quantidade" />
      <button type="button" data-qty="1" aria-label="Aumentar quantidade">+</button>
    </div>`;

  // ---------- pedido ----------
  const statusPill = (status) => `<span class="pill st-${status}">${STATUS_LABEL[status]}</span>`;

  /** Linhas de subtotal, descontos, frete e total. */
  const orderTotals = (o, discountLabel = 'Descontos') => `
    <div class="sum-row"><span>Subtotal</span><span>${money(o.subtotal)}</span></div>
    ${o.discount > 0 ? `<div class="sum-row disc"><span>${esc(discountLabel)}</span><span>−${money(o.discount)}</span></div>` : ''}
    <div class="sum-row"><span>Frete · ${esc(o.shippingService)}</span><span>${money(o.shipping)}</span></div>
    <div class="sum-total"><span>Total</span><b>${money(o.total)}</b></div>`;

  const addressLines = (a) =>
    `${esc(a.street)}, ${esc(a.number)}${a.complement ? ` · ${esc(a.complement)}` : ''}<br />` +
    `${esc(a.district)} · ${esc(a.city)}/${esc(a.state)} · CEP ${formatCep(a.cep)}`;

  const paymentLabel = (o) => (o.paymentMethod === 'pix' ? 'PIX' : 'Cartão / boleto');

  Carbox.templates = {
    productCard,
    productGrid,
    breadcrumbs,
    emptyState,
    quantityInput,
    statusPill,
    orderTotals,
    addressLines,
    paymentLabel,
  };
})(window.Carbox);

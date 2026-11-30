// Checkout do protótipo: máscaras, endereço pelo CEP, frete simulado, cupom e totais.
// Não cria pedido nem cobra: ao finalizar, mostra um pedido de exemplo.
(function (Carbox) {
  'use strict';
  const { $, $$, esc, money, pixPrice, installment, computeTotals, maskCep, maskPhone, maskDoc, onlyDigits, MAX_INSTALLMENTS } =
    Carbox.utils;
  const { cart, shipping, templates } = Carbox;

  const form = $('[data-checkout]');
  const lines = cart.lines();

  if (!lines.length) {
    form.hidden = true;
    $('[data-empty]').hidden = false;
    $('[data-empty]').innerHTML = templates.emptyState(
      'Carrinho vazio',
      '',
      '<a class="btn btn-red" href="catalogo.html">Ver catálogo</a>',
    );
    return;
  }

  const state = { quotes: null, shipId: '', coupon: null, quoteKey: '' };
  const subtotal = cart.subtotal();
  const shipItems = lines.map((l) => ({ weightGrams: l.weightGrams || 4000, qty: l.qty }));
  const payment = () => form.elements.payment.value;
  const selectedShip = () => (state.quotes || []).find((q) => q.id === state.shipId) || null;

  // ---------- máscaras ----------
  const MASKS = { cep: maskCep, phone: maskPhone, doc: maskDoc, upper: (v) => v.toUpperCase() };
  $$('[data-mask]', form).forEach((input) => {
    input.addEventListener('input', () => (input.value = MASKS[input.dataset.mask](input.value)));
  });

  // ---------- itens ----------
  $('[data-mini-items]').innerHTML = lines
    .map(
      (l) => `
      <div class="mini-item">
        <div class="thumb">${l.image ? `<img src="${esc(l.image)}" alt="" />` : ''}<em>${l.qty}</em></div>
        <div>${esc(l.name)}<small>${esc(l.moto)}${l.option ? ` · ${esc(l.option)}` : ''}</small></div>
        <span>${money(l.unitPrice * l.qty)}</span>
      </div>`,
    )
    .join('');

  // ---------- totais ----------
  function renderTotals() {
    const ship = selectedShip();
    const t = computeTotals({
      subtotal,
      couponPercent: state.coupon ? state.coupon.percent : 0,
      payment: payment(),
      shipping: ship ? ship.price : 0,
    });

    $('[data-subtotal]').textContent = money(subtotal);
    $('[data-row-coupon]').hidden = !t.couponDiscount;
    $('[data-coupon-label]').textContent = state.coupon ? `Cupom ${state.coupon.code}` : '';
    $('[data-coupon-value]').textContent = `−${money(t.couponDiscount)}`;
    $('[data-row-pix]').hidden = !t.pixDiscount;
    $('[data-pix-value]').textContent = `−${money(t.pixDiscount)}`;
    $('[data-shipping]').textContent = ship ? money(ship.price) : '—';
    $('[data-total]').textContent = money(t.total);
    $('[data-installments]').hidden = payment() !== 'cartao';
    $('[data-installments]').textContent = `ou ${MAX_INSTALLMENTS}x de ${installment(t.total)} sem juros`;

    $('[data-pay-pix]').textContent = money(pixPrice(t.afterCoupon));
    $('[data-pay-card]').textContent = money(t.afterCoupon);
    $('[data-pay-card-hint]').textContent = `Em até ${MAX_INSTALLMENTS}x sem juros de ${installment(t.afterCoupon)}`;

    const submit = $('[data-submit]');
    submit.disabled = !ship;
    submit.textContent = payment() === 'pix' ? 'Pagar com PIX' : 'Ir para o pagamento';
  }

  // ---------- frete e endereço pelo CEP ----------
  function renderQuotes() {
    const box = $('[data-ship-options]');
    box.hidden = !state.quotes;
    $('[data-ship-hint]').hidden = !!state.quotes || !$('[data-ship-error]').hidden;
    if (!state.quotes) return;
    box.innerHTML =
      '<span class="mono muted">Opções de frete</span>' +
      state.quotes
        .map(
          (q) => `
          <label class="radio-card">
            <input type="radio" name="ship" value="${q.id}" ${q.id === state.shipId ? 'checked' : ''} />
            <b>${q.company} ${q.name}</b>
            <small>Entrega em ${q.days} dias úteis após a fabricação/postagem</small>
            <span class="val">${money(q.price)}</span>
          </label>`,
        )
        .join('');
  }

  async function onCepChange() {
    const cep = onlyDigits(form.elements.cep.value);
    const error = $('[data-ship-error]');
    if (cep.length !== 8) {
      state.quotes = null;
      state.quoteKey = '';
      renderQuotes();
      renderTotals();
      return;
    }
    if (cep === state.quoteKey) return;
    state.quoteKey = cep;
    error.hidden = true;

    // endereço: não sobrescreve rua/bairro que o cliente já digitou
    shipping
      .lookupCep(cep)
      .then((a) => {
        if (!a || state.quoteKey !== cep) return;
        const f = form.elements;
        if (!f.street.value) f.street.value = a.street;
        if (!f.district.value) f.district.value = a.district;
        if (a.city) f.city.value = a.city;
        if (a.state) f.state.value = a.state;
      })
      .catch(() => {});

    try {
      const quotes = await shipping.quoteShipping(cep, shipItems);
      if (state.quoteKey !== cep) return; // o CEP mudou enquanto cotava
      state.quotes = quotes;
      if (!quotes.some((q) => q.id === state.shipId)) state.shipId = quotes[0] ? quotes[0].id : '';
    } catch (err) {
      state.quotes = null;
      error.textContent = err.message;
      error.hidden = false;
    }
    renderQuotes();
    renderTotals();
  }

  form.elements.cep.addEventListener('input', onCepChange);
  form.addEventListener('change', (e) => {
    if (e.target.name === 'ship') state.shipId = e.target.value;
    if (e.target.name === 'ship' || e.target.name === 'payment') renderTotals();
  });

  // ---------- cupom ----------
  $('[data-apply-coupon]').addEventListener('click', () => {
    const found = Carbox.orders.findActiveCoupon(form.elements.coupon.value);
    state.coupon = found ? { code: found.code, percent: found.percent } : null;
    const msg = $('[data-coupon-msg]');
    msg.hidden = false;
    msg.className = found ? 'alert alert-ok' : 'alert';
    msg.textContent = found ? `Cupom ${found.code} aplicado: ${found.percent}% off` : 'Cupom inválido';
    renderTotals();
  });

  // ---------- finalizar (simulado) ----------
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const error = $('[data-error]');
    error.hidden = true;
    const invalid = $$('input[required]', form).find((i) => !i.value.trim() || !i.checkValidity());
    if (invalid || !selectedShip()) {
      error.textContent = invalid ? 'Preencha todos os campos obrigatórios.' : 'Informe o CEP e escolha o frete.';
      error.hidden = false;
      (invalid || form.elements.cep).focus();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const submit = $('[data-submit]');
    submit.disabled = true;
    submit.textContent = 'Processando…';
    setTimeout(() => {
      cart.clear();
      location.href = `pedido.html?codigo=${Carbox.data.DEMO_ORDER_CODE}&novo=1`;
    }, 700);
  });

  renderTotals();
})(window.Carbox);

// Página do carrinho: lista os itens, permite mudar quantidade e remover, e mostra o resumo.
(function (Carbox) {
  'use strict';
  const { $, esc, money, pixPrice, installment, pad2, MAX_INSTALLMENTS } = Carbox.utils;
  const { cart, ui, templates } = Carbox;

  function lineHtml(line, i) {
    const href = `produto.html?slug=${encodeURIComponent(line.slug)}`;
    return `
      <div class="cart-item" data-index="${i}">
        <a href="${href}" class="thumb">${line.image ? `<img src="${esc(line.image)}" alt="" />` : ''}</a>
        <div>
          <span class="card-moto">${esc(line.moto)}</span>
          <h3><a href="${href}">${esc(line.name)}</a></h3>
          ${line.option ? `<div class="opt-line">Ponteira: ${esc(line.option)}</div>` : ''}
          <div class="opt-line">${money(line.unitPrice)} cada</div>
        </div>
        <div class="right">
          <b class="price price-md">${money(line.unitPrice * line.qty)}</b>
          ${templates.quantityInput(line.qty)}
          <button type="button" class="link-btn" data-remove>Remover</button>
        </div>
      </div>`;
  }

  function render() {
    const lines = cart.lines();
    const subtotal = cart.subtotal();
    $('[data-count]').textContent = `${pad2(lines.length)} ${lines.length === 1 ? 'item' : 'itens'}`;
    $('[data-cart]').hidden = !lines.length;
    $('[data-empty]').hidden = !!lines.length;
    if (!lines.length) {
      $('[data-empty]').innerHTML = templates.emptyState(
        'Carrinho vazio',
        'Encontre o escapamento certo para a sua moto.',
        '<a class="btn btn-red" href="catalogo.html">Ver catálogo</a>',
      );
      return;
    }
    $('[data-lines]').innerHTML = lines.map(lineHtml).join('');
    $('[data-lines]')
      .querySelectorAll('.cart-item')
      .forEach((row) => {
        const index = Number(row.dataset.index);
        ui.bindQuantity($('.qty', row), (qty) => cart.setQty(index, qty));
        $('[data-remove]', row).addEventListener('click', () => cart.remove(index));
      });
    $('[data-subtotal]').textContent = money(subtotal);
    $('[data-total]').textContent = money(subtotal);
    $('[data-note]').textContent = `${money(pixPrice(subtotal))} no PIX · ou ${MAX_INSTALLMENTS}x de ${installment(subtotal)}`;
  }

  cart.subscribe(render);
})(window.Carbox);

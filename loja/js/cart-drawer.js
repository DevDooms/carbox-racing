// Carrinho lateral. Substitui a antiga página carrinho.html: na Tray, a página do carrinho e o
// checkout são da plataforma (só mudam de cor pelo painel), então o visual da Carbox na hora
// da compra fica neste painel. Segue o componente "Carrinho lateral" da Tray:
// https://partners.tray.com.br/themes/construindo-seu-template/referencias/componentes/carrinho-lateral
//
// Na Tray: o HTML vira o snippet elements/snippets/cart.html, os itens vêm de /web_api/cart/
// (sessão no atributo data-session do <html>) e "Finalizar compra" usa {{ links.cart }}.
// No protótipo: os itens vêm do carrinho salvo no navegador (compartilhado/js/cart.js).
(function (Carbox) {
  'use strict';
  const { $, esc, money, pixPrice, installment, MAX_INSTALLMENTS } = Carbox.utils;
  const { TRAY } = Carbox.site;
  const { cart, ui, templates } = Carbox;
  const { icon } = Carbox.icons;

  document.body.insertAdjacentHTML(
    'beforeend',
    `
    <div class="shadow-cart" data-cart-close hidden></div>
    <aside class="cart-sidebar" role="dialog" aria-modal="true" aria-labelledby="cart-title" hidden>
      <div class="cart-head">
        <h3 id="cart-title">Carrinho <span class="mono muted" data-cart-count></span></h3>
        <button type="button" class="cart-close" data-cart-close aria-label="Fechar carrinho">${icon('close', 20)}</button>
      </div>
      <div class="content-cart" data-cart-lines></div>
      <div class="footer-cart" data-cart-footer>
        <div class="sum-total"><span>Subtotal</span><b data-cart-subtotal></b></div>
        <p class="cart-note" data-cart-note></p>
        <a class="btn btn-red btn-block" href="${TRAY.checkout}" data-checkout>Finalizar compra</a>
        <p class="cart-hint">Frete, cupom e pagamento são escolhidos no checkout seguro da Tray.</p>
        <button type="button" class="link-btn" data-cart-close>Continuar comprando</button>
      </div>
    </aside>`,
  );

  const panel = $('.cart-sidebar');
  const shadow = $('.shadow-cart');
  let opener = null;

  function lineHtml(line, i) {
    const href = `produto.html?slug=${encodeURIComponent(line.slug)}`;
    return `
      <div class="cart-line" data-index="${i}">
        <a href="${href}" class="thumb">${line.image ? `<img src="${esc(line.image)}" alt="" />` : ''}</a>
        <div class="cart-line-body">
          <span class="card-moto">${esc(line.moto)}</span>
          <a class="cart-line-name" href="${href}">${esc(line.name)}</a>
          ${line.option ? `<span class="opt-line">Ponteira: ${esc(line.option)}</span>` : ''}
          <div class="cart-line-row">
            ${templates.quantityInput(line.qty)}
            <b class="price">${money(line.unitPrice * line.qty)}</b>
          </div>
          <button type="button" class="link-btn" data-remove>Remover</button>
        </div>
      </div>`;
  }

  function render() {
    const lines = cart.lines();
    const subtotal = cart.subtotal();
    const count = cart.count();
    $('[data-cart-count]', panel).textContent = count ? `(${count})` : '';
    $('[data-cart-footer]', panel).hidden = !lines.length;
    const list = $('[data-cart-lines]', panel);
    if (!lines.length) {
      list.innerHTML = `
        <div class="cart-empty">
          ${icon('cart', 40, 1.4)}
          <b>Seu carrinho está vazio</b>
          <span>Encontre o escapamento certo para a sua moto.</span>
          <a class="btn btn-red" href="catalogo.html">Ver catálogo</a>
        </div>`;
      return;
    }
    list.innerHTML = lines.map(lineHtml).join('');
    list.querySelectorAll('.cart-line').forEach((row) => {
      const index = Number(row.dataset.index);
      ui.bindQuantity($('.qty', row), (qty) => cart.setQty(index, qty));
      $('[data-remove]', row).addEventListener('click', () => cart.remove(index));
    });
    $('[data-cart-subtotal]', panel).textContent = money(subtotal);
    $('[data-cart-note]', panel).textContent =
      `${money(pixPrice(subtotal))} no PIX · ou ${MAX_INSTALLMENTS}x de ${installment(subtotal)} sem juros`;
  }

  function open() {
    if (!panel.hidden) return;
    opener = document.activeElement;
    shadow.hidden = false;
    panel.hidden = false;
    document.documentElement.classList.add('cart-open');
    requestAnimationFrame(() => {
      panel.classList.add('active');
      shadow.classList.add('active');
      $('.cart-close', panel).focus();
    });
  }

  function close() {
    if (panel.hidden) return;
    panel.classList.remove('active');
    shadow.classList.remove('active');
    document.documentElement.classList.remove('cart-open');
    setTimeout(() => {
      panel.hidden = true;
      shadow.hidden = true;
    }, 300);
    if (opener) opener.focus();
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('.cart-toggle')) open();
    else if (e.target.closest('[data-cart-close]')) close();
  });
  document.addEventListener('keydown', (e) => e.key === 'Escape' && close());

  // Protótipo: os itens estão só no navegador, então não leva para o checkout de verdade.
  $('[data-checkout]', panel).addEventListener('click', (e) => {
    e.preventDefault();
    ui.toast('Protótipo: na loja, este botão abre o checkout da Tray (frete, cupom e pagamento).');
  });

  cart.subscribe(render);
  Carbox.cartDrawer = { open, close };
})(window.Carbox);

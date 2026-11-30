// Topo e rodapé da loja, montados em #site-header e #site-footer em todas as páginas.
// Na Tray, isto vira os arquivos de cabeçalho e rodapé do tema.
(function (Carbox) {
  'use strict';
  const { esc } = Carbox.utils;
  const { SITE, whatsappLink } = Carbox.site;
  const { icon, hydrateIcons } = Carbox.icons;

  const TICKER = [
    '5% OFF no PIX',
    'Até 6x sem juros',
    'Fabricação própria desde 1979',
    'Envio para todo o Brasil',
    'Inox · Titânio · Carbono legítimo',
    'Garantia de 90 dias',
  ];

  function header() {
    const brands = Carbox.catalog.getBrandsWithModels();
    const tickerItems = TICKER.map((t) => `<em>${t}</em>`).join('');
    return `
      <div class="ticker" aria-label="Vantagens da loja">
        <div class="ticker-track">
          <span>${tickerItems}</span><span aria-hidden="true">${tickerItems}</span>
        </div>
      </div>
      <header class="header">
        <div class="container header-row">
          <a href="index.html" class="logo" aria-label="${SITE.name}, página inicial">
            <img src="${SITE.logo}" alt="${SITE.name}" />
          </a>
          <form class="search" action="catalogo.html" role="search">
            ${icon('search', 18)}
            <input name="q" placeholder="Busque por moto, modelo ou escapamento" aria-label="Buscar produtos" />
            <kbd>ENTER</kbd>
          </form>
          <div class="header-actions">
            <a href="rastreio.html" class="hbtn">${icon('truck')}<span class="lbl">Meu pedido</span></a>
            <a href="carrinho.html" class="hbtn" data-cart-button>
              ${icon('cart')}<span class="count" hidden></span><span class="lbl">Carrinho</span>
            </a>
          </div>
        </div>
        <nav class="nav" aria-label="Marcas">
          <div class="container nav-row">
            <a class="nav-link hot" href="catalogo.html?ordem=novos">Lançamentos</a>
            <span class="nav-sep"></span>
            ${brands.map((b) => `<a class="nav-link" href="catalogo.html?marca=${b.slug}">${esc(b.name)}</a>`).join('')}
            <span class="nav-sep"></span>
            <a class="nav-link" href="catalogo.html?tipo=acessorio">Acessórios</a>
          </div>
        </nav>
      </header>`;
  }

  function footer() {
    const brands = Carbox.catalog.getBrandsWithModels().slice(0, 6);
    const ext = 'target="_blank" rel="noreferrer"';
    return `
      <footer class="footer">
        <div class="container">
          <div class="footer-mega" aria-hidden="true">${SITE.name}</div>
          <div class="footer-grid">
            <div>
              <h4>Fábrica</h4>
              <p class="footer-about">Escapamentos e peças de alta performance em inox, titânio e fibra de carbono legítima. Indústria brasileira desde 1979.</p>
              <p class="footer-address">${SITE.address}</p>
            </div>
            <div>
              <h4>Marcas</h4>
              <ul>${brands.map((b) => `<li><a href="catalogo.html?marca=${b.slug}">${esc(b.name)}</a></li>`).join('')}</ul>
            </div>
            <div>
              <h4>Ajuda</h4>
              <ul>
                <li><a href="rastreio.html">Acompanhar pedido</a></li>
                <li><a href="catalogo.html">Catálogo completo</a></li>
                <li><a href="${whatsappLink()}" ${ext}>Falar com um técnico</a></li>
                <li>Troca fácil em 30 dias</li>
                <li>Garantia de 90 dias</li>
              </ul>
            </div>
            <div>
              <h4>Contato</h4>
              <ul>
                <li><a href="${whatsappLink()}" ${ext}>WhatsApp ${SITE.whatsappLabel}</a></li>
                <li>${SITE.phone}</li>
                <li><a href="mailto:${SITE.email}">${SITE.email}</a></li>
                <li class="muted">${SITE.hours}</li>
                <li class="footer-social">
                  <a href="${SITE.social.instagram}" ${ext}>Instagram</a>
                  <a href="${SITE.social.youtube}" ${ext}>YouTube</a>
                  <a href="${SITE.social.facebook}" ${ext}>Facebook</a>
                </li>
              </ul>
            </div>
          </div>
          <div class="footer-bottom">
            <span>© ${new Date().getFullYear()} ${SITE.name} · Todos os direitos reservados</span>
            <div class="pay">${SITE.paymentBadges.map((p) => `<span>${p}</span>`).join('')}</div>
          </div>
        </div>
      </footer>`;
  }

  function updateCartCount() {
    const count = Carbox.cart.count();
    document.querySelectorAll('[data-cart-button]').forEach((btn) => {
      const badge = btn.querySelector('.count');
      badge.textContent = count;
      badge.hidden = count === 0;
      btn.setAttribute('aria-label', `Carrinho, ${count} ${count === 1 ? 'item' : 'itens'}`);
    });
  }

  function init() {
    const h = document.getElementById('site-header');
    const f = document.getElementById('site-footer');
    if (h) h.innerHTML = header();
    if (f) f.innerHTML = footer();
    Carbox.cart.subscribe(updateCartCount);
    hydrateIcons();
    Carbox.ui.initReveal();
  }

  init();
})(window.Carbox);

// Topo e rodapé da loja, montados em #site-header e #site-footer em todas as páginas.
// Na Tray, isto vira os arquivos de cabeçalho e rodapé do tema.
(function (Carbox) {
  'use strict';
  const { esc } = Carbox.utils;
  const { SITE, TRAY, whatsappLink } = Carbox.site;
  const { icon, brandIcon, hydrateIcons } = Carbox.icons;
  const PAY_IMG = 'img/pagamento/';

  const TICKER = [
    '5% OFF no PIX',
    'Até 6x sem juros',
    'Fabricação própria desde 1979',
    'Envio para todo o Brasil',
    'Inox · Titânio · Carbono legítimo',
    'Garantia de 90 dias',
  ];

  function header() {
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
            <!--
              Conta do cliente. Na Tray, a plataforma mostra um bloco ou outro pelo atributo
              data-logged-user (com a classe tray-hide) e preenche data-customer="name".
              No protótipo aparece sempre o estado "não logado".
            -->
            <div class="account" data-logged-user="false">
              <a href="${TRAY.login}" class="hbtn">${icon('user')}<span class="lbl">Entrar</span></a>
              <a href="${TRAY.signUp}" class="account-sub">ou cadastre-se</a>
            </div>
            <div class="account" data-logged-user="true">
              <a href="${TRAY.account}" class="hbtn">${icon('user')}<span class="lbl">Olá, <span data-customer="name"></span></span></a>
              <a href="${TRAY.logout}" class="account-sub">Sair</a>
            </div>
            <a href="${TRAY.account}" class="hbtn">${icon('truck')}<span class="lbl">Meus pedidos</span></a>
            <button type="button" class="hbtn cart-toggle" data-cart-button aria-haspopup="dialog">
              ${icon('cart')}<span class="count" hidden></span><span class="lbl">Carrinho</span>
            </button>
          </div>
        </div>
      </header>`;
  }

  function footer() {
    const brands = Carbox.catalog.getBrandsWithModels().slice(0, 6);
    const categories = Carbox.catalog.getCategories();
    const ext = 'target="_blank" rel="noreferrer"';
    const tel = (label) => `tel:+55${label.replace(/\D/g, '')}`;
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
            <details class="footer-fold" open>
              <summary><h4>Marcas</h4></summary>
              <ul>${brands.map((b) => `<li><a href="catalogo.html?marca=${b.slug}">${esc(b.name)}</a></li>`).join('')}</ul>
            </details>
            <details class="footer-fold" open>
              <summary><h4>Mais categorias</h4></summary>
              <ul>${categories.map((c) => `<li><a href="${c.href}">${esc(c.name)}</a></li>`).join('')}</ul>
            </details>
            <details class="footer-fold" open>
              <summary><h4>Ajuda</h4></summary>
              <ul>
                <li><a href="${TRAY.account}">Meus pedidos e rastreio</a></li>
                <li><a href="${TRAY.account}">Minha conta</a></li>
                <li><a href="ajuda.html">Não achou o que queria?</a></li>
                <li><a href="${whatsappLink()}" ${ext}>Falar com um técnico</a></li>
                <li><a href="${TRAY.contact}">Fale conosco</a></li>
              </ul>
            </details>
            <div>
              <h4>Contato</h4>
              <a class="footer-wa" href="${whatsappLink()}" ${ext}>
                ${brandIcon('whatsapp', 22)}
                <span><small>WhatsApp</small>${SITE.whatsappLabel}</span>
              </a>
              <ul>
                <li><a href="${tel(SITE.phone)}">${SITE.phone}</a> · <a href="${tel(SITE.phone2)}">${SITE.phone2}</a></li>
                <li><a href="mailto:${SITE.email}">${SITE.email}</a></li>
                <li class="muted">${SITE.hours}</li>
              </ul>
              <div class="footer-social" aria-label="Redes sociais">
                ${SITE.social
                  .map((s) => `<a href="${s.url}" ${ext} aria-label="${s.label}" title="${s.label}">${brandIcon(s.key, 18)}</a>`)
                  .join('')}
              </div>
            </div>
          </div>
          <nav class="footer-links" aria-label="Informações da loja">
            ${TRAY.pages.map((pg) => `<a href="${pg.url}">${pg.label}</a>`).join('')}
          </nav>
          <div class="footer-bottom">
            <span>© ${new Date().getFullYear()} ${SITE.name} · Todos os direitos reservados</span>
            <div class="pay" aria-label="Formas de pagamento">
              ${SITE.payments.map((p) => `<img src="${PAY_IMG}${p.icon}" alt="${p.name}" title="${p.name}" width="38" height="24" />`).join('')}
            </div>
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

  /** Rodapé: no celular as colunas de links começam fechadas (sanfona); no computador, abertas. */
  function initFooterFolds() {
    const mobile = window.matchMedia('(max-width: 640px)');
    const sync = () => document.querySelectorAll('.footer-fold').forEach((d) => (d.open = !mobile.matches));
    sync();
    mobile.addEventListener('change', sync);
  }

  /** Links fixos no HTML que apontam para páginas da Tray: <a data-tray="account">. */
  function hydrateTrayLinks() {
    document.querySelectorAll('a[data-tray]').forEach((a) => {
      if (TRAY[a.dataset.tray]) a.href = TRAY[a.dataset.tray];
    });
  }

  function init() {
    const h = document.getElementById('site-header');
    const f = document.getElementById('site-footer');
    if (h) h.innerHTML = header();
    if (f) f.innerHTML = footer();
    initFooterFolds();
    hydrateTrayLinks();
    Carbox.cart.subscribe(updateCartCount);
    hydrateIcons();
    Carbox.ui.initReveal();
  }

  init();
})(window.Carbox);

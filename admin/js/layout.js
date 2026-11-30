// Barra lateral e aviso do painel, montados em #admin-sidebar em todas as páginas do admin.
(function (Carbox) {
  'use strict';
  const { SITE } = Carbox.site;
  const { icon, hydrateIcons } = Carbox.icons;

  const LINKS = [
    { href: 'index.html', label: 'Visão geral', icon: 'home', match: ['index.html', ''] },
    { href: 'pedidos.html', label: 'Pedidos', icon: 'orders', match: ['pedidos.html', 'pedido.html'] },
    { href: 'produtos.html', label: 'Produtos', icon: 'box', match: ['produtos.html', 'produto.html'] },
    { href: 'marcas.html', label: 'Marcas e modelos', icon: 'list', match: ['marcas.html'] },
    { href: 'cupons.html', label: 'Cupons', icon: 'ticket', match: ['cupons.html'] },
  ];

  function sidebar() {
    const page = location.pathname.split('/').pop();
    const toShip = Carbox.orders.listOrders().filter((o) => o.status === 'pago').length;
    const links = LINKS.map((l) => {
      const active = l.match.includes(page);
      const badge = l.href === 'pedidos.html' && toShip ? `<span class="badge-n" title="Pagos aguardando produção">${toShip}</span>` : '';
      return `<a href="${l.href}" class="adm-link${active ? ' on' : ''}"${active ? ' aria-current="page"' : ''}>${icon(l.icon, 18)}${l.label}${badge}</a>`;
    }).join('');
    return `
      <a href="index.html" class="logo"><img src="${SITE.logo}" alt="${SITE.name}" /><span>PAINEL</span></a>
      <nav class="adm-nav" aria-label="Painel">${links}</nav>
      <div class="bottom">
        <a class="adm-link" href="../loja/index.html" target="_blank">Ver loja ↗</a>
        <a class="adm-link" href="login.html">Sair</a>
      </div>`;
  }

  const NOTICE = 'Protótipo de design · dados de exemplo. Pedidos e produtos virão da Tray.';

  const side = document.getElementById('admin-sidebar');
  if (side) side.innerHTML = sidebar();
  const main = document.querySelector('.adm-main');
  if (main) main.insertAdjacentHTML('afterbegin', `<p class="alert alert-info adm-notice">${NOTICE}</p>`);
  hydrateIcons();
  Carbox.ui.initDemoForms();
})(window.Carbox);

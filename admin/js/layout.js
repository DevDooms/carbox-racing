// Barra lateral e aviso do painel, montados em #admin-sidebar em todas as páginas do admin.
(function (Carbox) {
  'use strict';
  const { SITE } = Carbox.site;
  const { icon, hydrateIcons } = Carbox.icons;
  const { inProduction, productionInfo, resetDemo } = Carbox.adminData;

  // Agrupado como no painel da Tray, com a Produção (que a Tray não tem) logo depois de Pedidos.
  const GROUPS = [
    { links: [{ href: 'index.html', label: 'Visão geral', icon: 'home', match: ['index.html', ''] }] },
    {
      title: 'Vendas',
      links: [
        { href: 'pedidos.html', label: 'Pedidos', icon: 'orders', match: ['pedidos.html', 'pedido.html'], badge: 'toStart' },
        { href: 'producao.html', label: 'Produção', icon: 'factory', match: ['producao.html'], badge: 'late' },
        { href: 'clientes.html', label: 'Clientes', icon: 'users', match: ['clientes.html', 'cliente.html'] },
      ],
    },
    {
      title: 'Catálogo',
      links: [
        { href: 'produtos.html', label: 'Produtos', icon: 'box', match: ['produtos.html', 'produto.html'] },
        { href: 'estoque.html', label: 'Preços e estoque', icon: 'stock', match: ['estoque.html'] },
        { href: 'categorias.html', label: 'Categorias', icon: 'layers', match: ['categorias.html'] },
        { href: 'marcas.html', label: 'Marcas e modelos', icon: 'list', match: ['marcas.html'] },
      ],
    },
    {
      title: 'Marketing',
      links: [
        { href: 'promocoes.html', label: 'Promoções e avisos', icon: 'bolt', match: ['promocoes.html'] },
        { href: 'cupons.html', label: 'Cupons', icon: 'ticket', match: ['cupons.html'] },
      ],
    },
    {
      title: 'Loja',
      links: [
        { href: 'relatorios.html', label: 'Relatórios', icon: 'chart', match: ['relatorios.html'] },
        { href: 'configuracoes.html', label: 'Configurações', icon: 'gear', match: ['configuracoes.html'] },
      ],
    },
  ];

  function badges() {
    const orders = Carbox.orders.listOrders();
    return {
      toStart: { n: orders.filter((o) => o.status === 'pago').length, title: 'Pagos aguardando início da produção' },
      late: { n: orders.filter((o) => inProduction(o) && productionInfo(o).late).length, title: 'Pedidos com prazo vencido' },
    };
  }

  function sidebar() {
    const page = location.pathname.split('/').pop();
    const counts = badges();
    const link = (l) => {
      const active = l.match.includes(page);
      const b = l.badge && counts[l.badge];
      const badge = b && b.n ? `<span class="badge-n" title="${b.title}">${b.n}</span>` : '';
      return `<a href="${l.href}" class="adm-link${active ? ' on' : ''}"${active ? ' aria-current="page"' : ''}>${icon(l.icon, 18)}${l.label}${badge}</a>`;
    };
    const groups = GROUPS.map((g) => `${g.title ? `<span class="adm-group">${g.title}</span>` : ''}${g.links.map(link).join('')}`).join('');
    return `
      <a href="index.html" class="logo"><img src="${SITE.logo}" alt="${SITE.name}" /><span>PAINEL</span></a>
      <nav class="adm-nav" aria-label="Painel">${groups}</nav>
      <div class="bottom">
        <a class="adm-link" href="../loja/index.html" target="_blank">Ver loja ↗</a>
        <button type="button" class="adm-link" data-reset-demo title="Desfaz as alterações feitas no protótipo">Resetar demonstração</button>
        <a class="adm-link" href="login.html">Sair</a>
      </div>`;
  }

  const NOTICE = 'Protótipo de design · dados de exemplo. Pedidos, produtos e clientes virão da API da Tray.';

  const side = document.getElementById('admin-sidebar');
  if (side) {
    side.innerHTML = sidebar();
    side.querySelector('[data-reset-demo]').addEventListener('click', () => {
      resetDemo();
      location.reload();
    });
  }
  const main = document.querySelector('.adm-main');
  if (main) main.insertAdjacentHTML('afterbegin', `<p class="alert alert-info adm-notice">${NOTICE}</p>`);
  hydrateIcons();
  Carbox.ui.initDemoForms();
})(window.Carbox);

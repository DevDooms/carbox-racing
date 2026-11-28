// Comportamento compartilhado do mockup: topo, rodapé, cards, carrinho e seletor de moto.
// Topo e rodapé são injetados por JS só para não repetir HTML entre as páginas;
// no tema Tray eles viram includes do layout.

const fmt = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const pix = v => v * 0.95; // 5% de desconto no PIX (política atual da loja)
const off = p => Math.round((1 - p.price / p.from) * 100);
const byId = id => PRODUCTS.find(p => p.id === id);
const qs = new URLSearchParams(location.search);

const ICON = {
  search: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>',
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg>',
  truck: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
  tool: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/></svg>',
  medal: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8"><circle cx="12" cy="14" r="6"/><path d="M8 3h8l-2 5h-4zM12 11v6M10 14h4"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" width="26" height="26"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  wa: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>'
};

/* ---------- Carrinho (localStorage, só para a demonstração) ---------- */
const Cart = {
  key: 'carbox-mock-cart',
  get() { try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch { return []; } },
  set(items) { try { localStorage.setItem(this.key, JSON.stringify(items)); } catch {} updateCartCount(); },
  add(id, material, qty = 1) {
    const items = this.get();
    const found = items.find(i => i.id === id && i.material === material);
    found ? found.qty += qty : items.push({ id, material, qty });
    this.set(items);
  },
  count() { return this.get().reduce((n, i) => n + i.qty, 0); }
};
function updateCartCount() {
  document.querySelectorAll('.cart-count').forEach(el => {
    const n = Cart.count();
    el.textContent = n;
    el.style.display = n ? '' : 'none';
  });
}

function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------- Topo e rodapé ---------- */
function renderHeader() {
  const el = document.getElementById('header');
  if (!el) return;
  el.outerHTML = `
  <div class="topbar"><b>5% OFF no PIX</b> · Parcele em até <b>6x sem juros</b> · Enviamos para todo o Brasil</div>
  <header class="header">
    <div class="container header-row">
      <button class="menu-toggle" aria-label="Abrir menu">${ICON.menu}</button>
      <a class="logo" href="index.html"><img src="${LOGO}" alt="Carbox Racing"></a>
      <form class="search" action="categoria.html">
        <input name="q" placeholder="Busque por moto, modelo ou produto (ex.: ZX-4R, ponteira)">
        <button aria-label="Buscar">${ICON.search.replace('<svg', '<svg width="16" height="16" stroke="#fff"')}</button>
      </form>
      <div class="header-actions">
        <a class="icon-btn" href="#">${ICON.user}<span class="label">Entrar</span></a>
        <a class="icon-btn" href="carrinho.html">${ICON.cart}<span class="cart-count">0</span><span class="label">Carrinho</span></a>
      </div>
    </div>
    <nav class="nav">
      <div class="container">
        <form class="search mobile-search" action="categoria.html">
          <input name="q" placeholder="Busque por moto ou produto">
          <button aria-label="Buscar">${ICON.search.replace('<svg', '<svg width="16" height="16" stroke="#fff"')}</button>
        </form>
        <ul>
          <li><a href="categoria.html?tipo=Full">Escapamento Full</a></li>
          <li><a href="categoria.html?tipo=Link%20%2B%20Ponteira">Link + Ponteira</a></li>
          <li><a href="categoria.html?tipo=Acess%C3%B3rios">Acessórios</a></li>
          <li><a href="categoria.html">Ponteiras para carro</a></li>
          <li><a href="categoria.html">Fibra de carbono</a></li>
          <li><a href="categoria.html">Motocross</a></li>
          <li><a href="categoria.html" class="hot">Super descontos</a></li>
          <li><a href="#">Rastrear pedido</a></li>
        </ul>
      </div>
    </nav>
  </header>`;
  document.querySelector('.menu-toggle').addEventListener('click', () => document.querySelector('.nav').classList.toggle('open'));
}

function renderFooter() {
  const el = document.getElementById('footer');
  if (!el) return;
  el.outerHTML = `
  <footer class="footer">
    <div class="container footer-grid">
      <div>
        <a class="logo" href="index.html"><img src="${LOGO}" alt="Carbox Racing"></a>
        <p>Fabricante de escapamentos esportivos, ponteiras e peças em alumínio, inox e fibra de carbono desde 1979.</p>
        <form class="newsletter" onsubmit="event.preventDefault();toast('Cadastro de demonstração')">
          <input type="email" placeholder="Seu e-mail para ofertas">
          <button class="btn btn-primary" style="height:44px">Quero</button>
        </form>
      </div>
      <div>
        <h4>Institucional</h4>
        <ul><li><a href="#">Sobre a Carbox</a></li><li><a href="#">Como comprar</a></li><li><a href="#">Envio e prazos</a></li><li><a href="#">Garantia</a></li><li><a href="#">Trocas e devoluções</a></li><li><a href="#">Depoimentos</a></li></ul>
      </div>
      <div>
        <h4>Atendimento</h4>
        <ul><li>(11) 4661-7176</li><li>(11) 4661-3542</li><li>WhatsApp (11) 94700-5123</li><li>atendimento@carboxracing.com.br</li><li>Seg a qui 8h–18h · Sex 8h–17h</li></ul>
      </div>
      <div>
        <h4>Pagamento</h4>
        <div class="payments"><span>PIX</span><span>VISA</span><span>MASTER</span><span>ELO</span><span>AMEX</span><span>BOLETO</span></div>
        <h4 style="margin-top:22px">Siga a Carbox</h4>
        <ul><li><a href="#">Instagram</a> · <a href="#">YouTube</a> · <a href="#">Facebook</a></li></ul>
      </div>
    </div>
    <div class="container footer-bottom">
      <span>Carbox Racing Indústria e Comércio LTDA EPP · CNPJ 73.023.350/0001-47 · Rua Pedro Christie, 95 · Centro · Embu-Guaçu/SP</span>
      <span>Plataforma Tray</span>
    </div>
  </footer>
  <a class="wa-float" href="#" aria-label="Falar no WhatsApp">${ICON.wa}</a>`;
}

/* ---------- Card de produto ---------- */
function cardHTML(p) {
  const tags = [`<span class="tag off">-${off(p)}%</span>`, ...p.tags.map(t => `<span class="tag">${t}</span>`)].join('');
  return `
  <a class="card" href="produto.html?id=${p.id}">
    <div class="card-img"><img loading="lazy" src="${p.images[0]}" alt="${p.name} ${p.moto}"></div>
    <div class="card-tags">${tags}</div>
    <div class="card-body">
      <div class="card-moto">${p.moto} · ${p.type}</div>
      <div class="card-name">${p.name}</div>
      <div class="card-price">
        <div class="price-from">${fmt(p.from)}</div>
        <div class="price">${fmt(p.price)}</div>
        <div class="installments">6x de ${fmt(p.price / 6)} sem juros</div>
        <div class="price-pix">${fmt(pix(p.price))} no PIX</div>
      </div>
    </div>
  </a>`;
}

/* ---------- Seletor "Encontre pela sua moto" ---------- */
function initFinder() {
  const f = document.querySelector('[data-finder]');
  if (!f) return;
  const brand = f.querySelector('[name=marca]');
  const model = f.querySelector('[name=modelo]');
  Object.keys(BRANDS).filter(b => BRANDS[b].models.length).forEach(b => brand.add(new Option(b, b)));
  brand.addEventListener('change', () => {
    model.innerHTML = '<option value="">Modelo</option>';
    (BRANDS[brand.value]?.models || []).forEach(m => model.add(new Option(m, m)));
    model.disabled = !brand.value;
  });
  f.addEventListener('submit', e => {
    e.preventDefault();
    if (!brand.value) { toast('Escolha a marca da sua moto'); return; }
    const p = new URLSearchParams({ marca: brand.value });
    if (model.value) p.set('modelo', model.value);
    location.href = 'categoria.html?' + p;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderHeader();
  renderFooter();
  updateCartCount();
  initFinder();
  document.querySelectorAll('[data-products]').forEach(el => {
    const ids = el.dataset.products.split(',');
    el.innerHTML = ids.map(byId).filter(Boolean).map(cardHTML).join('');
  });
});

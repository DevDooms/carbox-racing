// Promoções e avisos: promoção relâmpago da home, frete grátis e a faixa de avisos do topo.
// Formulários de demonstração; na Tray viram promoções agendadas, regra de frete e configuração do tema.
(function (Carbox) {
  'use strict';
  const { $, esc, money, discountPercent } = Carbox.utils;
  const { listProducts, motoLabel } = Carbox.catalog;
  const { thumb } = Carbox.adminTables;

  // ---------- promoção relâmpago (mesma regra da home: escapamentos com desconto) ----------
  const products = listProducts({}, { includeInactive: true }).filter((p) => p.type !== 'acessorio');
  $('[data-flash-rows]').innerHTML = products
    .map((p) => {
      const off = discountPercent(p.price, p.compareAt);
      return `
        <tr>
          <td><label class="check"><input type="checkbox" name="flash" value="${p.id}" ${off > 0 ? 'checked' : ''} aria-label="Incluir ${esc(p.name)}" /></label></td>
          <td class="cell-thumb">${thumb(p.images[0])}</td>
          <td><b>${esc(p.name)}</b><div class="cell-sub">${esc(motoLabel(p))}</div></td>
          <td class="num">${p.compareAt ? `<span class="strike muted">${money(p.compareAt)}</span> ` : ''}<b>${money(p.price)}</b></td>
          <td>${off > 0 ? `<span class="tag tag-red">−${off}%</span>` : '<span class="muted">—</span>'}</td>
        </tr>`;
    })
    .join('');

  // ---------- faixa de avisos do topo (hoje fixa no tema: loja/js/layout.js) ----------
  const TICKER = [
    '5% OFF no PIX',
    'Até 6x sem juros',
    'Fabricação própria desde 1979',
    'Envio para todo o Brasil',
    'Inox · Titânio · Carbono legítimo',
    'Garantia de 90 dias',
  ];
  const ticker = $('[data-ticker]');
  ticker.value = TICKER.join('\n');
  const preview = $('[data-ticker-preview]');
  const renderPreview = () => {
    preview.innerHTML = ticker.value
      .split('\n')
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => `<em>${esc(t)}</em>`)
      .join('');
  };
  ticker.addEventListener('input', renderPreview);
  renderPreview();
})(window.Carbox);

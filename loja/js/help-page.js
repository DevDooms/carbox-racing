// "Não achou o que queria?": pedido sob medida pelo WhatsApp e atalhos para a conta e o contato da Tray.
(function (Carbox) {
  'use strict';
  const { $, esc } = Carbox.utils;
  const { SITE, whatsappLink } = Carbox.site;

  const form = $('[data-custom-order]');
  const brands = Carbox.catalog.getBrandsWithModels();
  form.elements.marca.insertAdjacentHTML(
    'beforeend',
    [...brands.map((b) => b.name), 'Royal Enfield', 'Outra'].map((name) => `<option>${esc(name)}</option>`).join(''),
  );

  $('[data-help-contact]').textContent = `${SITE.phone} · ${SITE.email} · ${SITE.hours}`;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = form.elements;
    const text = [
      'Olá! Não achei o que queria no site e gostaria de um orçamento.',
      `Moto: ${f.marca.value} ${f.modelo.value.trim()}`,
      `Procuro: ${f.peca.value}`,
      f.detalhes.value.trim() && `Detalhes: ${f.detalhes.value.trim()}`,
    ]
      .filter(Boolean)
      .join('\n');
    window.open(whatsappLink(text), '_blank', 'noopener');
  });
})(window.Carbox);

// Marcas e modelos do painel (formulários de demonstração).
(function (Carbox) {
  'use strict';
  const { $, esc } = Carbox.utils;

  $('[data-brands]').innerHTML = Carbox.catalog
    .getBrandsWithModels()
    .map(
      (b) => `
      <section class="panel">
        <div class="panel-head">
          <h2>${esc(b.name)}</h2>
          <form data-demo-form><button class="link-btn" title="Excluir marca e seus modelos">Excluir</button></form>
        </div>
        <div class="panel-body model-list">
          ${b.models
            .map(
              (m) => `
              <div class="model-row">
                <span>${esc(m.name)}</span>
                <form data-demo-form><button class="link-btn">remover</button></form>
              </div>`,
            )
            .join('')}
          <form class="inline-form" data-demo-form>
            <input class="input input-sm" name="name" placeholder="Novo modelo" required aria-label="Novo modelo" />
            <button class="btn btn-sm">+</button>
          </form>
        </div>
      </section>`,
    )
    .join('');
})(window.Carbox);

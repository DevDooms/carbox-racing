// Consultas do catálogo (marcas, modelos e produtos) sobre os dados de exemplo.
// Ponto de troca: na integração com a Tray, estas funções passam a ler os dados da loja.
(function (Carbox) {
  'use strict';
  const { BRANDS, MODELS, CATEGORIES, PRODUCTS } = Carbox.data;
  const { normalize } = Carbox.utils;

  /** Produto com nomes da marca e do modelo da moto resolvidos. */
  function withMoto(p) {
    const model = MODELS.find((m) => m.id === p.modelId);
    const brand = model && BRANDS.find((b) => b.id === model.brandId);
    return {
      ...p,
      brandName: brand ? brand.name : null,
      brandSlug: brand ? brand.slug : null,
      modelName: model ? model.name : null,
      modelSlug: model ? model.slug : null,
    };
  }

  /** "Kawasaki ZX-4R" */
  const motoLabel = (p) => [p.brandName, p.modelName].filter(Boolean).join(' ');

  function getBrandsWithModels() {
    return [...BRANDS]
      .sort((a, b) => a.sort - b.sort)
      .map((b) => ({
        ...b,
        models: MODELS.filter((m) => m.brandId === b.id).sort((x, y) => x.name.localeCompare(y.name)),
      }));
  }

  /** Categorias extras (Motocross, Royal Enfield…) com o link do catálogo de cada uma. */
  const getCategories = () =>
    CATEGORIES.map((c) => ({ ...c, href: c.tipo ? `catalogo.html?tipo=${c.tipo}` : `catalogo.html?categoria=${c.slug}` }));

  const SORTERS = {
    menor: (a, b) => a.price - b.price,
    maior: (a, b) => b.price - a.price,
    novos: (a, b) => b.createdAt - a.createdAt,
  };
  const byFeatured = (a, b) => Number(b.featured) - Number(a.featured) || b.id - a.id;

  /** Filtros: { marca, modelo, tipo, categoria, q, ordem } (os mesmos nomes dos parâmetros da URL). */
  function listProducts(filters = {}, { includeInactive = false } = {}) {
    const { marca, modelo, tipo, categoria, q, ordem } = filters;
    const term = q ? normalize(q.trim()) : '';
    return PRODUCTS.map(withMoto)
      .filter((p) => includeInactive || p.active)
      .filter((p) => !marca || p.brandSlug === marca)
      .filter((p) => !modelo || p.modelSlug === modelo)
      .filter((p) => !tipo || p.type === tipo)
      .filter((p) => !categoria || (p.categories || []).includes(categoria))
      .filter((p) => !term || normalize(`${p.name} ${p.brandName || ''} ${p.modelName || ''} ${p.sku || ''}`).includes(term))
      .sort(SORTERS[ordem] || byFeatured);
  }

  function getProductBySlug(slug) {
    const p = PRODUCTS.find((x) => x.slug === slug && x.active);
    return p ? withMoto(p) : null;
  }

  function getProductById(id) {
    const p = PRODUCTS.find((x) => x.id === id);
    return p ? withMoto(p) : null;
  }

  /** Mesma moto primeiro, depois mesma marca, depois o resto. */
  function getRelatedProducts(p, limit = 4) {
    const rank = (x) => (x.modelId === p.modelId ? 0 : x.brandSlug === p.brandSlug ? 1 : 2);
    return listProducts()
      .filter((x) => x.id !== p.id)
      .sort((a, b) => rank(a) - rank(b))
      .slice(0, limit);
  }

  Carbox.catalog = { motoLabel, getBrandsWithModels, getCategories, listProducts, getProductBySlug, getProductById, getRelatedProducts };
})(window.Carbox);

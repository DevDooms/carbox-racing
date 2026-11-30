// Utilitários compartilhados: regras da loja, formatação, máscaras, cálculo de totais e atalhos de DOM.
// Primeiro script carregado em todas as páginas: cria o namespace global `Carbox`.
window.Carbox = window.Carbox || {};

(function (Carbox) {
  'use strict';

  // ---------- regras da loja ----------
  const PIX_DISCOUNT = 0.05; // 5% à vista no PIX
  const MAX_INSTALLMENTS = 6; // parcelas sem juros
  const MAX_QTY = 20; // máximo de uma mesma peça no carrinho

  const TYPE_LABEL = { full: 'Full', link: 'Link + Ponteira', acessorio: 'Acessório' };

  const STATUS_LABEL = {
    aguardando_pagamento: 'Aguardando pagamento',
    pago: 'Pago',
    em_producao: 'Em produção',
    enviado: 'Enviado',
    entregue: 'Entregue',
    cancelado: 'Cancelado',
  };
  const ORDER_STATUSES = Object.keys(STATUS_LABEL);
  /** Etapas da linha do tempo do pedido (cancelado fica de fora). */
  const ORDER_FLOW = ['aguardando_pagamento', 'pago', 'em_producao', 'enviado', 'entregue'];

  // ---------- formatação ----------
  const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  /** Centavos → "R$ 1.234,56" */
  const money = (cents) => brl.format(cents / 100);
  const pixPrice = (cents) => Math.round(cents * (1 - PIX_DISCOUNT));
  const installment = (cents) => money(Math.ceil(cents / MAX_INSTALLMENTS));
  const discountPercent = (price, compareAt) => (compareAt && compareAt > price ? Math.round((1 - price / compareAt) * 100) : 0);
  const formatDateTime = (d) => `${d.toLocaleDateString('pt-BR')} ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
  const pad2 = (n) => String(n).padStart(2, '0');

  const normalize = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const slugify = (s) =>
    normalize(s)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

  // ---------- máscaras ----------
  const onlyDigits = (s) => String(s).replace(/\D/g, '');
  function maskCep(v) {
    const d = onlyDigits(v).slice(0, 8);
    return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
  }
  function maskPhone(v) {
    const d = onlyDigits(v).slice(0, 11);
    if (d.length <= 2) return d;
    if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
  }
  /** CPF (até 11 dígitos) ou CNPJ (12 a 14). */
  function maskDoc(v) {
    const d = onlyDigits(v).slice(0, 14);
    if (d.length <= 11) {
      return d
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    }
    return d
      .replace(/(\d{2})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1/$2')
      .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
  }
  const formatCep = (d) => d.replace(/(\d{5})(\d{3})/, '$1-$2');
  const formatPhone = (d) => d.replace(/(\d{2})(\d{4,5})(\d{4})/, '($1) $2-$3');

  // ---------- totais ----------
  /** Cupom incide só nos produtos; o PIX incide sobre o valor já com cupom; o frete entra por último. */
  function computeTotals({ subtotal, couponPercent = 0, payment, shipping = 0 }) {
    const couponDiscount = Math.round((subtotal * couponPercent) / 100);
    const afterCoupon = subtotal - couponDiscount;
    const pixDiscount = payment === 'pix' ? afterCoupon - pixPrice(afterCoupon) : 0;
    return { couponDiscount, afterCoupon, pixDiscount, total: afterCoupon - pixDiscount + shipping };
  }

  /** Classe CSS da amostra de cada material de ponteira. */
  function materialClass(name) {
    const n = name.toLowerCase();
    if (n.includes('carbono')) return 'm-carbon';
    if (n.includes('degrad')) return 'm-ti';
    if (n.includes('tit')) return 'm-tin';
    return 'm-inox';
  }

  // ---------- DOM ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /** Escapa texto para inserir com innerHTML com segurança. */
  const esc = (v) =>
    String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  /** Parâmetros da URL atual como objeto simples. */
  const params = () => Object.fromEntries(new URLSearchParams(location.search));

  /** Monta "pagina.html?a=1&b=2" ignorando valores vazios. */
  function url(path, query = {}) {
    const q = new URLSearchParams();
    Object.entries(query).forEach(([k, v]) => v && q.set(k, v));
    return q.size ? `${path}?${q}` : path;
  }

  Carbox.utils = {
    MAX_INSTALLMENTS,
    MAX_QTY,
    TYPE_LABEL,
    STATUS_LABEL,
    ORDER_STATUSES,
    ORDER_FLOW,
    money,
    pixPrice,
    installment,
    discountPercent,
    formatDateTime,
    pad2,
    normalize,
    slugify,
    onlyDigits,
    maskCep,
    maskPhone,
    maskDoc,
    formatCep,
    formatPhone,
    computeTotals,
    materialClass,
    $,
    $$,
    esc,
    params,
    url,
  };
})(window.Carbox);

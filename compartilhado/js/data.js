// Dados de EXEMPLO para o protótipo de design. Os produtos vêm do site atual (catalogo-site.js,
// coletado em 30/11/2026). Serão substituídos pelos dados da Tray. Pedidos e clientes abaixo são fictícios.
// Valores em dinheiro sempre em centavos (inteiros).
(function (Carbox) {
  'use strict';
  const { slugify } = Carbox.utils;
  const SITE = Carbox.siteCatalog;

  const IMG = 'https://images.tcdn.com.br/img/img_prod/442878/';

  const BRAND_DATA = {
    Kawasaki: {
      icon: IMG + 'categoria_img_51_20220719123417.png',
      models: ['Ninja 300', 'Ninja 400', 'ZX-4R', 'ZX-6R / 636', 'ZX-6R 2025+', 'Z 900', 'ZX-10R'],
    },
    Honda: {
      icon: IMG + 'categoria_img_21_20220719113047.png',
      models: [
        'CB 500F / CBR 500R / CB 500X',
        'CB 650R / CBR 650R',
        'CB 1000R',
        'CBR 600 RR',
        'CBR 1000 RR',
        'CRF 250 F',
        'Hornet CB 600',
        'XRE 300',
      ],
    },
    Yamaha: {
      icon: IMG + 'categoria_img_192_20220719134732.png',
      models: ['Lander 250', 'MT-03', 'R3', 'XJ6 / XJ6 SP', 'XT 660', 'MT-07', 'MT-09', 'MT-09 Tracer', 'R1', 'YZ 450'],
    },
    Triumph: {
      icon: IMG + 'categoria_img_180_20220719134533.png',
      models: [
        'Daytona 675R',
        'Street Triple 675',
        'Street Triple 765 RS/S',
        'Tiger 660 / Trident 660',
        'Tiger 800',
        'Tiger 900',
        'Tiger 1200',
        'Speed Triple 1050',
      ],
    },
    BMW: {
      icon: IMG + 'categoria_img_17_20220719112700.png',
      models: ['G 310 R', 'F 800 R', 'F 900 R', 'GS 1200 / 1250', 'GS 1300', 'S 1000 RR / R', 'S 1000 XR'],
    },
    Suzuki: {
      icon: IMG + 'categoria_img_176_20220719134244.png',
      models: ['Bandit 650 / 1250', 'GSX-S 750', 'GSX-S 1000', 'Hayabusa', 'SRAD 750', 'SRAD 1000', 'V-Strom 800'],
    },
    Ducati: {
      icon: IMG + 'categoria_img_273_20220719154001.png',
      models: [
        'Monster 797',
        'Scrambler 800',
        'Multistrada 1200 / 950',
        'Multistrada V4S',
        'Panigale 959',
        'Panigale V4 S',
        'Hypermotard 1100',
        'Diavel',
      ],
    },
    'Harley-Davidson': { icon: IMG + 'categoria_img_15_20220719145337.png', models: ['V-Rod Night', 'V-Rod Muscle', 'Fat Boy 2017'] },
    KTM: { icon: IMG + 'categoria_img_263_20220719155446.png', models: ['Duke 390', 'Duke 790 / 890'] },
    // darkIcon: logo preto, que precisa ser invertido para aparecer no fundo escuro
    Dafra: { icon: IMG + 'categoria_img_19_20220719153952.png', darkIcon: true, models: ['Next 250'] },
    Kymco: { icon: null, models: [] },
  };
  // os modelos de cada marca são os que têm produto no site atual
  Object.entries(SITE.models).forEach(([brand, models]) => (BRAND_DATA[brand].models = models));

  // Categorias que não são marca (as mesmas do "Mais categorias" do site atual).
  // `tipo` faz a categoria usar o filtro de tipo do catálogo em vez de uma lista própria.
  const CATEGORIES = [
    { slug: 'motocross', name: 'Motocross' },
    { slug: 'royal-enfield', name: 'Royal Enfield' },
    { slug: 'acessorios', name: 'Acessórios', tipo: 'acessorio' },
    { slug: 'outros-produtos', name: 'Outros produtos' },
    { slug: 'ponteiras-para-carros', name: 'Ponteiras para carros' },
    { slug: 'adesivo', name: 'Adesivo' },
    { slug: 'super-descontos', name: 'Super descontos' },
  ];

  const BRANDS = [];
  const MODELS = [];
  Object.entries(BRAND_DATA).forEach(([name, b], i) => {
    const brandId = i + 1;
    BRANDS.push({ id: brandId, name, slug: slugify(name), icon: b.icon, darkIcon: !!b.darkIcon, sort: i });
    b.models.forEach((m) => MODELS.push({ id: MODELS.length + 1, brandId, name: m, slug: slugify(m) }));
  });

  const modelId = (brand, model) => {
    if (!brand) return null; // ponteiras de carro, motocross, acessórios universais…
    const b = BRANDS.find((x) => x.name === brand);
    return MODELS.find((m) => m.brandId === b.id && m.name === model).id;
  };

  const MATERIALS = ['Aço inox', 'Fibra de carbono', 'Titânio degradê', 'Titânio natural'].map((name) => ({ name, delta: 0 }));
  const cents = (v) => Math.round(v * 100);

  const SEED = [
    {
      sku: '4171',
      name: 'Escapamento Esportivo GP Tech EVO',
      brand: 'Kawasaki',
      model: 'ZX-4R',
      type: 'link',
      compareAt: 1620.14,
      price: 1377.12,
      tags: ['Lançamento'],
      featured: true,
      images: [
        IMG + 'escapamento_esportivo_gp_tech_evo_zx4r_4171_1_f2b559403d933936a99c4131f2ae2bd9.jpg',
        IMG + 'escapamento_esportivo_gp_tech_evo_zx4r_4171_2_2ba000dd4a57e29a8b218cf4d0564990.png',
        IMG + 'escapamento_esportivo_gp_tech_evo_zx4r_4171_3_ac1d574bf480ca698b4bdc61147d84d8.png',
      ],
    },
    {
      sku: '4257',
      name: 'Escapamento Esportivo Spider',
      brand: 'Kawasaki',
      model: 'ZX-6R 2025+',
      type: 'link',
      compareAt: 1796.36,
      price: 1526.91,
      tags: ['Destaque'],
      featured: true,
      images: [IMG + 'escapamento_esportivo_spider_zx6r_2025_4257_1_54935785830bf017b7387f43b56b9078.jpg'],
    },
    {
      sku: '4267',
      name: 'Escapamento Esportivo Scorpion GP720',
      brand: 'Kawasaki',
      model: 'ZX-6R 2025+',
      type: 'link',
      compareAt: 1678.1,
      price: 1426.39,
      tags: ['Destaque'],
      featured: true,
      images: [IMG + 'escapamento_esportivo_scorpion_gp720_zx6r_2025_4267_1_fc65e8115569c65b08bdb45d8ebdee7c.jpg'],
    },
    {
      sku: '4155',
      name: 'Escapamento Esportivo Megaphone',
      brand: 'Kawasaki',
      model: 'ZX-4R',
      type: 'link',
      compareAt: 1620.14,
      price: 1377.12,
      tags: ['Lançamento'],
      featured: true,
      images: [IMG + 'escapamento_esportivo_megaphone_zx4r_4155_1_8ce64ffc2d2b928e28efbd91a4ad0a86.jpg'],
    },
    {
      sku: '4167',
      name: 'Escapamento Esportivo H735',
      brand: 'Kawasaki',
      model: 'ZX-4R',
      type: 'link',
      compareAt: 1797.53,
      price: 1527.9,
      tags: ['Lançamento'],
      images: [IMG + 'escapamento_esportivo_h735_zx4r_4167_1_e3e323e89dfcdb952ae944c24662b754.jpg'],
    },
    {
      sku: '3203',
      name: 'Escapamento Full Race 3x1 GP Tech (baixo)',
      brand: 'Triumph',
      model: 'Tiger 660 / Trident 660',
      type: 'full',
      compareAt: 3467.35,
      price: 2947.25,
      tags: ['Lançamento'],
      featured: true,
      images: [IMG + 'escapamento_full_race_3x1_gp_tech_tiger_660_baixo_3203_1_a7db0769d77d8e5bdd2e3fd7fcb9c867.jpg'],
    },
    {
      sku: '3185',
      name: 'Escapamento Full Race 3x1 Shark GP920 (cima)',
      brand: 'Triumph',
      model: 'Tiger 660 / Trident 660',
      type: 'full',
      compareAt: 3703.87,
      price: 3148.29,
      tags: ['Lançamento'],
      featured: true,
      images: [IMG + 'escapamento_full_race_3x1_shark_gp920_tiger_660_cima_3185_1_b7c0204985c86f6a1c6d47d1192caf5b.jpg'],
    },
    {
      sku: '3189',
      name: 'Escapamento Full Race 3x1 Shark S9 (cima)',
      brand: 'Triumph',
      model: 'Tiger 660 / Trident 660',
      type: 'full',
      compareAt: 3822.13,
      price: 3248.81,
      tags: [],
      images: [IMG + 'escapamento_full_race_3x1_shark_s9_tiger_660_cima_3189_1_e5dc779181665049cf5ed23a35e0c338.jpg'],
    },
    {
      sku: '1613',
      name: 'Escapamento Shark GP920 Full 3x1',
      brand: 'Triumph',
      model: 'Daytona 675R',
      type: 'full',
      compareAt: 3826.86,
      price: 3252.83,
      tags: [],
      images: [IMG + 'escapamento_shark_gp920_full_3x1_daytona_675r_1613_1_38594c87dabe0a26a4f63389667de99e.jpg'],
    },
    {
      sku: '2231',
      name: 'Escapamento Pro-X GP Full',
      brand: 'Honda',
      model: 'CRF 250 F',
      type: 'full',
      compareAt: 1833.0,
      price: 1558.05,
      tags: ['Mais vendido'],
      categories: ['motocross'],
      featured: true,
      images: [IMG + 'escapamento_pro_x_gp_carbon_full_honda_crf_250_f_2231_1_9c9ebc7248179cd311641fda605c5b67.jpg'],
    },
    {
      sku: '4410',
      name: 'Suporte Racing (bacalhau)',
      brand: 'Yamaha',
      model: 'R3',
      type: 'acessorio',
      compareAt: 269.89,
      price: 229.41,
      tags: ['Lançamento'],
      featured: true,
      images: [IMG + 'suporte_racing_bacalhau_para_r3_1_20250811173332_4eb5ca9bf2da.png'],
    },
  ];

  // Os 11 acima vêm primeiro (os pedidos de exemplo usam os ids 1 a 11); depois, o resto do site atual.
  // No site não há preço "de": esses entram pelo preço normal, sem desconto.
  const seedSkus = new Set(SEED.map((p) => p.sku));
  const fromSite = SITE.products
    .filter((p) => !seedSkus.has(p.sku))
    .map((p) => ({
      ...p,
      images: p.images.map((src) => (src.startsWith('http') ? src : IMG + src)),
      fromSite: true,
    }));

  const PRODUCTS = [...SEED, ...fromSite].map((p, i) => {
    const isAcc = p.type === 'acessorio';
    const moto = p.brand ? `${p.brand} ${p.model}` : '';
    const forMoto = moto ? ` para ${moto}` : '';
    const withOptions = !isAcc && !!p.brand;
    const leadTimeDays = p.fromSite ? 20 : isAcc ? 5 : 15;
    return {
      id: i + 1,
      slug: slugify(`${p.name} ${p.fromSite ? p.sku : p.model}`),
      sku: p.sku,
      name: p.name,
      type: p.type,
      modelId: modelId(p.brand, p.model),
      price: cents(p.price),
      compareAt: p.compareAt ? cents(p.compareAt) : 0,
      leadTimeDays,
      stock: isAcc ? 12 : null,
      weightGrams: isAcc ? 800 : p.type === 'full' ? 7000 : 4000,
      optionLabel: withOptions ? 'Material da ponteira' : null,
      options: withOptions ? MATERIALS : [],
      images: p.images,
      tags: p.tags || [],
      categories: p.categories || [],
      featured: !!p.featured,
      active: p.active !== false,
      // no site, id maior = produto mais novo; os 11 de cima são os lançamentos de nov/2026
      createdAt: p.fromSite ? new Date(2015, 0, 1 + Math.round(Number(p.sku) * 0.95)) : new Date(2026, 10, 1 + i),
      description: !p.fromSite
        ? isAcc
          ? `${p.name}${forMoto}, usinado em alumínio com acabamento anodizado. Produzido pela Carbox Racing em fábrica própria em Embu-Guaçu (SP).`
          : `${p.name}${forMoto}. Coletor e link em aço inox AISI 304, abraçadeiras em inox e ponteira no material de sua escolha. Acompanha adesivo Carbox.\n\nProduzido sob encomenda em fábrica própria em Embu-Guaçu (SP): prazo de fabricação de até 15 dias úteis após a confirmação do pagamento.`
        : isAcc
          ? `${p.name}${forMoto}. Produzido pela Carbox Racing em fábrica própria em Embu-Guaçu (SP).`
          : `${p.name}${forMoto}.${withOptions ? ' Coletor e link em aço inox AISI 304, abraçadeiras em inox e ponteira no material de sua escolha. Acompanha adesivo Carbox.' : ''}\n\nProduzido sob encomenda em fábrica própria em Embu-Guaçu (SP): prazo de fabricação de até ${leadTimeDays} dias úteis após a confirmação do pagamento.`,
    };
  });

  const COUPONS = [
    { id: 1, code: 'CARBOX10', percent: 10, active: true },
    { id: 2, code: 'BEMVINDO5', percent: 5, active: true },
    { id: 3, code: 'BLACKFRIDAY', percent: 15, active: false },
  ];

  // ---- pedidos fictícios para as telas do painel e de acompanhamento ----
  const item = (productId, option, qty = 1) => {
    const p = PRODUCTS.find((x) => x.id === productId);
    const m = MODELS.find((x) => x.id === p.modelId);
    const b = BRANDS.find((x) => x.id === m.brandId);
    return { productId, slug: p.slug, name: p.name, moto: `${b.name} ${m.name}`, option, image: p.images[0], unitPrice: p.price, qty };
  };

  const O = [
    {
      code: 'CBX7K2Q9A',
      status: 'pago',
      customerName: 'Rafael Moreira',
      customerEmail: 'rafael@example.com',
      customerPhone: '11988887777',
      customerDoc: '00000000000',
      address: { cep: '01310100', street: 'Avenida Paulista', number: '1000', district: 'Bela Vista', city: 'São Paulo', state: 'SP' },
      items: [item(1, 'Titânio degradê')],
      shipping: 3450,
      couponCode: null,
      paymentMethod: 'pix',
      shippingService: 'Correios PAC',
      shippingDays: 3,
      trackingCode: null,
      notes: null,
      createdAt: new Date(2026, 10, 28, 14, 12),
      paidAt: new Date(2026, 10, 28, 14, 15),
      discountPct: 5,
    },
    {
      code: 'CBX3M8T1C',
      status: 'em_producao',
      customerName: 'Juliana Prado',
      customerEmail: 'juliana@example.com',
      customerPhone: '41977776666',
      customerDoc: '00000000000',
      address: {
        cep: '80020000',
        street: 'Rua XV de Novembro',
        number: '250',
        complement: 'Ap 31',
        district: 'Centro',
        city: 'Curitiba',
        state: 'PR',
      },
      items: [item(6, 'Fibra de carbono')],
      shipping: 6290,
      couponCode: 'CARBOX10',
      paymentMethod: 'cartao',
      shippingService: 'Jadlog .Package',
      shippingDays: 5,
      trackingCode: null,
      notes: 'Cliente pediu ponteira com logo gravado.',
      createdAt: new Date(2026, 10, 25, 9, 40),
      paidAt: new Date(2026, 10, 25, 9, 42),
      discountPct: 10,
    },
    {
      code: 'CBX9P4R6D',
      status: 'enviado',
      customerName: 'Marcos Tavares',
      customerEmail: 'marcos@example.com',
      customerPhone: '31966665555',
      customerDoc: '00000000000',
      address: { cep: '30130000', street: 'Avenida Afonso Pena', number: '1500', district: 'Centro', city: 'Belo Horizonte', state: 'MG' },
      items: [item(2, 'Aço inox'), item(11, null, 2)],
      shipping: 5170,
      couponCode: null,
      paymentMethod: 'pix',
      shippingService: 'Correios SEDEX',
      shippingDays: 2,
      trackingCode: 'AA123456789BR',
      notes: null,
      createdAt: new Date(2026, 10, 20, 18, 5),
      paidAt: new Date(2026, 10, 20, 18, 9),
      discountPct: 5,
    },
    {
      code: 'CBX5H1W8E',
      status: 'aguardando_pagamento',
      customerName: 'Fernanda Lima',
      customerEmail: 'fernanda@example.com',
      customerPhone: '21955554444',
      customerDoc: '00000000000',
      address: {
        cep: '22070011',
        street: 'Avenida Atlântica',
        number: '1702',
        district: 'Copacabana',
        city: 'Rio de Janeiro',
        state: 'RJ',
      },
      items: [item(10, 'Titânio natural')],
      shipping: 4980,
      couponCode: null,
      paymentMethod: 'cartao',
      shippingService: 'Correios PAC',
      shippingDays: 6,
      trackingCode: null,
      notes: null,
      createdAt: new Date(2026, 10, 29, 11, 30),
      paidAt: null,
    },
    {
      code: 'CBX2D7N3F',
      status: 'entregue',
      customerName: 'Diego Santos',
      customerEmail: 'diego@example.com',
      customerPhone: '51944443333',
      customerDoc: '00000000000',
      address: {
        cep: '90010000',
        street: 'Rua dos Andradas',
        number: '900',
        district: 'Centro Histórico',
        city: 'Porto Alegre',
        state: 'RS',
      },
      items: [item(7, 'Titânio degradê')],
      shipping: 7290,
      couponCode: null,
      paymentMethod: 'cartao',
      shippingService: 'Jadlog .Package',
      shippingDays: 6,
      trackingCode: 'AB987654321BR',
      notes: null,
      createdAt: new Date(2026, 10, 8, 16, 20),
      paidAt: new Date(2026, 10, 8, 16, 21),
    },
    // Pedidos extras, em formato curto, para a fila de produção, clientes e relatórios do painel.
    ...[
      [
        'CBX8L3V2G',
        'em_producao',
        'Rafael Moreira',
        'rafael@example.com',
        '11988887777',
        ['01310100', 'Avenida Paulista', '1000', 'Bela Vista', 'São Paulo', 'SP'],
        [item(4, 'Fibra de carbono')],
        'pix',
        'Correios PAC',
        3450,
        5,
        6,
        10,
      ],
      [
        'CBX4N6B1H',
        'em_producao',
        'Thiago Rocha',
        'thiago@example.com',
        '19933332222',
        ['13010000', 'Rua Barão de Jaguara', '700', 'Centro', 'Campinas', 'SP'],
        [item(7, 'Titânio natural')],
        'cartao',
        'Jadlog .Package',
        4120,
        0,
        4,
        9,
      ],
      [
        'CBX6Q9C5J',
        'pago',
        'Bruna Alves',
        'bruna@example.com',
        '31922221111',
        ['30140000', 'Rua da Bahia', '1200', 'Lourdes', 'Belo Horizonte', 'MG'],
        [item(2, 'Titânio degradê')],
        'pix',
        'Correios SEDEX',
        5890,
        5,
        29,
        8,
      ],
      [
        'CBX1R4D8K',
        'pago',
        'Lucas Ferreira',
        'lucas@example.com',
        '61911110000',
        ['70040000', 'SCS Quadra 2', '50', 'Asa Sul', 'Brasília', 'DF'],
        [item(9, 'Aço inox'), item(11, null)],
        'cartao',
        'Jadlog .Package',
        8340,
        0,
        26,
        15,
      ],
      [
        'CBX7S2F6L',
        'em_producao',
        'André Costa',
        'andre@example.com',
        '11977770000',
        ['04538132', 'Avenida Brigadeiro Faria Lima', '3477', 'Itaim Bibi', 'São Paulo', 'SP'],
        [item(3, 'Titânio natural')],
        'pix',
        'Correios SEDEX',
        3990,
        5,
        18,
        11,
      ],
      [
        'CBX3T7G4M',
        'enviado',
        'Paula Ribeiro',
        'paula@example.com',
        '48966660000',
        ['88010000', 'Rua Felipe Schmidt', '300', 'Centro', 'Florianópolis', 'SC'],
        [item(5, 'Aço inox')],
        'cartao',
        'Correios PAC',
        5240,
        0,
        12,
        17,
      ],
      [
        'CBX9U1H3N',
        'entregue',
        'Thiago Rocha',
        'thiago@example.com',
        '19933332222',
        ['13010000', 'Rua Barão de Jaguara', '700', 'Centro', 'Campinas', 'SP'],
        [item(11, null, 2)],
        'pix',
        'Correios PAC',
        2890,
        5,
        3,
        14,
      ],
      [
        'CBX5V8J2P',
        'entregue',
        'Renato Lima',
        'renato@example.com',
        '27955550000',
        ['29010000', 'Avenida Jerônimo Monteiro', '400', 'Centro', 'Vitória', 'ES'],
        [item(8, 'Fibra de carbono')],
        'cartao',
        'Jadlog .Package',
        6680,
        0,
        2,
        10,
      ],
      [
        'CBX2W5K9Q',
        'cancelado',
        'Carla Mendes',
        'carla@example.com',
        '85944440000',
        ['60060000', 'Avenida Santos Dumont', '1500', 'Aldeota', 'Fortaleza', 'CE'],
        [item(10, 'Aço inox')],
        'pix',
        'Correios PAC',
        9120,
        5,
        22,
        16,
      ],
      [
        'CBX8X3L7R',
        'aguardando_pagamento',
        'Gustavo Pires',
        'gustavo@example.com',
        '62933330000',
        ['74015000', 'Avenida Goiás', '800', 'Centro', 'Goiânia', 'GO'],
        [item(1, 'Fibra de carbono')],
        'pix',
        'Correios PAC',
        6150,
        5,
        30,
        9,
      ],
      [
        'CBX4Y6M1S',
        'entregue',
        'Marcos Tavares',
        'marcos@example.com',
        '31966665555',
        ['30130000', 'Avenida Afonso Pena', '1500', 'Centro', 'Belo Horizonte', 'MG'],
        [item(6, 'Titânio degradê')],
        'cartao',
        'Correios SEDEX',
        5170,
        0,
        1,
        13,
      ],
    ].map(
      ([code, status, name, email, phone, [cep, street, number, district, city, state], items, pay, service, shipping, pct, day, hour]) => {
        const createdAt = new Date(2026, 10, day, hour, 10);
        const paid = !['aguardando_pagamento', 'cancelado'].includes(status);
        return {
          code,
          status,
          customerName: name,
          customerEmail: email,
          customerPhone: phone,
          customerDoc: '00000000000',
          address: { cep, street, number, district, city, state },
          items,
          shipping,
          couponCode: null,
          paymentMethod: pay,
          shippingService: service,
          shippingDays: service.includes('SEDEX') ? 2 : 5,
          trackingCode: ['enviado', 'entregue'].includes(status) ? `AC${code.slice(3, 9)}BR` : null,
          notes: null,
          createdAt,
          paidAt: paid ? new Date(createdAt.getTime() + 4 * 60000) : null,
          discountPct: pct,
        };
      },
    ),
  ];

  const ORDERS = O.map(({ discountPct, ...o }, i) => {
    const subtotal = o.items.reduce((s, it) => s + it.unitPrice * it.qty, 0);
    const discount = Math.round((subtotal * (discountPct ?? 0)) / 100);
    return { ...o, id: i + 1, subtotal, discount, total: subtotal - discount + o.shipping };
  });

  Carbox.data = { BRANDS, MODELS, CATEGORIES, PRODUCTS, COUPONS, ORDERS };
})(window.Carbox);

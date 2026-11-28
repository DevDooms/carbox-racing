// Dados de exemplo tirados do site atual (nomes, preços e fotos reais em 28/11/2026).
// Na Tray, isso vem do catálogo da loja; aqui serve só para alimentar o mockup.
const IMG = 'https://images.tcdn.com.br/img/img_prod/442878/';

const PRODUCTS = [
  {
    id: 'gp-tech-evo-zx4r',
    name: 'Escapamento Esportivo GP Tech EVO',
    moto: 'Kawasaki ZX-4R', brand: 'Kawasaki', type: 'Link + Ponteira',
    from: 1620.14, price: 1377.12, tags: ['Lançamento'],
    images: [
      IMG + 'escapamento_esportivo_gp_tech_evo_zx4r_4171_1_f2b559403d933936a99c4131f2ae2bd9.jpg',
      IMG + 'escapamento_esportivo_gp_tech_evo_zx4r_4171_2_2ba000dd4a57e29a8b218cf4d0564990.png',
      IMG + 'escapamento_esportivo_gp_tech_evo_zx4r_4171_3_ac1d574bf480ca698b4bdc61147d84d8.png'
    ]
  },
  {
    id: 'spider-zx6r-2025',
    name: 'Escapamento Esportivo Spider',
    moto: 'Kawasaki ZX-6R 2025+', brand: 'Kawasaki', type: 'Link + Ponteira',
    from: 1796.36, price: 1526.91, tags: ['Destaque'],
    images: [IMG + 'escapamento_esportivo_spider_zx6r_2025_4257_1_54935785830bf017b7387f43b56b9078.jpg']
  },
  {
    id: 'scorpion-gp720-zx6r-2025',
    name: 'Escapamento Esportivo Scorpion GP720',
    moto: 'Kawasaki ZX-6R 2025+', brand: 'Kawasaki', type: 'Link + Ponteira',
    from: 1678.10, price: 1426.39, tags: ['Destaque'],
    images: [IMG + 'escapamento_esportivo_scorpion_gp720_zx6r_2025_4267_1_fc65e8115569c65b08bdb45d8ebdee7c.jpg']
  },
  {
    id: 'megaphone-zx4r',
    name: 'Escapamento Esportivo Megaphone',
    moto: 'Kawasaki ZX-4R', brand: 'Kawasaki', type: 'Link + Ponteira',
    from: 1620.14, price: 1377.12, tags: ['Lançamento'],
    images: [IMG + 'escapamento_esportivo_megaphone_zx4r_4155_1_8ce64ffc2d2b928e28efbd91a4ad0a86.jpg']
  },
  {
    id: 'h735-zx4r',
    name: 'Escapamento Esportivo H735',
    moto: 'Kawasaki ZX-4R', brand: 'Kawasaki', type: 'Link + Ponteira',
    from: 1797.53, price: 1527.90, tags: ['Lançamento'],
    images: [IMG + 'escapamento_esportivo_h735_zx4r_4167_1_e3e323e89dfcdb952ae944c24662b754.jpg']
  },
  {
    id: 'gp-tech-tiger-660',
    name: 'Escapamento Full Race 3x1 GP Tech (baixo)',
    moto: 'Triumph Tiger 660', brand: 'Triumph', type: 'Full',
    from: 3467.35, price: 2947.25, tags: ['Lançamento'],
    images: [IMG + 'escapamento_full_race_3x1_gp_tech_tiger_660_baixo_3203_1_a7db0769d77d8e5bdd2e3fd7fcb9c867.jpg']
  },
  {
    id: 'shark-gp920-tiger-660',
    name: "Escapamento Full Race 3x1 Shark GP920' (cima)",
    moto: 'Triumph Tiger 660', brand: 'Triumph', type: 'Full',
    from: 3703.87, price: 3148.29, tags: ['Lançamento'],
    images: [IMG + 'escapamento_full_race_3x1_shark_gp920_tiger_660_cima_3185_1_b7c0204985c86f6a1c6d47d1192caf5b.jpg']
  },
  {
    id: 'shark-s9-tiger-660',
    name: 'Escapamento Full Race 3x1 Shark S9 (cima)',
    moto: 'Triumph Tiger 660', brand: 'Triumph', type: 'Full',
    from: 3822.13, price: 3248.81, tags: [],
    images: [IMG + 'escapamento_full_race_3x1_shark_s9_tiger_660_cima_3189_1_e5dc779181665049cf5ed23a35e0c338.jpg']
  },
  {
    id: 'shark-gp920-daytona',
    name: 'Escapamento Shark GP920 Full 3x1',
    moto: 'Triumph Daytona 675R', brand: 'Triumph', type: 'Full',
    from: 3826.86, price: 3252.83, tags: [],
    images: [IMG + 'escapamento_shark_gp920_full_3x1_daytona_675r_1613_1_38594c87dabe0a26a4f63389667de99e.jpg']
  },
  {
    id: 'pro-x-gp-crf-250',
    name: 'Escapamento Pro-X GP Full',
    moto: 'Honda CRF 250 F', brand: 'Honda', type: 'Full',
    from: 1833.00, price: 1558.05, tags: ['Mais vendido'],
    images: [IMG + 'escapamento_pro_x_gp_carbon_full_honda_crf_250_f_2231_1_9c9ebc7248179cd311641fda605c5b67.jpg']
  },
  {
    id: 'suporte-bacalhau-r3',
    name: 'Suporte Racing (bacalhau)',
    moto: 'Yamaha R3', brand: 'Yamaha', type: 'Acessórios',
    from: 269.89, price: 229.41, tags: ['Lançamento'],
    images: [IMG + 'suporte_racing_bacalhau_para_r3_1_20250811173332_4eb5ca9bf2da.png']
  }
];

// Marcas e modelos (recorte do menu atual do site; KTM ficou sem modelos no menu) para o seletor "Encontre pela sua moto".
const BRANDS = {
  BMW: { icon: IMG + 'categoria_img_17_20220719112700.png', models: ['G 310 R', 'F 800 R', 'F 900 R', 'GS 1200 / 1250', 'GS 1300', 'S 1000 RR / R', 'S 1000 XR'] },
  Honda: { icon: IMG + 'categoria_img_21_20220719113047.png', models: ['CB 500F / CBR 500R / CB 500X', 'CB 650R / CBR 650R', 'CB 1000R', 'CBR 600 RR', 'CBR 1000 RR', 'CRF 250 F', 'Hornet CB 600', 'XRE 300'] },
  Kawasaki: { icon: IMG + 'categoria_img_51_20220719123417.png', models: ['Ninja 300', 'Ninja 400', 'ZX-4R', 'ZX-6R / 636', 'ZX-6R 2025+', 'Z 900', 'ZX-10R'] },
  Suzuki: { icon: IMG + 'categoria_img_176_20220719134244.png', models: ['Bandit 650 / 1250', 'GSX-S 750', 'GSX-S 1000', 'Hayabusa', 'SRAD 750', 'SRAD 1000', 'V-Strom 800'] },
  Triumph: { icon: IMG + 'categoria_img_180_20220719134533.png', models: ['Daytona 675R', 'Street Triple 675', 'Street Triple 765 RS/S', 'Tiger 660 / Trident 660', 'Tiger 800', 'Tiger 900', 'Tiger 1200', 'Speed Triple 1050'] },
  Yamaha: { icon: IMG + 'categoria_img_192_20220719134732.png', models: ['Lander 250', 'MT-03', 'R3', 'XJ6 / XJ6 SP', 'XT 660', 'MT-07', 'MT-09', 'MT-09 Tracer', 'R1', 'YZ 450'] },
  Ducati: { icon: IMG + 'categoria_img_273_20220719154001.png', models: ['Monster 797', 'Scrambler 800', 'Multistrada 1200 / 950', 'Multistrada V4S', 'Panigale 959', 'Panigale V4 S', 'Hypermotard 1100', 'Diavel'] },
  KTM: { icon: IMG + 'categoria_img_263_20220719155446.png', models: [] },
  'Harley-Davidson': { icon: IMG + 'categoria_img_15_20220719145337.png', models: ['V-Rod Night', 'V-Rod Muscle', 'Fat Boy 2017'] },
  Dafra: { icon: IMG + 'categoria_img_19_20220719153952.png', models: ['Next 250'] }
};

const LOGO = 'https://images.tcdn.com.br/files/442878/themes/31/img/settings/carbox_logo_ita1_loja.png';

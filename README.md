# Carbox Racing · novo design (protótipo)

Protótipo navegável do novo site da Carbox Racing e do painel administrativo, em **HTML, CSS e JavaScript puro**. Não usa framework nem tem etapa de build.

**É só o design.** A loja continua na Tray: vitrine, checkout, pagamento, frete e pedidos ficam lá. A vitrine deste protótipo serve de base para o tema da Tray. O painel depois vai se conectar à API da Tray.

Todos os dados são de exemplo:

- Produtos, preços e fotos vêm do site atual (28/11/2026). As fotos carregam do CDN da Tray, então é preciso estar online.
- Pedidos e clientes são fictícios.
- Frete, cupom e checkout são simulados. Nada é cobrado nem gravado.

## Abrir

Dá para abrir o `index.html` com duplo clique. Para navegar como num site de verdade, use um servidor local:

```bash
npm start            # = python -m http.server 5500
```

Depois abra http://localhost:5500. O painel fica em http://localhost:5500/admin/ (qualquer e-mail e senha entram).

## Páginas

| Arquivo                                     | O que mostra                                                                                                       |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `index.html`                                | Hero com seletor de moto, marcas, destaques, full × link + ponteira, vídeo que avança com o scroll, materiais      |
| `catalogo.html`                             | Filtros por tipo, categoria, marca e modelo, busca e ordenação (`?marca=&modelo=&tipo=&categoria=&q=&ordem=`)      |
| `produto.html?slug=…`                       | Galeria, escolha do material da ponteira, prazo de fabricação, simulação de frete, ficha técnica, relacionados     |
| `carrinho.html`, `checkout.html`            | Carrinho salvo no navegador, dados, CEP com endereço automático (ViaCEP), frete, PIX −5% ou 6x, cupom (`CARBOX10`) |
| `rastreio.html`, `pedido.html?codigo=…`     | Busca e acompanhamento do pedido com linha do tempo. Teste com `CBX9P4R6D` / `marcos@example.com`                  |
| `404.html`                                  | Página não encontrada                                                                                              |
| `admin/index.html`                          | Visão geral: faturamento, ticket médio, fila de produção, últimos pedidos                                          |
| `admin/pedidos.html`, `admin/pedido.html`   | Lista com filtro por status e busca; detalhe com itens, cliente, status e rastreio                                 |
| `admin/produtos.html`, `admin/produto.html` | Lista e formulário (fotos, variações de material, preço, estoque, prazo)                                           |
| `admin/marcas.html`, `admin/cupons.html`    | Marcas/modelos e cupons                                                                                            |
| `admin/login.html`                          | Tela de login (visual)                                                                                             |

No painel, os botões de salvar só mostram um aviso: nada é gravado.

## Estrutura

```
├── index.html, catalogo.html, produto.html, carrinho.html, checkout.html,
│   rastreio.html, pedido.html, 404.html          páginas da loja
├── admin/                                         páginas do painel
└── assets/
    ├── css/
    │   ├── main.css           importa os outros arquivos, na ordem
    │   ├── tokens.css         cores, fontes e medidas (mude o visual por aqui)
    │   ├── base.css           reset, tipografia, textura de fundo
    │   ├── components.css     botões, formulários, cards, alertas, toast
    │   ├── utilities.css      espaçamentos e ajustes pontuais
    │   └── layout.css, home.css, catalog.css, product.css,
    │       checkout.css, order.css, admin.css     um arquivo por área
    ├── img/pagamento/         ícones das formas de pagamento (Shopify payment_icons, MIT)
    ├── js/
    │   ├── core/              usado pela loja e pelo painel (carregado em toda página, nesta ordem)
    │   │   ├── utils.js       regras da loja (PIX 5%, 6x), formatação, máscaras, totais, atalhos de DOM
    │   │   ├── site.js        dados institucionais e links do WhatsApp
    │   │   ├── data.js        DADOS DE EXEMPLO (marcas, produtos, pedidos, cupons)
    │   │   ├── catalog.js     consultas de marcas, modelos e produtos
    │   │   ├── orders.js      consultas de pedidos e cupons
    │   │   ├── cart.js        carrinho no localStorage
    │   │   ├── shipping.js    frete simulado e busca de CEP
    │   │   ├── icons.js       ícones SVG
    │   │   ├── templates.js   trechos de HTML reutilizados (card de produto, breadcrumbs, totais do pedido…)
    │   │   └── ui.js          comportamentos: toast, animação de entrada, quantidade, formulários de demonstração
    │   ├── store/             topo/rodapé (layout.js), vídeo no scroll e um *-page.js por página da loja
    │   └── admin/             barra lateral (layout.js), tabelas (tables.js) e um *-page.js por página do painel
    └── video/                 vídeos da seção "Feito para rodar"
```

### Como as páginas funcionam

- Cada HTML tem a estrutura fixa da página. As partes repetidas (cards de produto, filtros, linhas de tabela) são montadas pelo script da página a partir de `data.js`.
- Toda página carrega o mesmo bloco de scripts de `core/` (comentado no `<head>`), depois o layout da área e o `*-page.js` dela.
- O topo e o rodapé da loja são montados por `store/layout.js` em `#site-header` e `#site-footer`. No painel, a barra lateral e o aviso de protótipo são montados por `admin/layout.js`.
- Os scripts são clássicos (com `defer`) e compartilham o objeto global `Carbox` (`Carbox.utils`, `Carbox.catalog`, `Carbox.templates`…), por isso a página abre até sem servidor.
- Formulários com o atributo `data-demo-form` não enviam nada, só mostram um aviso.

### Convenções

- Dinheiro sempre em **centavos** (inteiros), formatado só na hora de exibir (`money()`).
- Todo texto vindo de dados entra no HTML por `esc()`, para evitar HTML injetado.
- Sem estilos inline: tudo por classe, com as cores e medidas em `tokens.css`. Em cada CSS, as regras responsivas ficam juntas no fim do arquivo, uma `@media` por tamanho.
- Elementos que o JS preenche são marcados com atributos `data-*` (ex.: `data-results`), não com classes de estilo.

## Próximos passos

- **Tema da Tray:** levar o CSS (`assets/css`) e a estrutura dos HTML para o tema. As listas que hoje vêm de `data.js` passam a vir da Tray.
- **Painel:** trocar as funções de `core/catalog.js`, `core/orders.js` e `core/shipping.js` por chamadas à API da Tray. Os formulários `data-demo-form` passam a gravar de verdade.

## Qualidade

```bash
npm install          # só ferramentas de desenvolvimento (ESLint e Prettier)
npm run check        # lint + formatação
npm run format       # formata tudo
```

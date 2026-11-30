# Carbox Racing · novo design (protótipo)

Protótipo navegável do novo site da Carbox Racing e do painel administrativo, em **HTML, CSS e JavaScript puro**. Não usa framework nem tem etapa de build.

**É só o design.** A loja continua na Tray: vitrine, checkout, pagamento, frete e pedidos ficam lá. A vitrine deste protótipo serve de base para o tema da Tray. O painel depois vai se conectar à API da Tray.

Todos os dados são de exemplo:

- Produtos, preços e fotos vêm do site atual (28/11/2026). As fotos carregam do CDN da Tray, então é preciso estar online.
- Pedidos e clientes são fictícios.
- O carrinho fica salvo só no navegador e o frete da página de produto é simulado. Nada é cobrado nem gravado.

## O que é do tema e o que é da Tray

O protótipo só tem as páginas que a Tray deixa personalizar pelo código do tema. As outras são da própria plataforma e o site leva até elas:

| Página da Tray                                | Como o site chega lá                             | O que dá para mudar                                                        |
| --------------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------- |
| Carrinho e checkout                           | "Finalizar compra" no carrinho lateral           | Só as cores, no painel: Configurações > Minha Loja > Aparência do carrinho |
| Central do cliente (pedidos, rastreio, dados) | "Meus pedidos" no topo e "Minha conta" no rodapé | As mesmas cores do carrinho                                                |
| Login e cadastro                              | "Entrar" e "ou cadastre-se" no topo              | A documentação da Tray não detalha; confirmar com o suporte                |
| Páginas institucionais e contato              | Links no rodapé                                  | O texto no painel; o visual vem do tema                                    |

Os endereços dessas páginas ficam em `compartilhado/js/site.js` (`TRAY`), com o nome da variável da Tray ao lado de cada um (`{{ links.login }}`, `{{ links.cart }}`…). No protótipo, "Finalizar compra" só mostra um aviso, porque os itens não estão no carrinho da Tray de verdade.

## Abrir

Dá para abrir o `loja/index.html` com duplo clique. Para navegar como num site de verdade, use um servidor local:

```bash
npm start            # = python -m http.server 5500
```

Depois abra http://localhost:5500 (abre a loja em `/loja/`). O painel fica em http://localhost:5500/admin/ (qualquer e-mail e senha entram).

## Páginas

| Arquivo                                     | O que mostra                                                                                                   |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `loja/index.html`                           | Hero com seletor de moto, marcas, destaques, full × link + ponteira, vídeo que avança com o scroll, materiais  |
| `loja/catalogo.html`                        | Filtros por tipo, categoria, marca e modelo, busca e ordenação (`?marca=&modelo=&tipo=&categoria=&q=&ordem=`)  |
| `loja/produto.html?slug=…`                  | Galeria, escolha do material da ponteira, prazo de fabricação, simulação de frete, ficha técnica, relacionados |
| Carrinho lateral (em todas as páginas)      | Abre pelo botão do topo e ao adicionar um produto; "Finalizar compra" leva ao checkout da Tray                 |
| `loja/ajuda.html`                           | "Não achou o que queria?": pedido sob medida pelo WhatsApp, atalhos para Meus pedidos e Fale conosco           |
| `loja/404.html`                             | Página não encontrada                                                                                          |
| `admin/index.html`                          | Visão geral: faturamento, ticket médio, fila de produção, últimos pedidos                                      |
| `admin/pedidos.html`, `admin/pedido.html`   | Lista com filtro por status e busca; detalhe com itens, cliente, status e rastreio                             |
| `admin/produtos.html`, `admin/produto.html` | Lista e formulário (fotos, variações de material, preço, estoque, prazo)                                       |
| `admin/marcas.html`, `admin/cupons.html`    | Marcas/modelos e cupons                                                                                        |
| `admin/login.html`                          | Tela de login (visual)                                                                                         |

No painel, os botões de salvar só mostram um aviso: nada é gravado.

## Estrutura

Cada parte do projeto tem a sua pasta. A loja (site do cliente) fica toda em `loja/`, com o próprio CSS, JS, imagens e vídeos: é essa pasta que vira o tema da Tray.

```
├── index.html                 atalho que abre a loja
├── loja/                      SITE DO CLIENTE (base do tema da Tray)
│   ├── index.html, catalogo.html, produto.html, ajuda.html, 404.html
│   ├── css/
│   │   ├── loja.css           arquivo de entrada: importa a base compartilhada e os CSS abaixo, na ordem
│   │   ├── layout.css         topo, menu, rodapé
│   │   ├── home.css, catalog.css, product.css, help.css   um arquivo por página
│   │   └── cart.css           carrinho lateral
│   ├── js/
│   │   ├── layout.js          monta topo e rodapé em todas as páginas
│   │   ├── cart-drawer.js     carrinho lateral
│   │   ├── scroll-video.js    vídeo que avança com o scroll (home)
│   │   └── *-page.js          um por página (home, catálogo, produto, ajuda)
│   ├── img/pagamento/         ícones das formas de pagamento (Shopify payment_icons, MIT)
│   └── video/                 vídeos da seção "Feito para rodar"
├── admin/                     PAINEL ADMINISTRATIVO (não vai para a Tray)
│   ├── *.html
│   ├── css/painel.css         arquivo de entrada (base compartilhada + admin.css)
│   ├── css/admin.css
│   └── js/                    barra lateral (layout.js), tabelas (tables.js) e um *-page.js por página
└── compartilhado/             usado pela loja e pelo painel
    ├── css/
    │   ├── tokens.css         cores, fontes e medidas (mude o visual por aqui)
    │   ├── base.css           reset, tipografia, textura de fundo
    │   ├── components.css     botões, formulários, cards, alertas, toast
    │   └── utilities.css      espaçamentos e ajustes pontuais
    └── js/                    carregados em toda página, nesta ordem:
        ├── utils.js           regras da loja (PIX 5%, 6x), formatação, máscaras, totais, atalhos de DOM
        ├── site.js            dados institucionais, links do WhatsApp e endereços das páginas da Tray
        ├── data.js            DADOS DE EXEMPLO (marcas, produtos, pedidos, cupons)
        ├── catalog.js         consultas de marcas, modelos e produtos
        ├── orders.js          consultas de pedidos e cupons
        ├── cart.js            carrinho no localStorage
        ├── shipping.js        frete simulado e busca de CEP
        ├── icons.js           ícones SVG
        ├── templates.js       trechos de HTML reutilizados (card de produto, breadcrumbs, totais do pedido…)
        └── ui.js              comportamentos: toast, animação de entrada, quantidade, formulários de demonstração
```

### Como as páginas funcionam

- Cada HTML tem a estrutura fixa da página. As partes repetidas (cards de produto, filtros, linhas de tabela) são montadas pelo script da página a partir de `data.js`.
- Toda página carrega o mesmo bloco de scripts de `compartilhado/js/` (comentado no `<head>`), depois o layout da área e o `*-page.js` dela.
- O topo e o rodapé da loja são montados por `loja/js/layout.js` em `#site-header` e `#site-footer`, e o carrinho lateral por `loja/js/cart-drawer.js`. No painel, a barra lateral e o aviso de protótipo são montados por `admin/js/layout.js`.
- Os scripts são clássicos (com `defer`) e compartilham o objeto global `Carbox` (`Carbox.utils`, `Carbox.catalog`, `Carbox.templates`…), por isso a página abre até sem servidor.
- Formulários com o atributo `data-demo-form` não enviam nada, só mostram um aviso.

### Convenções

- Dinheiro sempre em **centavos** (inteiros), formatado só na hora de exibir (`money()`).
- Todo texto vindo de dados entra no HTML por `esc()`, para evitar HTML injetado.
- Sem estilos inline: tudo por classe, com as cores e medidas em `compartilhado/css/tokens.css`. Em cada CSS, as regras responsivas ficam juntas no fim do arquivo, uma `@media` por tamanho.
- Elementos que o JS preenche são marcados com atributos `data-*` (ex.: `data-results`), não com classes de estilo.

## Próximos passos

- **Tema da Tray:** levar a pasta `loja/` (com o CSS de `compartilhado/css`) para o tema. As listas que hoje vêm de `data.js` passam a vir da Tray.
- **Painel:** trocar as funções de `compartilhado/js/catalog.js`, `orders.js` e `shipping.js` por chamadas à API da Tray. Os formulários `data-demo-form` passam a gravar de verdade.

## Qualidade

```bash
npm install          # só ferramentas de desenvolvimento (ESLint e Prettier)
npm run check        # lint + formatação
npm run format       # formata tudo
```

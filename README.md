# Mockup: redesign Carbox Racing

Protótipo navegável da proposta de novo site. Não é a loja real: preços, nomes e fotos foram tirados do site atual só para demonstração, e frete, cupom e checkout são simulados.

## Como abrir

Abra `index.html` no navegador (duplo clique). Não precisa de servidor.
É preciso estar conectado à internet, porque as fotos vêm do servidor de imagens da loja atual (Tray) e as fontes vêm do Google Fonts.

## Páginas

| Página | O que mostrar na apresentação |
|--------|-------------------------------|
| `index.html` | Seletor de moto no topo, compra por marca, explicação full × link + ponteira, bloco institucional |
| `categoria.html` | Filtros por tipo, marca e preço, ordenação. Teste vindo do seletor (ex.: Kawasaki → ZX-4R) |
| `produto.html?id=gp-tech-evo-zx4r` | Galeria, escolha visual do material, prazo de fabricação, abas, relacionados |
| `carrinho.html` | Resumo com PIX e parcelamento |

Roteiro sugerido: home → selecionar Kawasaki / ZX-4R → abrir o GP Tech EVO → escolher material → adicionar ao carrinho. Depois repetir no celular (ou com o DevTools em modo mobile).

## Estrutura

```
mockup/
├── index.html, categoria.html, produto.html, carrinho.html
└── assets/
    ├── css/style.css   # todo o visual (tokens de cor no :root)
    └── js/
        ├── data.js     # produtos e marcas de exemplo
        └── app.js      # topo, rodapé, card, carrinho, seletor de moto
```

Análise do site atual e pontos para confirmar com o cliente: [`../docs/analise-e-proposta.md`](../docs/analise-e-proposta.md).

# Migração Tailwind — inventário e regressão

Missão: trocar todo o `css/main.css` por Tailwind vendorado em `vendor/`,
preservando funcionamento de JS, `menu.json` e `localStorage`.
Cada etapa é um commit certeiro, testado localmente com
`cd apps/restaurant; python3 -m http.server 8000` antes do push.

## Componentes

- Estrutura: top-bar, busca, theme-toggle, app-bar, frame de dispositivo,
  seletor de dispositivo
- Pedidos: order, order__header, order__items, order__total,
  status-button, cancel-button
- Cardápio: menu-toolbar, filter-button, listing-button, dropdown,
  menu-header, menu-item, add-item
- Editor: editor__image, editor__edit, editor__delete, editor__form,
  editor__field, editor__prices, selector-grid, selector-option,
  extra-group, extra-item, extra-toggle, upload-modal, upload-box,
  editor__actions, editor__cancel, editor__save

## Checklist de regressão

- [ ] Pedidos renderizam, status avança Iniciar, Pronto, Em entrega,
      Pedido Finalizado, card inteiro segue a cor, reordena, cancelar some
      no finalizado, persiste ao trocar de tela
- [ ] Bebida inclusa só no frango com bebida, sorteada, sem cobrar separado
- [ ] Cardápio renderiza só do menu.json, seções Destaques, Pizzas,
      Lanches e Porções, grid 3 colunas no celular, horizontal no desktop
- [ ] Item abre editor certo, salvar persiste e volta pro cardápio
- [ ] Seletores clicáveis, adicionais com mais e xis, grupo ativo com check
- [ ] Editar imagem abre drag and drop, clique seleciona arquivo
- [ ] Fancybox abre imagem do editor
- [ ] Tema claro e escuro persiste entre telas
- [ ] Dropdowns fecham clicando fora e ao abrir o outro
- [ ] Seletor de dispositivo só emula menor que a janela, Desktop sem frame
- [ ] App-bar dentro do frame, gap máximo 150px, cards flexíveis

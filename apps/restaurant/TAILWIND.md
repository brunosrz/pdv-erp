# Migração Tailwind — inventário e regressão

Missão: trocar todo o `css/main.css` por Tailwind, preservando
funcionamento de JS, `menu.json` e `localStorage`. O Tailwind 4.3.5
agora compila no build (`pnpm build:restaurant`) e gera
`dist/css/app.css`; não há compilador no navegador.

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

- [x] Pedidos renderizam, status avança Iniciar, Pronto, Em entrega,
      Pedido Finalizado, card inteiro segue a cor, reordena, cancelar some
      no finalizado, persiste ao trocar de tela
- [x] Bebida inclusa só no frango com bebida, sorteada, sem cobrar separado
- [x] Cardápio renderiza só do menu.json, seções Destaques, Pizzas,
      Lanches e Porções, grid 3 colunas no celular, horizontal no desktop
- [x] Item abre editor certo, salvar persiste e volta pro cardápio
- [x] Seletores clicáveis, adicionais com mais e xis, grupo ativo com check
- [x] Editar imagem abre drag and drop, clique seleciona arquivo
- [x] Fancybox abre imagem do editor
- [x] Tema claro e escuro persiste entre telas
- [x] Dropdowns fecham clicando fora e ao abrir o outro
- [x] Seletor de dispositivo só emula menor que a janela, Desktop sem frame
- [x] App-bar dentro do frame, gap máximo 150px, cards flexíveis
- [x] Build estático compila o Tailwind (sem compilador no navegador)
- [x] SSR Nitro injeta tema, idioma, nome, logo pequena, frame e
      cardápio; rotas limpas com redirect 301 do `.html`

## Fecho

Migração concluída: `css/main.css` deletado e o Tailwind de navegador
removido. `css/theme.css` é a entrada do build: tema `@theme`,
variantes `dark`/`desktop`, base do body e o frame de dispositivo,
que depende de `body.device-frame` e das variáveis `--device-*` do
`device.js`. As páginas geradas em `dist/` linkam `css/app.css`.

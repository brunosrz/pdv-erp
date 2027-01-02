# Restaurante — Sabores da Canastra

Protótipo do app do restaurante em HTML, CSS e JavaScript puro, sem
framework de UI. A identidade padrão é **Sabores da Canastra** e a URL
pública é <https://restaurant.brunosrz.com>.

## Build estático (SSG)

O Tailwind 4.3.5 é compilado no build a partir de `css/theme.css`,
varrendo as classes das sete páginas e dos arquivos JavaScript. O
resultado vai para `dist/`, já com `css/app.css`, assets, mensagens de
locale, `robots.txt` e `sitemap.xml`. Não há compilador Tailwind no
navegador nem tema inline gigante nas páginas geradas.

Na raiz do monorepo:

```bash
pnpm install
pnpm build:restaurant
pnpm --filter @sabores/restaurant serve
```

Ou, dentro de `apps/restaurant`, para compilar e servir em
<http://localhost:8000>:

```bash
pnpm dev
```

Sirva sempre `dist/`; abrir o HTML-fonte direto não encontra o
`css/app.css` gerado. `dist/` é saída de build e fica fora do Git.

## Estrutura

- `index.html`, `menu.html`, `editor.html`, `new-item.html`,
  `profile.html`, `order.html` e `history.html`: páginas do protótipo. Clicar num
  pedido da home (fora dos botões) abre `order.html?id=...` em tela
  cheia, com cliente, endereço, itens, pagamento/troco, observação e
  linha do tempo; avançar status e cancelar gravam no mesmo storage.
- `css/theme.css`: tema, variantes e CSS mínimo do frame; entrada do
  Tailwind no build.
- `device.js`, `i18n.js`, `menu.js`, `menu-store.js`, `editor.js`,
  `order-store.js`, `orders.js`, `order.js`, `history.js`, `app.js` e
  `profile.js`: comportamento no navegador. `menu-store.js` é o
  resolvedor único do catálogo v2 (sessões, grupos de
  adicionais/opcionais, itens e combos), migrando storage antigo na
  leitura e escrevendo sempre v2; overrides ficam em `menuSections`,
  `menuOptionGroups`, `menuOverrides` e `menuNewItems`.
  `order-store.js` é o modelo compartilhado dos pedidos simulados
  (endereço, telefone, pagamento/troco, observação e histórico);
  pedido antigo sem esses campos ganha padrão determinístico na
  leitura, e a taxa do total vem das configurações do Perfil.
- `brand`, `fonts`, `public` e `messages`: symlinks para os pacotes
  compartilhados; o build copia o conteúdo real para `dist/`.
- SEO estático com canonical, Open Graph, Twitter Card e JSON-LD de
  `restaurant.brunosrz.com`; editor, novo item, pedido e histórico usam `noindex`.

## SSR com Nitro

O Nitro serve o mesmo HTML do build estático, sem framework de UI:
assets de `dist-public/` (o `dist/` sem as páginas, porque asset
público vence handler no Nitro) e as sete páginas como rota SSR que
injeta no servidor, a partir de cookie espelhado pelo Perfil e pelo
seletor de dispositivo:

- tema (`restaurant-theme`): classe `dark` já no HTML;
- idioma (`restaurant-locale`): `lang`, `og:locale`, title/description
  e o texto estático `data-i18n` traduzidos do catálogo
  `packages/i18n/messages` — sem flash de português;
- nome da loja (`restaurant-store-name`): title, metas, JSON-LD e
  header com a identidade salva; logo pequena (`restaurant-store-icon`,
  data URL até ~3 KB) também já vem no header/favicon — imagem grande
  continua só no navegador até existir upload no backend;
- frame (`restaurant-device`): classe e variáveis `--device-*` prontas.

Sem cookie vale o padrão: Sabores da Canastra, escuro, pt-BR, Galaxy
S21 FE. SEO continua absoluto para `restaurant.brunosrz.com`
(canonical, Open Graph, Twitter, JSON-LD, `robots.txt`, `sitemap.xml`
servidos como estáticos). O `menu.json` é dono do cardápio inteiro:
`sections`, `variantDefinitions` (tamanhos cadastráveis com
nome/detalhe/cor), `optionGroups` (adicionais/opcionais cadastráveis
com obrigatório/mín/máx) e `items` (preço por tamanho definido,
divisão, combos com componentes, status Indisponível e ordem por
sessão), que referenciam sessão, tamanho, grupo e opção pelo `id`.
Tamanhos, adicionais, opcionais e combos se cadastram na página
Definições (aba na appbar ao lado do Cardápio); o editor do item só
usa o que já foi definido (Status/Tamanhos/Divisão/Sessão, preços por
tamanho, copiar e indisponível dentro do editor). Reorganizar itens é
pelo modo Organizar do cardápio: ativa, arrasta pela alça no canto
inferior direito da imagem e confirma ou cancela. O JS e o SSR geram primeiro as sessões, na ordem, e cada uma já
nasce com os itens que recebe; sessão vazia existe porque está no
JSON. No Perfil (célula Cardápio) o restaurante cria, renomeia,
reordena e exclui sessões e define cor (roda de cor + hex), imagem e
escurecimento; no preview isso fica como override no `localStorage`
(`menuSections`) por cima do JSON, igual aos overrides de item, e vale
pro cardápio e pro seletor de sessão do editor. Excluir sessão com
itens é bloqueado até mover os itens. O cardápio também vem
renderizado no servidor a partir do `menu.json` (sessões e itens,
tamanho Média, idioma do cookie); o navegador rerenderiza por cima com
overrides, itens criados e busca/filtro/ordenação salvos. As rotas públicas são limpas (`/`, `/menu`,
`/profile`, `/catalog`, `/editor`, `/new-item`, `/order`, `/history`); as antigas com `.html`
redirecionam 301 para a limpa preservando a query, e rota inexistente
devolve uma página 404 da loja. Assets têm cache por tipo (CSS 1h com
revalidação, fontes 30d, brand/public 7d) e as respostas levam
`nosniff`, `referrer-policy` e `x-frame-options`. O que é SSR de verdade: tema, idioma, nome, logo
pequena, frame e cardápio no HTML da resposta. O que continua no
navegador: pedidos, editor e o restante do comportamento, como no
estático.

```bash
pnpm build:restaurant:ssr   # build estático + Nitro (.output/)
pnpm dev:restaurant:ssr     # dev Nitro em http://localhost:3000
```

Ou dentro de `apps/restaurant`: `pnpm build:ssr`, `pnpm dev:ssr` e,
para rodar o build de produção, `pnpm start` (porta pela variável
`PORT`, padrão 3000).

## Testes

```bash
pnpm build:restaurant:ssr
pnpm test:restaurant
```

Os testes sobem o servidor Nitro buildado e conferem rotas limpas,
redirect `.html`, injeção de tema/idioma/nome/logo, cardápio no
servidor, 404, headers de cache e SEO servido. O job
`Restaurant build, SSR and tests` do CI roda o mesmo a cada PR.

## Gestão e atalhos

A home mostra só pedidos ativos, com resumo do dia (pedidos hoje,
faturamento e ticket médio dos finalizados hoje, em preparo agora),
pausa da loja e tempo de preparo rápido nas mesmas chaves do Perfil.
Finalizados/cancelados vivem em `/history`, com filtro por status/dia
e busca. A tela do pedido imprime a comanda em bobina de 80mm
(`@media print`). Pedido novo toca som e notifica conforme o Perfil,
com badge de não vistos. Atalhos: `1/2/3` navega, `j/k` move entre
pedidos, `Enter` abre, `a` avança status, `/` ou `Ctrl+K` abre a busca
global (pedidos, itens, combos e sessões), `?` mostra a ajuda e `Esc`
fecha. É um playground com storage local: sem backend real e sem
vínculo real.

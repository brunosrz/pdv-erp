# Restaurante — Sabores da Canastra

Protótipo do app do restaurante em HTML, CSS e JavaScript puro, sem
framework de UI. A identidade padrão é **Sabores da Canastra** e a URL
pública é <https://restaurant.brunosrz.com>.

## Build estático (SSG)

O Tailwind 4.3.5 é compilado no build a partir de `css/theme.css`,
varrendo as classes das seis páginas e dos arquivos JavaScript. O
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
  `profile.html` e `order.html`: páginas do protótipo. Clicar num
  pedido da home (fora dos botões) abre `order.html?id=...` em tela
  cheia, com cliente, endereço, itens, pagamento/troco, observação e
  linha do tempo; avançar status e cancelar gravam no mesmo storage.
- `css/theme.css`: tema, variantes e CSS mínimo do frame; entrada do
  Tailwind no build.
- `device.js`, `i18n.js`, `menu.js`, `editor.js`, `order-store.js`,
  `orders.js`, `order.js` e `profile.js`: comportamento no navegador.
  `order-store.js` é o modelo compartilhado dos pedidos simulados
  (endereço, telefone, pagamento/troco, observação e histórico);
  pedido antigo sem esses campos ganha padrão determinístico na
  leitura, e a taxa do total vem das configurações do Perfil.
- `brand`, `fonts`, `public` e `messages`: symlinks para os pacotes
  compartilhados; o build copia o conteúdo real para `dist/`.
- SEO estático com canonical, Open Graph, Twitter Card e JSON-LD de
  `restaurant.brunosrz.com`; editor, novo item e pedido usam `noindex`.

## SSR com Nitro

O Nitro serve o mesmo HTML do build estático, sem framework de UI:
assets de `dist-public/` (o `dist/` sem as páginas, porque asset
público vence handler no Nitro) e as seis páginas como rota SSR que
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
`sections` (ordem do array, título, cor, imagem e
valor do véu de cada sessão) e `items`, que referenciam a sessão pelo
`id`. O JS e o SSR geram primeiro as sessões, na ordem, e cada uma já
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
`/profile`, `/editor`, `/new-item`, `/order`); as antigas com `.html`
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

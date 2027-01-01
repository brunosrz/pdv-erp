# Restaurante — Sabores da Canastra

Protótipo do app do restaurante em HTML, CSS e JavaScript puro, sem
framework de UI. A identidade padrão é **Sabores da Canastra** e a URL
pública é <https://restaurant.brunosrz.com>.

## Build estático (SSG)

O Tailwind 4.3.5 é compilado no build a partir de `css/theme.css`,
varrendo as classes das cinco páginas e dos arquivos JavaScript. O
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

- `index.html`, `menu.html`, `editor.html`, `new-item.html` e
  `profile.html`: páginas do protótipo.
- `css/theme.css`: tema, variantes e CSS mínimo do frame; entrada do
  Tailwind no build.
- `device.js`, `i18n.js`, `menu.js`, `editor.js`, `orders.js` e
  `profile.js`: comportamento no navegador.
- `brand`, `fonts`, `public` e `messages`: symlinks para os pacotes
  compartilhados; o build copia o conteúdo real para `dist/`.
- SEO estático com canonical, Open Graph, Twitter Card e JSON-LD de
  `restaurant.brunosrz.com`; editor e novo item usam `noindex`.

Tema, idioma, frame de dispositivo e identidade editável continuam no
navegador nesta etapa. O SSR com Nitro injeta esses dados no servidor
sem trocar o HTML nem adotar framework de UI.

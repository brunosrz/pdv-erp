// Injeção SSR sobre o HTML do build estático: tema, idioma, nome da
// loja e frame de dispositivo vêm de cookie (espelhados pelo Perfil e
// pelo seletor) e já chegam aplicados na primeira pintura. Sem cookie,
// vale o padrão Sabores da Canastra, escuro, pt-BR, Galaxy S21 FE.
const DEVICES: Record<string, [number, number, number]> = {
  iphone: [390, 844, 48],
  pixel: [412, 915, 36],
  galaxy: [360, 800, 32],
  ipad: [768, 1024, 24],
  galaxyTab: [800, 1280, 24],
  laptop: [1280, 800, 16],
  desktop: [1440, 900, 12],
};

function cookiesOf(event: any): Record<string, string> {
  const header = event.node.req.headers.cookie || "";
  const cookies: Record<string, string> = {};
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name) {
      try {
        cookies[name] = decodeURIComponent(rest.join("="));
      } catch {
        cookies[name] = rest.join("=");
      }
    }
  }
  return cookies;
}

export async function renderPage(event: any, page: string): Promise<string> {
  const stored = await useStorage("assets:pages").getItem<string>(page);
  if (!stored) throw createError({ statusCode: 404, statusMessage: page });
  let html = String(stored);

  const cookies = cookiesOf(event);
  const dark = cookies["restaurant-theme"] !== "light";
  const locale = cookies["restaurant-locale"] === "en" ? "en" : "pt-BR";
  const storeName = (cookies["restaurant-store-name"] || "")
    .replace(/[<>"'&\\]/g, "")
    .trim()
    .slice(0, 60);
  const device = DEVICES[cookies["restaurant-device"] || "galaxy"];

  const htmlClasses = [dark ? "dark" : "", device ? "device-frame" : ""]
    .filter(Boolean)
    .join(" ");
  html = html.replace(
    '<html lang="pt-BR">',
    `<html lang="${locale}"${htmlClasses ? ` class="${htmlClasses}"` : ""}>`,
  );

  const bodyClasses = htmlClasses;
  const bodyStyle = device
    ? ` style="--device-width:${device[0]}px;--device-height:${device[1]}px;--device-radius:${device[2]}px"`
    : "";
  html = html.replace(
    "<body>",
    `<body${bodyClasses ? ` class="${bodyClasses}"` : ""}${bodyStyle}>`,
  );

  // URL publica limpa: canonical, og:url, hreflang e hasMenu sem
  // .html (a rota .html redireciona 301 pra ca).
  html = html
    .replaceAll(
      "https://restaurant.brunosrz.com/menu.html",
      "https://restaurant.brunosrz.com/menu",
    )
    .replaceAll(
      "https://restaurant.brunosrz.com/profile.html",
      "https://restaurant.brunosrz.com/profile",
    )
    .replaceAll(
      "https://restaurant.brunosrz.com/editor.html",
      "https://restaurant.brunosrz.com/editor",
    )
    .replaceAll(
      "https://restaurant.brunosrz.com/new-item.html",
      "https://restaurant.brunosrz.com/new-item",
    )
    .replaceAll(
      "https://restaurant.brunosrz.com/index.html",
      "https://restaurant.brunosrz.com/",
    );

  const name = storeName || "Sabores da Canastra";
  if (name !== "Sabores da Canastra")
    html = html.replaceAll("Sabores da Canastra", name);
  if (locale === "en")
    html = html.replace('content="pt_BR"', 'content="en_US"');
  html = translateStatic(
    html,
    page,
    locale,
    name,
    translator(await catalog(locale)),
  );

  event.node.res.setHeader("content-type", "text/html; charset=utf-8");
  event.node.res.setHeader("cache-control", "private, no-cache");
  return html;
}

// --- Tradução do estático no servidor ----------------------------------
// Mesmo contrato do i18n.js: data-i18n vira texto, data-i18n-attr vira
// atributo, title/description saem das chaves restaurant_seo_*. Assim
// quem salvou inglês recebe a página em inglês já no HTML, sem flash
// de português até o catálogo carregar no navegador.
const STORE_PAGES: Record<string, [string, string]> = {
  "index.html": ["nav_orders", "restaurant_seo_orders_about"],
  "menu.html": ["restaurant_menu_title", "restaurant_seo_menu_about"],
  "profile.html": ["restaurant_profile_title", "restaurant_seo_profile_about"],
  "editor.html": ["restaurant_seo_editor_label", "restaurant_seo_editor_about"],
  "new-item.html": [
    "restaurant_seo_new_item_label",
    "restaurant_seo_new_item_about",
  ],
};

const esc = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

async function catalog(locale: string): Promise<Record<string, string>> {
  const stored = await useStorage("assets:messages").getItem(`${locale}.json`);
  if (!stored) return {};
  return typeof stored === "string" ? JSON.parse(stored) : stored;
}

function translator(messages: Record<string, string>) {
  return (key: string, ...params: string[]) => {
    const template = messages[key];
    if (template == null) return key;
    return String(template).replace(/\{p(\d+)\}/g, (match, index) =>
      params[Number(index)] == null ? match : params[Number(index)],
    );
  };
}

function translateStatic(
  html: string,
  page: string,
  locale: string,
  name: string,
  t: (key: string, ...params: string[]) => string,
): string {
  const [labelKey, aboutKey] = STORE_PAGES[page] || [
    "restaurant_seo_restaurant_label",
    "restaurant_seo_restaurant_about",
  ];
  const title = t("restaurant_seo_title", name, t(labelKey));
  const description = t("restaurant_seo_description", title, t(aboutKey));

  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  const metas: [RegExp, string][] = [
    [/(<meta name="description" content=")[^"]*(")/, description],
    [/(<meta property="og:site_name" content=")[^"]*(")/, name],
    [/(<meta property="og:title" content=")[^"]*(")/, title],
    [/(<meta property="og:description" content=")[^"]*(")/, description],
    [/(<meta property="og:image:alt" content=")[^"]*(")/, name],
    [/(<meta name="twitter:title" content=")[^"]*(")/, title],
    [/(<meta name="twitter:description" content=")[^"]*(")/, description],
    [/(<meta name="twitter:image:alt" content=")[^"]*(")/, name],
  ];
  for (const [pattern, value] of metas)
    html = html.replace(pattern, `$1${esc(value)}$2`);

  html = html.replace(/"inLanguage": "[^"]*"/, `"inLanguage": "${locale}"`);
  html = html.replace(
    /"slogan": "[^"]*"/,
    `"slogan": ${JSON.stringify(t("brand_tagline"))}`,
  );
  html = html.replace(
    /"description": "[^"]*"/,
    `"description": ${JSON.stringify(t("restaurant_seo_jsonld_description", name))}`,
  );

  if (locale === "pt-BR") return html;

  html = html.replace(
    /(<[^>]*\bdata-i18n="([^"]+)"[^>]*>)([^<]*)/g,
    (match, tag, key) => {
      const params: string[] = [];
      for (const param of tag.matchAll(/data-i18n-p(\d+)="([^"]*)"/g))
        params[Number(param[1])] = param[2];
      return `${tag}${esc(t(key, ...params))}`;
    },
  );
  html = html.replace(
    /<[^>]*\bdata-i18n-attr="([^"]+)"[^>]*>/g,
    (tag, spec) => {
      let next = tag;
      for (const pair of spec.split(";")) {
        const [attr, key] = pair.split(":").map((part: string) => part.trim());
        if (!attr || !key) continue;
        const pattern = new RegExp(`(\\b${attr}=")[^"]*(")`);
        if (pattern.test(next))
          next = next.replace(pattern, `$1${esc(t(key))}$2`);
      }
      return next;
    },
  );
  return html;
}

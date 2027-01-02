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
      "https://restaurant.brunosrz.com/order.html",
      "https://restaurant.brunosrz.com/order",
    )
    .replaceAll(
      "https://restaurant.brunosrz.com/history.html",
      "https://restaurant.brunosrz.com/history",
    )
    .replaceAll(
      "https://restaurant.brunosrz.com/catalog.html",
      "https://restaurant.brunosrz.com/catalog",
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
  const t = translator(await catalog(locale));
  html = translateStatic(html, page, locale, name, t);

  // Logo trocada pequena (data URL ate ~3 KB) viaja em cookie e ja
  // vem no header/favicon do HTML; imagem grande continua so no
  // navegador (cookie nao aguenta) ate existir upload no backend.
  const storeIcon = cookies["restaurant-store-icon"] || "";
  if (/^data:image\/(png|jpeg|gif|webp|svg\+xml|avif);/.test(storeIcon)) {
    html = html
      .replace('src="brand/favicon.svg"', `src="${esc(storeIcon)}"`)
      .replace(
        '<link rel="icon" type="image/svg+xml" href="brand/favicon.svg" />',
        `<link rel="icon" href="${esc(storeIcon)}" />`,
      );
  }

  if (page === "menu.html") html = await renderMenuSsr(html, locale, t);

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
  "order.html": ["restaurant_seo_order_label", "restaurant_seo_order_about"],
  "history.html": [
    "restaurant_seo_history_label",
    "restaurant_seo_history_about",
  ],
  "catalog.html": [
    "restaurant_seo_catalog_label",
    "restaurant_seo_catalog_about",
  ],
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

// --- Cardapio no servidor ---------------------------------------------
// Espelha a visao padrao do menu.js (secoes, tamanho Media, sem busca/
// filtro/ordenacao) a partir do menu.json do build, pra primeira
// pintura ja vir com os itens e o crawler enxergar o cardapio. O
// navegador rerenderiza por cima com overrides/criados do storage e
// com busca/filtro/ordenacao salvos; o markup usa as mesmas classes
// do itemCard/renderMenu do menu.js.
const SIZE_KEYS: Record<string, string> = {
  Broto: "restaurant_size_small",
  Média: "restaurant_size_medium",
  Grande: "restaurant_size_large",
  Único: "restaurant_size_single",
};
const STATUS_BADGES: Record<string, [string, string, string]> = {
  Promoção: ["bg-promotion", "tag", "restaurant_status_promotion"],
  Novidade: ["bg-news", "sparkles", "restaurant_status_news"],
  Limitado: ["bg-limited", "timer", "restaurant_status_limited"],
};

async function renderMenuSsr(
  html: string,
  locale: string,
  t: (key: string, ...params: string[]) => string,
): Promise<string> {
  const stored = await useStorage("assets:data").getItem("menu.json");
  if (!stored) return html;
  // O menu.json é dono do cardápio inteiro: sessões (ordem, título,
  // cor, imagem, véu) e itens referenciando a sessão pelo id. O SSR
  // gera primeiro as sessões e cada uma já nasce com seus itens.
  const menu = typeof stored === "string" ? JSON.parse(stored) : stored;
  const items: any[] = Array.isArray(menu.items) ? menu.items : [];
  const menuSections: any[] = Array.isArray(menu.sections) ? menu.sections : [];
  const asArray = (value: any) =>
    Array.isArray(value) ? value : value ? [value] : [];
  const money = (text: any) => {
    const clean = String(text ?? "").trim();
    const value = Number(
      clean.includes(",") ? clean.replace(/\./g, "").replace(",", ".") : clean,
    );
    return Number.isFinite(value) && clean
      ? new Intl.NumberFormat(locale, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(value)
      : clean;
  };
  const sizeLabel = (size: string) => t(SIZE_KEYS[size] || size);
  // Grupo de medidas por sessao (menu.json): seletor so onde ha
  // grupo, nunca em Destaques; preco exibido e o padrao do grupo.
  const definitions: any[] = Array.isArray(menu.variantDefinitions)
    ? menu.variantDefinitions
    : [];
  const variantGroups: any[] = Array.isArray(menu.variantGroups)
    ? menu.variantGroups
    : [];
  const groupForSection = (sectionId: string) =>
    sectionId && sectionId !== "destaques"
      ? variantGroups.find((group) =>
          asArray(group.sectionIds).includes(sectionId),
        )
      : null;
  const displayVariant = (data: any, sectionId: string) => {
    const variants = data.variants || [];
    const group = groupForSection(sectionId);
    if (group) {
      const chosen = variants.find(
        (entry: any) => entry.id === group.defaultDefinitionId,
      );
      if (chosen) return chosen;
    }
    for (const candidate of variantGroups) {
      const fallback = variants.find(
        (entry: any) => entry.id === candidate.defaultDefinitionId,
      );
      if (fallback) return fallback;
    }
    return variants.find((entry: any) => entry.id === "media") || variants[0];
  };

  const card = (data: any, sectionId: string) => {
    const variant = displayVariant(data, sectionId);
    const shownPrice = variant?.price || data.price;
    const shownOld = variant?.oldPrice || data.oldPrice;
    const badges = asArray(data.status)
      .filter((status: string) => STATUS_BADGES[status])
      .map((status: string) => {
        const [tone, icon, key] = STATUS_BADGES[status];
        return `<span class="badge inline-flex flex-row justify-center items-center py-[3px] px-1.5 gap-1 h-4 min-h-4 max-h-4 rounded-md text-text-primary-dark cursor-pointer ${tone}"><i data-lucide="${icon}" class="badge__icon w-2.5 h-2.5 flex-none text-text-primary-dark"></i><span class="badge__label font-mulish font-bold text-[8px] leading-[18px] flex items-end">${esc(t(key))}</span></span>`;
      })
      .join("");
    const componentSummary =
      data.kind === "combo" && Array.isArray(data.components)
        ? data.components
            .map((component: any) => {
              const item = items.find(
                (entry: any) => String(entry.id) === String(component.itemId),
              );
              if (!item) return "";
              const componentVariant = item.variants?.find(
                (entry: any) => entry.id === component.variantId,
              );
              const label = componentVariant
                ? componentVariant.labelKey
                  ? t(componentVariant.labelKey)
                  : sizeLabel(componentVariant.label || componentVariant.size)
                : "";
              return `${component.quantity || 1}× ${item.title}${label ? ` (${label})` : ""}`;
            })
            .filter(Boolean)
            .join(" + ")
        : "";
    const size = variant
      ? `<span class="menu-item__size flex items-center px-1 h-[13px] rounded-[2px] font-alfa text-[7px] leading-none text-text-primary-dark" style="background-color:${esc(variant.color || "#303030")}">${esc(variant.labelKey ? t(variant.labelKey) : sizeLabel(variant.label || variant.size))}</span>`
      : "";
    let old = "";
    if (shownOld) {
      const price = (value: any) => parseFloat(String(value).replace(",", "."));
      const percent = Math.round(
        (1 - price(shownPrice) / price(shownOld)) * 100,
      );
      old = `<div class="menu-item__old-price flex flex-row items-center gap-1 h-2.5"><span class="menu-item__old-value relative font-mulish font-bold text-[10px] leading-[10px] text-inactive line-through">R$ ${esc(money(shownOld))}</span><span class="menu-item__percent flex items-center py-0.5 px-1 bg-accent-soft rounded-[2px] font-mulish font-bold text-[8px] leading-[10px] h-2.5 box-border text-text-primary-dark">-${percent}%</span></div>`;
    }
    return `<a class="menu-item flex flex-col justify-start items-stretch gap-2 bg-background-secondary no-underline dark:bg-background-secondary-dark @min-[600px]:flex-row @min-[600px]:items-center @min-[600px]:w-full @min-[600px]:h-[130px] @min-[600px]:gap-2.5" href="editor.html?id=${esc(String(data.id))}"><div class="menu-item__image fade-image flex flex-col items-start p-1.5 gap-2.5 w-full aspect-square rounded-lg box-border @min-[600px]:w-[90px] @min-[600px]:h-[130px] @min-[600px]:flex-none @min-[600px]:aspect-auto" data-image="${esc(data.image || "public/placeholder.png")}">${badges}</div><div class="menu-item__content flex flex-col items-start gap-1.5 w-full @min-[600px]:w-auto @min-[600px]:flex-1"><h3 class="menu-item__title font-josefin font-bold text-xs leading-[14px] tracking-[-0.02em] text-text-primary m-0 dark:text-text-primary-dark @min-[600px]:text-[17px] @min-[600px]:leading-[18px]">${esc(data.title)}</h3><p class="menu-item__description font-josefin font-normal text-[10px] leading-[10px] text-text-secondary m-0 dark:text-text-secondary-dark @min-[600px]:text-[15px] @min-[600px]:leading-[15px] @min-[600px]:font-semibold">${esc(componentSummary || data.description)}</p><div class="menu-item__prices flex flex-col items-start gap-1 w-full"><div class="menu-item__price flex flex-row items-center gap-1 h-[13px]"><span class="menu-item__price-value flex items-end gap-px font-mulish font-bold text-accent-soft"><span class="menu-item__currency text-[11px] leading-[13px]">R$</span><span class="menu-item__value text-[13px] leading-[13px]">${esc(money(shownPrice))}</span></span>${size}</div>${old}</div></div></a>`;
  };

  const sizeSelector = (sectionData: any) => {
    const group = groupForSection(sectionData.id);
    if (!group) return "";
    const groupDefinitions = asArray(group.definitionIds)
      .map((id: string) => definitions.find((entry) => entry.id === id))
      .filter(Boolean);
    if (groupDefinitions.length < 2) return "";
    return `<div class="size-selector flex flex-row flex-wrap gap-2.5" data-variant-group="${esc(group.id)}">${groupDefinitions
      .map((definition: any) => {
        const active = group.defaultDefinitionId === definition.id;
        const label = definition.labelKey
          ? t(definition.labelKey)
          : definition.label;
        return `<button class="size-selector__option flex h-[25px] min-w-[110px] cursor-pointer items-center justify-center rounded-md border-none px-2.5 font-alfa text-[11px] text-text-primary-dark" data-size="${esc(definition.id)}" aria-pressed="${active}" style="background-color:${active ? esc(definition.color || "#303030") : `color-mix(in srgb, ${esc(definition.color || "#303030")} 60%, white)`}">${esc(label)}${definition.detail ? ` - ${esc(definition.detail)}` : ""}</button>`;
      })
      .join("")}</div>`;
  };

  const sectionsHtml = menuSections
    .map((sectionData: any) => {
      const sectionItems = items
        .filter(
          (entry) =>
            asArray(entry.section).some(
              (value: string) =>
                value === sectionData.id || value === sectionData.title,
            ) && !asArray(entry.status).includes("Desativado"),
        )
        .sort(
          (a, b) =>
            (a.sectionOrder?.[sectionData.id] ?? a.id) -
            (b.sectionOrder?.[sectionData.id] ?? b.id),
        );
      const alpha = ((Number(sectionData.darkness) || 0) / 100).toFixed(2);
      const style = `background-color:var(--color-black-4);--veil-alpha:${alpha}`;
      const title = sectionData.labelKey
        ? t(sectionData.labelKey)
        : sectionData.title;
      return `<section class="menu-section flex flex-col items-stretch gap-4 w-full" data-section-id="${esc(String(sectionData.id))}"><div class="menu-header fade-image relative flex flex-col justify-center items-center w-full max-w-full h-[60px] overflow-hidden rounded-lg @min-[600px]:h-20 @min-[600px]:rounded-xl" data-image="${esc(String(sectionData.image || ""))}" style="${style}"><h2 class="menu-header__title relative z-[1] font-ultra font-normal text-[32px] leading-[41px] flex items-center text-center text-text-primary-dark m-0 @min-[600px]:text-[50px] @min-[600px]:leading-[64px]">${esc(title)}</h2></div>${sizeSelector(sectionData)}<div class="menu-items grid grid-cols-3 gap-2.5 w-full @min-[600px]:grid-cols-[repeat(auto-fill,minmax(min(325px,100%),1fr))] @min-[600px]:gap-5">${sectionItems.map((item) => card(item, sectionData.id)).join("")}</div></section>`;
    })
    .join("");

  return html.replace(
    /(<div class="menu-content[^"]*">)[\s\S]*?<\/div>\s*(?=<nav class="app-bar)/,
    `$1${sectionsHtml}</div>`,
  );
}

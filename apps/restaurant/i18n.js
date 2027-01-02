// Locale do protótipo: busca o catálogo do idioma em messages/ (symlink
// para packages/i18n/messages), aplica nos elementos marcados com
// data-i18n / data-i18n-attr e expõe t(chave, ...params) pros textos
// gerados por JS. Idioma salvo em restaurantSettings.locale (pt-BR/en),
// padrão pt-BR. Trocar chama setLocale(): recarrega o catálogo, reaplica
// o estático e avisa via evento "restaurant-locale" pra cada página
// re-renderizar o dinâmico — sem recarregar a página.
(() => {
  const SUPPORTED = ["pt-BR", "en"];
  const OG_LOCALE = { "pt-BR": "pt_BR", en: "en_US" };

  function storedLocale() {
    const cookie = document.cookie.match(/(?:^|; )restaurant-locale=([^;]*)/);
    if (cookie && SUPPORTED.includes(decodeURIComponent(cookie[1])))
      return decodeURIComponent(cookie[1]);
    try {
      const settings = JSON.parse(
        localStorage.getItem("restaurantSettings") || "{}",
      );
      return SUPPORTED.includes(settings.locale) ? settings.locale : "pt-BR";
    } catch {
      return "pt-BR";
    }
  }

  let locale = storedLocale();
  let messages = {};
  let loaded = false;
  let resolveReady;
  const ready = new Promise((resolve) => {
    resolveReady = resolve;
  });

  function t(key, ...params) {
    const template = messages[key];
    if (template == null) return key;
    return String(template).replace(/\{p(\d+)\}/g, (match, index) =>
      params[Number(index)] == null ? match : String(params[Number(index)]),
    );
  }

  // Parâmetros de interpolação no HTML: data-i18n-p0, data-i18n-p1, ...
  function paramsOf(element) {
    const params = [];
    for (let index = 0; ; index += 1) {
      const value = element.dataset[`i18nP${index}`];
      if (value == null) break;
      params.push(value);
    }
    return params;
  }

  function apply(root = document) {
    if (!loaded) return;
    root.querySelectorAll("[data-i18n]").forEach((element) => {
      element.textContent = t(element.dataset.i18n, ...paramsOf(element));
    });
    // data-i18n-attr="placeholder:chave;aria-label:outra_chave"
    root.querySelectorAll("[data-i18n-attr]").forEach((element) => {
      for (const pair of element.dataset.i18nAttr.split(";")) {
        const [attr, key] = pair.split(":").map((part) => part.trim());
        if (attr && key)
          element.setAttribute(attr, t(key, ...paramsOf(element)));
      }
    });
    document.documentElement.lang = locale;
    document
      .querySelector('meta[property="og:locale"]')
      ?.setAttribute("content", OG_LOCALE[locale]);
  }

  async function fetchCatalog(target) {
    const response = await fetch(`messages/${target}.json`);
    if (!response.ok) throw new Error(`messages/${target}.json`);
    return response.json();
  }

  async function setLocale(next) {
    locale = SUPPORTED.includes(next) ? next : "pt-BR";
    try {
      messages = await fetchCatalog(locale);
    } catch {
      // Sem catálogo do idioma, cai pro pt-BR; se nem ele vier, mantém o
      // texto estático do HTML em vez de trocar tudo por chave.
      if (locale !== "pt-BR") {
        locale = "pt-BR";
        try {
          messages = await fetchCatalog(locale);
        } catch {
          messages = {};
        }
      } else {
        messages = {};
      }
    }
    loaded = Object.keys(messages).length > 0;
    apply();
    dispatchEvent(new CustomEvent("restaurant-locale", { detail: { locale } }));
    resolveReady(locale);
    return locale;
  }

  // Moeda continua R$; só o número segue o idioma (60,00 × 60.00).
  function formatMoney(value) {
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  }

  // Preço guardado como texto ("60,00" ou "60.00", conforme o idioma em
  // que foi salvo) exibido no idioma atual.
  function formatPriceText(text) {
    const clean = String(text).trim();
    const value = Number(
      clean.includes(",") ? clean.replace(/\./g, "").replace(",", ".") : clean,
    );
    return Number.isFinite(value) && String(text).trim()
      ? formatMoney(value)
      : text;
  }

  function formatTime(date) {
    return new Intl.DateTimeFormat(locale, {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }

  window.restaurantI18n = {
    get locale() {
      return locale;
    },
    get loaded() {
      return loaded;
    },
    t,
    apply,
    ready,
    setLocale,
    formatMoney,
    formatPriceText,
    formatTime,
  };

  setLocale(locale);
})();

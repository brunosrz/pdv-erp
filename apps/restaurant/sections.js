// Cardápio inteiro num modelo só: o menu.json é dono das sessões
// (ordem do array, título, cor, imagem, valor do véu) e dos itens, que
// referenciam a sessão pelo id. O JS gera primeiro as sessões e cada
// uma já nasce com os itens que recebe — sessão vazia existe porque
// está no JSON, não porque tem item.
//
// Preview sem backend: o que o Perfil edita fica como override no
// localStorage (menuSections), por cima das sessões do JSON, do mesmo
// jeito que menuOverrides fica por cima dos itens. Override antigo de
// item pode trazer a sessão pelo nome: o casamento aceita id, título
// atual e títulos anteriores (aliases), pra renomear não órfã item.
(() => {
  const STORAGE_KEY = "menuSections";
  let menuPromise = null;

  const normalizeColor = (value) => {
    const text = String(value || "")
      .trim()
      .toLowerCase();
    if (/^#[0-9a-f]{6}$/.test(text)) return text;
    if (/^#[0-9a-f]{3}$/.test(text))
      return `#${[...text.slice(1)].map((digit) => digit + digit).join("")}`;
    return "";
  };

  function normalize(entry, index) {
    if (!entry || typeof entry !== "object") return null;
    const title = String(entry.title || entry.name || "").trim();
    if (!title) return null;
    return {
      id: String(entry.id || `sessao-${index + 1}`),
      title,
      labelKey: entry.labelKey || "",
      color: normalizeColor(entry.color) || "#fca336",
      image: typeof entry.image === "string" ? entry.image : "",
      darkness: Math.min(
        90,
        Math.max(0, Math.round(Number(entry.darkness) || 0)),
      ),
      aliases: Array.isArray(entry.aliases)
        ? entry.aliases.filter((alias) => typeof alias === "string" && alias)
        : [],
    };
  }

  const normalizeAll = (list) =>
    (Array.isArray(list) ? list : []).map(normalize).filter(Boolean);

  // Sessões vigentes: override do Perfil se existir, senão as do JSON.
  function resolve(jsonSections) {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (Array.isArray(stored)) {
        const sections = normalizeAll(stored);
        if (sections.length) return sections;
      }
    } catch {
      // Storage corrompido cai nas sessões do JSON.
    }
    return normalizeAll(jsonSections);
  }

  // Uma leitura só do menu.json por página: sessões já resolvidas e
  // itens crus (override/criado quem mistura é cada tela).
  function loadMenu() {
    if (window.restaurantMenu) return window.restaurantMenu.load();
    if (!menuPromise)
      menuPromise = fetch("menu.json")
        .then((response) => response.json())
        .then((data) => ({
          sections: resolve(data.sections),
          items: Array.isArray(data.items) ? data.items : [],
          optionGroups: Array.isArray(data.optionGroups)
            ? data.optionGroups
            : [],
        }));
    return menuPromise;
  }

  function save(sections) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sections));
    dispatchEvent(new Event("restaurant-sections"));
  }

  // Título padrão traduz pelo catálogo (labelKey do JSON); título que o
  // restaurante escreveu é dado dele e fica como está nos dois idiomas
  // (renomear limpa o labelKey no Perfil).
  function label(section, t) {
    return section.labelKey ? t(section.labelKey) : section.title;
  }

  function matches(section, value) {
    return (
      value === section.id ||
      value === section.title ||
      section.aliases.includes(value)
    );
  }

  function itemInSection(item, section) {
    const values = Array.isArray(item.section)
      ? item.section
      : item.section
        ? [item.section]
        : [];
    return values.some((value) => matches(section, value));
  }

  // Valor guardado no item (id ou título antigo) vira o id atual.
  function idOf(sections, value) {
    return sections.find((section) => matches(section, value))?.id || value;
  }

  // Banner é imagem + véu + título. A cor da sessão NÃO vai no banner:
  // ela representa a sessão no seletor do editor e na lista do Perfil.
  function headerStyle(section) {
    const alpha = (section.darkness / 100).toFixed(2);
    // Sem --fade-image inicial: url relativa dentro da variavel
    // resolveria contra css/ e daria 404; quem aplica a imagem e a
    // hidratacao do menu.js, com a URL ja resolvida.
    return `background-color:var(--color-black-4);--veil-alpha:${alpha}`;
  }

  window.restaurantSections = {
    loadMenu,
    resolve,
    save,
    label,
    matches,
    itemInSection,
    idOf,
    headerStyle,
    normalizeColor,
  };
})();

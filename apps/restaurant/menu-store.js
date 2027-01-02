// Resolvedor único do catálogo (menu.json v2): sessões, grupos de
// opções, itens e combos num modelo só. Leitura tolerante — JSON v1,
// override antigo com extras por nome, sizes[] e price solto migram
// na leitura; escrita sempre v2. Chave antiga nunca é apagada.
(() => {
  const LEGACY_GROUPS = {
    pizzas: "adicionais-pizzas",
    lanches: "adicionais-lanches",
    porcoes: "adicionais-porcoes",
    bebidas: "bebidas",
  };
  const SIZE_META = {
    Broto: ["broto", "restaurant_size_small", "4 fatias", "#019ac9"],
    Média: ["media", "restaurant_size_medium", "8 fatias", "#ff0059"],
    Grande: ["grande", "restaurant_size_large", "12 fatias", "#00a589"],
    Único: ["unico", "restaurant_size_single", "", "#303030"],
  };
  // Os quatro "combos" antigos eram opções fake de um grupo legado,
  // sem componentes nem preço. Combo de verdade é item kind "combo"
  // no catálogo; o grupo fake e referências salvas a ele morrem na
  // leitura, sem apagar o resto do storage do restaurante.
  const LEGACY_COMBO_GROUP = "combos-legado";
  const LEGACY_COMBO_OPTIONS = new Set([
    "pizza-grande-broto-doce",
    "pizza-media-broto-doce",
    "bebida-inclusa",
    "pizza-grande-broto-doce-bebida",
  ]);
  let promise = null;
  let cache = null;

  const asArray = (v) => (Array.isArray(v) ? v : v ? [v] : []);
  const slug = (value) =>
    String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "item";
  const readJson = (key, fallback) => {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "null");
      return value ?? fallback;
    } catch {
      return fallback;
    }
  };

  function normalizeVariant(variant, index) {
    const label = String(variant?.label || variant?.size || "Único");
    // Meta (fatias/cor/labelKey) só migra variante legada {size, price};
    // variante livre já tem id/label próprios e não ganha detalhe inventado
    // só por se chamar "Grande".
    const meta = variant?.label || variant?.id ? [] : SIZE_META[label] || [];
    return {
      id: String(variant?.id || meta[0] || slug(label) || `variante-${index}`),
      label,
      labelKey: variant?.labelKey || meta[1] || "",
      detail: String(variant?.detail || meta[2] || ""),
      color: variant?.color || meta[3] || "#fca336",
      price: String(variant?.price ?? ""),
      oldPrice: String(variant?.oldPrice ?? ""),
      // Compatibilidade de leitura pras telas em migração.
      size: label,
    };
  }

  function normalizeDefinition(definition, index) {
    if (!definition?.label) return null;
    return {
      id: String(definition.id || slug(definition.label) || `tamanho-${index}`),
      label: String(definition.label),
      labelKey: definition.labelKey || "",
      detail: String(definition.detail || ""),
      color: definition.color || "#fca336",
    };
  }

  // Grupo de medidas: quais tamanhos aparecem no seletor de quais
  // sessoes. Os tres tamanhos de pizza sao o grupo das Pizzas;
  // Porcoes pode ter outro grupinho, independente. Destaques nunca
  // entra em grupo: la nao ha seletor de tamanho.
  function normalizeVariantGroup(group, index) {
    if (!group?.title) return null;
    const definitionIds = asArray(group.definitionIds).map(String);
    return {
      id: String(group.id || slug(group.title) || `medidas-${index}`),
      title: String(group.title),
      sectionIds: asArray(group.sectionIds)
        .map(String)
        .filter((id) => id !== "destaques"),
      definitionIds,
      defaultDefinitionId: definitionIds.includes(
        String(group.defaultDefinitionId || ""),
      )
        ? String(group.defaultDefinitionId)
        : definitionIds[0] || "",
    };
  }

  function normalizeGroup(group, index) {
    if (!group?.title) return null;
    return {
      id: String(group.id || slug(group.title) || `grupo-${index}`),
      title: String(group.title),
      labelKey: group.labelKey || "",
      kind: group.kind === "choice" ? "choice" : "extra",
      required: Boolean(group.required),
      min: Math.max(0, Number(group.min) || 0),
      max: Math.max(0, Number(group.max) || 0),
      options: asArray(group.options).map((option, optionIndex) => ({
        id: String(option.id || slug(option.title) || `opcao-${optionIndex}`),
        title: String(option.title || ""),
        price: String(option.price ?? "0,00"),
        image: String(option.image || ""),
        available: option.available !== false,
      })),
    };
  }

  function cleanGroups(groups) {
    return groups
      .filter((group) => group.id !== LEGACY_COMBO_GROUP)
      .map((group) => ({
        ...group,
        options: group.options.filter(
          (option) => !LEGACY_COMBO_OPTIONS.has(option.id),
        ),
        // Grupo que só tinha opção fake some junto; grupo vazio que o
        // restaurante criou de propósito continua existindo.
        onlyLegacyOptions:
          group.options.length > 0 &&
          group.options.every((option) => LEGACY_COMBO_OPTIONS.has(option.id)),
      }))
      .filter((group) => !group.onlyLegacyOptions)
      .map(({ onlyLegacyOptions, ...group }) => group);
  }

  function cleanOptionGroups(entries) {
    return asArray(entries)
      .filter((entry) => entry?.groupId !== LEGACY_COMBO_GROUP)
      .map((entry) => {
        if (!Array.isArray(entry.optionIds)) return entry;
        return {
          ...entry,
          optionIds: entry.optionIds.filter(
            (id) => !LEGACY_COMBO_OPTIONS.has(id),
          ),
        };
      })
      .filter(
        (entry) =>
          !Array.isArray(entry.optionIds) || entry.optionIds.length > 0,
      );
  }

  function migrateItem(raw, groups, definitions = []) {
    const item = { ...raw };
    item.kind = item.kind === "combo" ? "combo" : "item";
    item.section = asArray(item.section);
    // "Desativado" virou "Indisponível": mesmo status, texto novo.
    item.status = asArray(item.status).map((status) =>
      status === "Desativado" ? "Indisponível" : status,
    );
    if (item.available === false && !item.status.includes("Indisponível"))
      item.status.push("Indisponível");
    item.available = !item.status.includes("Indisponível");
    item.division = asArray(item.division);
    item.sectionOrder =
      item.sectionOrder && typeof item.sectionOrder === "object"
        ? item.sectionOrder
        : {};
    item.components = asArray(item.components);
    let variants = asArray(item.variants).map(normalizeVariant);
    if (!variants.length)
      variants = [
        normalizeVariant(
          {
            label: "Único",
            price: item.price || "0,00",
            oldPrice: item.oldPrice,
          },
          0,
        ),
      ];
    item.variants = variants.map((variant) => {
      const definition = definitions.find((entry) => entry.id === variant.id);
      return definition
        ? {
            ...variant,
            label: definition.label,
            labelKey: definition.labelKey,
            detail: definition.detail,
            color: definition.color,
            size: definition.label,
          }
        : variant;
    });
    item.price = variants[0]?.price || item.price || "";
    item.oldPrice = variants[0]?.oldPrice || item.oldPrice || "";
    if (!Array.isArray(item.optionGroups) || item.extras) {
      item.optionGroups = [];
      for (const [legacyKey, groupId] of Object.entries(LEGACY_GROUPS)) {
        if (!item.extras?.[legacyKey]) continue;
        const names = item.extraDetails?.[legacyKey];
        const group = groups.find((entry) => entry.id === groupId);
        const entry = { groupId };
        if (Array.isArray(names) && group)
          entry.optionIds = group.options
            .filter((option) => names.includes(option.title))
            .map((option) => option.id);
        item.optionGroups.push(entry);
      }
      // divisão legada em grupo não entra: vira campo division abaixo
    }
    const divisionGroup = asArray(item.optionGroups).find(
      (entry) => entry.groupId === "divisao",
    );
    if (divisionGroup) {
      const labels = { grande: "Grande", media: "Média" };
      item.division = [
        ...new Set([
          ...item.division,
          ...(divisionGroup.optionIds || []).map((id) => labels[id] || id),
        ]),
      ];
      item.optionGroups = item.optionGroups.filter(
        (entry) => entry.groupId !== "divisao",
      );
    }
    item.optionGroups = cleanOptionGroups(item.optionGroups);
    return item;
  }

  function resolveData(data) {
    const sectionsApi = window.restaurantSections;
    const sections = sectionsApi
      ? sectionsApi.resolve(data.sections)
      : asArray(data.sections);
    const storedGroups = readJson("menuOptionGroups", null);
    const groups = cleanGroups(
      (Array.isArray(storedGroups) ? storedGroups : data.optionGroups || [])
        .map(normalizeGroup)
        .filter(Boolean),
    );
    const storedDefinitions = readJson("menuVariantDefinitions", null);
    const definitions = (
      Array.isArray(storedDefinitions)
        ? storedDefinitions
        : data.variantDefinitions || []
    )
      .map(normalizeDefinition)
      .filter(Boolean);
    const storedVariantGroups = readJson("menuVariantGroups", null);
    const variantGroups = (
      Array.isArray(storedVariantGroups)
        ? storedVariantGroups
        : data.variantGroups || []
    )
      .map(normalizeVariantGroup)
      .filter(Boolean);
    const overrides = readJson("menuOverrides", {});
    const created = readJson("menuNewItems", []);
    const items = [...asArray(data.items), ...asArray(created)]
      .map((item) =>
        migrateItem(
          { ...item, ...(overrides[item.id] || {}) },
          groups,
          definitions,
        ),
      )
      .map((item) => ({
        ...item,
        section: item.section.map((value) =>
          sectionsApi ? sectionsApi.idOf(sections, value) : value,
        ),
      }));
    return {
      version: 2,
      sections,
      variantDefinitions: definitions,
      variantGroups,
      optionGroups: groups,
      items,
    };
  }

  function load() {
    if (cache) return Promise.resolve(cache);
    if (!promise)
      promise = fetch("menu.json")
        .then((response) => response.json())
        .then((data) => {
          cache = resolveData(data);
          return cache;
        });
    return promise;
  }
  const invalidate = () => {
    promise = null;
    cache = null;
  };
  function saveGroups(groups) {
    const clean = cleanGroups(groups.map(normalizeGroup).filter(Boolean));
    localStorage.setItem("menuOptionGroups", JSON.stringify(clean));
    if (cache) cache = { ...cache, optionGroups: clean };
    dispatchEvent(new Event("restaurant-catalog"));
  }
  function saveDefinitions(definitions) {
    const clean = definitions.map(normalizeDefinition).filter(Boolean);
    localStorage.setItem("menuVariantDefinitions", JSON.stringify(clean));
    if (cache) cache = { ...cache, variantDefinitions: clean };
    dispatchEvent(new Event("restaurant-catalog"));
    return clean;
  }
  function saveVariantGroups(groups) {
    const clean = groups.map(normalizeVariantGroup).filter(Boolean);
    localStorage.setItem("menuVariantGroups", JSON.stringify(clean));
    if (cache) cache = { ...cache, variantGroups: clean };
    dispatchEvent(new Event("restaurant-catalog"));
    return clean;
  }
  function saveItem(item, isNew) {
    const clean = migrateItem(
      item,
      cache?.optionGroups || [],
      cache?.variantDefinitions || [],
    );
    delete clean.extras;
    delete clean.extraDetails;
    delete clean.sizes;
    delete clean.drinks;
    delete clean.combos;
    clean.variants = clean.variants.map(({ size, ...variant }) => variant);
    if (isNew) {
      const created = readJson("menuNewItems", []);
      created.push(clean);
      localStorage.setItem("menuNewItems", JSON.stringify(created));
    } else {
      const created = readJson("menuNewItems", []);
      const index = created.findIndex(
        (entry) => String(entry.id) === String(clean.id),
      );
      if (index >= 0) {
        created[index] = clean;
        localStorage.setItem("menuNewItems", JSON.stringify(created));
      } else {
        const overrides = readJson("menuOverrides", {});
        overrides[clean.id] = { ...clean, deleted: false };
        localStorage.setItem("menuOverrides", JSON.stringify(overrides));
      }
    }
    if (cache) {
      const items = cache.items.some(
        (entry) => String(entry.id) === String(clean.id),
      )
        ? cache.items.map((entry) =>
            String(entry.id) === String(clean.id) ? clean : entry,
          )
        : [...cache.items, clean];
      cache = { ...cache, items };
    }
    dispatchEvent(new Event("restaurant-catalog"));
    return clean;
  }
  function patchItem(id, patch) {
    const current = cache?.items.find((item) => String(item.id) === String(id));
    if (!current) return null;
    return saveItem({ ...current, ...patch }, false);
  }

  window.restaurantMenu = {
    load,
    resolveData,
    migrateItem,
    normalizeGroup,
    saveGroups,
    saveDefinitions,
    normalizeDefinition,
    saveVariantGroups,
    normalizeVariantGroup,
    saveItem,
    patchItem,
    invalidate,
    slug,
    get cache() {
      return cache;
    },
  };
})();

// Sessões vêm do menu.json (dono do cardápio inteiro), com o override
// do Perfil por cima; o render gera primeiro as sessões, na ordem, e
// cada uma já nasce com os itens que recebe.
let sections = [];
const SIZE_KEYS = {
  Broto: "restaurant_size_small",
  Média: "restaurant_size_medium",
  Grande: "restaurant_size_large",
  Único: "restaurant_size_single",
};
const STATUS_KEYS = {
  Promoção: "restaurant_status_promotion",
  Novidade: "restaurant_status_news",
  Limitado: "restaurant_status_limited",
};
const { t } = window.restaurantI18n;
const sizeLabel = (variant) =>
  typeof variant === "object"
    ? variant.labelKey
      ? t(variant.labelKey)
      : variant.label
    : t(SIZE_KEYS[variant] || variant);
const escHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

let menuItems = [];
// section/status são arrays; override antigo com string lê como [string].
const asArray = (value) =>
  Array.isArray(value) ? value : value ? [value] : [];
const savedMenuState = JSON.parse(localStorage.getItem("menuState") || "{}");
let activeFilter = savedMenuState.filter || "";
let activeSort = savedMenuState.sort || "";
// Variante ativa é por sessão: 300g em Lanches não mexe em Pizzas.
// Estado antigo guardava um tamanho global ("size") — vira o padrão.
let activeVariants =
  savedMenuState.variants && typeof savedMenuState.variants === "object"
    ? savedMenuState.variants
    : {};
const legacySize = savedMenuState.size || "Média";
function activeVariantFor(sectionId) {
  return (sectionId && activeVariants[sectionId]) || legacySize;
}
function persistMenuState() {
  localStorage.setItem(
    "menuState",
    JSON.stringify({
      filter: activeFilter,
      sort: activeSort,
      variants: activeVariants,
      query: searchInput?.value || "",
    }),
  );
}
const searchInput = document.querySelector(".search input");

function itemCard(data, sectionId = "", draggable = false) {
  const link = document.createElement("a");
  link.className =
    "menu-item flex flex-col justify-start items-stretch gap-2 bg-background-secondary no-underline dark:bg-background-secondary-dark @min-[600px]:flex-row @min-[600px]:items-center @min-[600px]:w-full @min-[600px]:h-[130px] @min-[600px]:gap-2.5";
  link.href = `editor.html?id=${data.id}`;
  link.innerHTML = `<div class="menu-item__image fade-image flex flex-col items-start p-1.5 gap-2.5 w-full aspect-square rounded-lg box-border @min-[600px]:w-[90px] @min-[600px]:h-[130px] @min-[600px]:flex-none @min-[600px]:aspect-auto" data-image="${data.image || "public/placeholder.png"}" style="--fade-image:url(${data.image || "public/placeholder.png"})"></div><div class="menu-item__content flex flex-col items-start gap-1.5 w-full @min-[600px]:w-auto @min-[600px]:flex-1"><h3 class="menu-item__title font-josefin font-bold text-xs leading-[14px] tracking-[-0.02em] text-text-primary m-0 dark:text-text-primary-dark @min-[600px]:text-[17px] @min-[600px]:leading-[18px]"></h3><p class="menu-item__description font-josefin font-normal text-[10px] leading-[10px] text-text-secondary m-0 dark:text-text-secondary-dark @min-[600px]:text-[15px] @min-[600px]:leading-[15px] @min-[600px]:font-semibold"></p><div class="menu-item__prices flex flex-col items-start gap-1 w-full"><div class="menu-item__price flex flex-row items-center gap-1 h-[13px]"><span class="menu-item__price-value flex items-end gap-px font-mulish font-bold text-accent-soft"><span class="menu-item__currency text-[11px] leading-[13px]">R$</span><span class="menu-item__value text-[13px] leading-[13px]"></span></span></div></div></div>`;
  link.querySelector(".menu-item__title").textContent = data.title;
  const componentSummary =
    data.kind === "combo" && data.components?.length
      ? data.components
          .map((component) => {
            const item = menuItems.find(
              (entry) => String(entry.id) === String(component.itemId),
            );
            if (!item)
              return `${component.quantity || 1}× ${t("restaurant_menu_component_unavailable")}`;
            return `${component.quantity || 1}× ${item.title}${item.available === false ? ` (${t("restaurant_menu_sold_out")})` : ""}`;
          })
          .join(" + ")
      : "";
  link.querySelector(".menu-item__description").textContent =
    componentSummary || data.description;
  const wanted = activeVariantFor(sectionId);
  const variant =
    data.variants?.find(
      (entry) => entry.label === wanted || entry.id === wanted,
    ) || data.variants?.[0];
  const shownPrice = variant?.price || data.price;
  const shownOld = variant?.oldPrice || data.oldPrice;
  link.querySelector(".menu-item__value").textContent =
    window.restaurantI18n.formatPriceText(shownPrice);
  if (variant) {
    const size = document.createElement("span");
    size.className =
      "menu-item__size flex items-center px-1 h-[13px] rounded-[2px] font-alfa text-[7px] leading-none text-text-primary-dark";
    size.style.backgroundColor = variant.color || "#303030";
    size.textContent = sizeLabel(variant);
    link.querySelector(".menu-item__price").append(size);
  }
  const priceNumber = (value) =>
    parseFloat(
      String(value || "")
        .replace(/\./g, "")
        .replace(",", "."),
    );
  if (shownOld && priceNumber(shownOld) > priceNumber(shownPrice)) {
    const percent = Math.round(
      (1 - priceNumber(shownPrice) / priceNumber(shownOld)) * 100,
    );
    const old = document.createElement("div");
    old.className =
      "menu-item__old-price flex flex-row items-center gap-1 h-2.5";
    old.innerHTML = `<span class="menu-item__old-value relative font-mulish font-bold text-[10px] leading-[10px] text-inactive line-through"></span><span class="menu-item__percent flex items-center py-0.5 px-1 bg-accent-soft rounded-[2px] font-mulish font-bold text-[8px] leading-[10px] h-2.5 box-border text-text-primary-dark"></span>`;
    old.querySelector(".menu-item__old-value").textContent =
      `R$ ${window.restaurantI18n.formatPriceText(shownOld)}`;
    old.querySelector(".menu-item__percent").textContent = `-${percent}%`;
    link.querySelector(".menu-item__prices").append(old);
  }
  const badges = {
    Promoção: ["promotion", "tag"],
    Novidade: ["news", "sparkles"],
    Limitado: ["limited", "timer"],
  };
  for (const status of asArray(data.status)) {
    if (!badges[status]) continue;
    const badge = document.createElement("span");
    badge.className = `badge inline-flex flex-row justify-center items-center py-[3px] px-1.5 gap-1 h-4 min-h-4 max-h-4 rounded-md text-text-primary-dark cursor-pointer ${{ promotion: "bg-promotion", news: "bg-news", limited: "bg-limited" }[badges[status][0]]}`;
    badge.innerHTML = `<i data-lucide="${badges[status][1]}" class="badge__icon w-2.5 h-2.5 flex-none text-text-primary-dark"></i><span class="badge__label font-mulish font-bold text-[8px] leading-[18px] flex items-end"></span>`;
    badge.querySelector(".badge__label").textContent = t(STATUS_KEYS[status]);
    link.querySelector(".menu-item__image").append(badge);
  }
  if (data.available === false) {
    const veil = document.createElement("span");
    veil.className =
      "pointer-events-none absolute inset-0 rounded-lg bg-black/40";
    const image = link.querySelector(".menu-item__image");
    image.classList.add("relative");
    image.append(veil);
    const soldOut = document.createElement("span");
    soldOut.className =
      "relative z-[1] inline-flex rounded-md bg-danger px-1.5 py-[3px] font-mulish text-[8px] font-bold text-text-primary-dark";
    soldOut.textContent = t("restaurant_menu_sold_out");
    image.append(soldOut);
    link.querySelector(".menu-item__prices").classList.add("opacity-50");
  }
  const actions = document.createElement("span");
  actions.className = "flex flex-wrap gap-1.5";
  actions.innerHTML = `${draggable ? `<button type="button" class="drag-handle flex h-7 w-7 cursor-grab items-center justify-center rounded-md border-0 bg-black-4 text-text-primary-dark" aria-label="${escHtml(t("restaurant_menu_drag_item", data.title))}">⠿</button>` : ""}<button type="button" class="sold-out-toggle flex h-7 cursor-pointer items-center rounded-md border-0 bg-black-4 px-2 font-mulish text-[10px] font-bold text-text-primary-dark" aria-label="${escHtml(t(data.available === false ? "restaurant_menu_mark_available" : "restaurant_menu_mark_sold_out", data.title))}">${escHtml(t(data.available === false ? "restaurant_catalog_option_available_label" : "restaurant_menu_sold_out"))}</button><button type="button" class="duplicate-item flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border-0 bg-black-4 text-text-primary-dark" aria-label="${escHtml(t("restaurant_menu_duplicate_item", data.title))}">⧉</button>`;
  link.querySelector(".menu-item__content").append(actions);
  actions
    .querySelector(".sold-out-toggle")
    .addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      window.restaurantMenu.patchItem(data.id, {
        available: data.available === false,
      });
      data.available = data.available === false;
      renderMenu(searchInput?.value || "");
      lucide.createIcons();
    });
  actions
    .querySelector(".duplicate-item")
    .addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const copy = JSON.parse(JSON.stringify(data));
      copy.id =
        Math.max(1000, ...menuItems.map((entry) => Number(entry.id) || 0)) + 1;
      copy.sectionOrder = { ...(copy.sectionOrder || {}) };
      for (const sectionIdOfCopy of asArray(copy.section)) {
        const siblings = menuItems
          .filter((entry) =>
            window.restaurantSections.itemInSection(
              entry,
              sections.find((entry2) => entry2.id === sectionIdOfCopy) || {
                id: sectionIdOfCopy,
                title: sectionIdOfCopy,
                aliases: [],
              },
            ),
          )
          .sort(
            (a, b) =>
              (a.sectionOrder?.[sectionIdOfCopy] ?? a.id) -
              (b.sectionOrder?.[sectionIdOfCopy] ?? b.id),
          );
        const position = siblings.findIndex(
          (entry) => String(entry.id) === String(data.id),
        );
        const current =
          data.sectionOrder?.[sectionIdOfCopy] ??
          (position >= 0 ? position : 0);
        copy.sectionOrder[sectionIdOfCopy] = current + 0.5;
      }
      copy.title = `${data.title} ${t("restaurant_menu_copy_suffix")}`;
      window.restaurantMenu.saveItem(copy, true);
      location.href = `editor.html?id=${copy.id}`;
    });
  const handle = actions.querySelector(".drag-handle");
  if (handle) {
    handle.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
    });
    handle.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
      event.preventDefault();
      moveItem(data, sectionId, event.key === "ArrowUp" ? -1 : 1);
    });
    handle.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const card = link;
      const list = card.parentElement;
      card.classList.add("opacity-70");
      const move = (moveEvent) => {
        const siblings = [...list.children].filter((entry) => entry !== card);
        const target = siblings.find((entry) => {
          const rect = entry.getBoundingClientRect();
          return (
            moveEvent.clientY < rect.top + rect.height / 2 &&
            moveEvent.clientX < rect.right
          );
        });
        if (target) list.insertBefore(card, target);
        else list.append(card);
      };
      const up = () => {
        removeEventListener("pointermove", move);
        removeEventListener("pointerup", up);
        card.classList.remove("opacity-70");
        persistOrder(list, sectionId);
      };
      addEventListener("pointermove", move);
      addEventListener("pointerup", up);
    });
  }
  link.dataset.itemId = data.id;
  return link;
}

function persistOrder(list, sectionId) {
  [...list.children].forEach((card, index) => {
    const item = menuItems.find(
      (entry) => String(entry.id) === card.dataset.itemId,
    );
    if (!item) return;
    item.sectionOrder = { ...(item.sectionOrder || {}), [sectionId]: index };
    window.restaurantMenu.patchItem(item.id, {
      sectionOrder: item.sectionOrder,
    });
  });
  renderMenu(searchInput?.value || "");
  lucide.createIcons();
}
function moveItem(data, sectionId, direction) {
  const items = menuItems
    .filter((entry) =>
      window.restaurantSections.itemInSection(
        entry,
        sections.find((s) => s.id === sectionId),
      ),
    )
    .sort(
      (a, b) =>
        (a.sectionOrder?.[sectionId] ?? a.id) -
        (b.sectionOrder?.[sectionId] ?? b.id),
    );
  const index = items.findIndex((entry) => entry.id === data.id);
  const target = index + direction;
  if (target < 0 || target >= items.length) return;
  [items[index], items[target]] = [items[target], items[index]];
  items.forEach((item, order) => {
    item.sectionOrder = { ...(item.sectionOrder || {}), [sectionId]: order };
    window.restaurantMenu.patchItem(item.id, {
      sectionOrder: item.sectionOrder,
    });
  });
  renderMenu(searchInput?.value || "");
  lucide.createIcons();
}

function variantSelector(items, sectionId = "") {
  const variants = [];
  for (const item of items)
    for (const variant of item.variants || [])
      if (
        item.variants.length > 1 &&
        !variants.some((entry) => entry.label === variant.label)
      )
        variants.push(variant);
  if (variants.length < 2) return null;
  const selector = document.createElement("div");
  selector.className = "size-selector flex flex-row flex-wrap gap-2.5";
  selector.innerHTML = variants
    .map((variant) => {
      const active = activeVariantFor(sectionId) === variant.label;
      const veil = document.body.classList.contains("dark") ? "black" : "white";
      return `<button type="button" class="size-selector__option flex h-[25px] min-w-[110px] cursor-pointer items-center justify-center rounded-md border-none px-2.5 font-alfa text-[11px] text-text-primary-dark" data-size="${escHtml(variant.label)}" aria-pressed="${active}" style="background-color:${active ? variant.color : `color-mix(in srgb, ${variant.color} 60%, ${veil})`}">${escHtml(sizeLabel(variant))}${variant.detail ? ` - ${escHtml(variant.detail)}` : ""}</button>`;
    })
    .join("");
  selector.querySelectorAll(".size-selector__option").forEach((button) =>
    button.addEventListener("click", () => {
      if (sectionId) activeVariants[sectionId] = button.dataset.size;
      else
        for (const section of sections)
          activeVariants[section.id] = button.dataset.size;
      persistMenuState();
      renderMenu(searchInput?.value || "");
      lucide.createIcons();
    }),
  );
  return selector;
}

function renderMenu(query = "") {
  const content = document.querySelector(".menu-content");
  content.innerHTML = "";
  const term = normalize(query.trim());
  if (term || activeFilter || activeSort) {
    const seen = new Set();
    const sizeSelector = variantSelector(menuItems);
    if (sizeSelector) content.append(sizeSelector);
    const list = document.createElement("div");
    list.className =
      "menu-items grid grid-cols-3 gap-2.5 w-full @min-[600px]:grid-cols-[repeat(auto-fill,minmax(min(325px,100%),1fr))] @min-[600px]:gap-5";
    const price = (data) =>
      parseFloat(
        String(
          (
            data.variants?.find((v) => v.label === activeVariantFor("")) ||
            data.variants?.[0]
          )?.price || data.price,
        ).replace(",", "."),
      );
    const sorted = [...menuItems].sort((a, b) =>
      activeSort === "lowest"
        ? price(a) - price(b)
        : activeSort === "highest"
          ? price(b) - price(a)
          : activeSort === "recent"
            ? b.id - a.id
            : a.id - b.id,
    );
    for (const data of sorted) {
      if (
        term &&
        !normalize(
          `${data.title} ${data.description} ${asArray(data.section)
            .map((value) => {
              const section = sections.find((entry) =>
                window.restaurantSections.matches(entry, value),
              );
              return section
                ? `${section.title} ${window.restaurantSections.label(section, t)}`
                : value;
            })
            .join(" ")}`,
        ).includes(term)
      )
        continue;
      if (activeFilter && !asArray(data.status).includes(activeFilter))
        continue;
      const key = normalize(data.title.replace(/ \+ Bebida$/, ""));
      if (seen.has(key)) continue;
      seen.add(key);
      list.append(itemCard(data, asArray(data.section)[0] || ""));
    }
    if (!list.children.length) {
      const empty = document.createElement("p");
      empty.className =
        "menu-empty font-mulish text-text-primary dark:text-text-primary-dark";
      empty.textContent = t("restaurant_menu_none_found");
      content.append(empty);
    } else content.append(list);
    hydrateFadeImages(content);
    return;
  }
  for (const sectionData of sections) {
    const section = document.createElement("section");
    section.className = "menu-section flex flex-col items-stretch gap-4 w-full";
    section.dataset.sectionId = sectionData.id;
    section.innerHTML = `<div class="menu-header fade-image relative flex flex-col justify-center items-center w-full max-w-full h-[60px] overflow-hidden rounded-lg @min-[600px]:h-20 @min-[600px]:rounded-xl" data-image="${sectionData.image || ""}" style="${window.restaurantSections.headerStyle(sectionData)}"><h2 class="menu-header__title relative z-[1] font-ultra font-normal text-[32px] leading-[41px] flex items-center text-center text-text-primary-dark m-0 @min-[600px]:text-[50px] @min-[600px]:leading-[64px]"></h2></div><div class="menu-items grid grid-cols-3 gap-2.5 w-full @min-[600px]:grid-cols-[repeat(auto-fill,minmax(min(325px,100%),1fr))] @min-[600px]:gap-5"></div>`;
    section.querySelector(".menu-header__title").textContent =
      window.restaurantSections.label(sectionData, t);
    const list = section.querySelector(".menu-items");
    const price = (data) =>
      parseFloat(
        String(
          (
            data.variants?.find(
              (v) => v.label === activeVariantFor(sectionData.id),
            ) || data.variants?.[0]
          )?.price || data.price,
        ).replace(",", "."),
      );
    const items = menuItems
      .filter((entry) =>
        window.restaurantSections.itemInSection(entry, sectionData),
      )
      .sort((a, b) =>
        activeSort === "lowest"
          ? price(a) - price(b)
          : activeSort === "highest"
            ? price(b) - price(a)
            : activeSort === "recent"
              ? b.id - a.id
              : (a.sectionOrder?.[sectionData.id] ?? a.id) -
                (b.sectionOrder?.[sectionData.id] ?? b.id),
      );
    const selector = variantSelector(items, sectionData.id);
    if (selector) section.insertBefore(selector, list);
    for (const data of items) {
      list.append(itemCard(data, sectionData.id, true));
    }
    content.append(section);
  }
  hydrateFadeImages(content);
}

// Fade-in das imagens: a camada só aparece quando a imagem carrega
// (ou falha), sem deslocar nada — o espaço já está reservado.
function hydrateFadeImages(root = document) {
  for (const element of root.querySelectorAll(".fade-image:not(.is-loaded)")) {
    const source = element.dataset.image;
    if (!source) {
      element.classList.add("is-loaded");
      continue;
    }
    // URL dentro de variável CSS resolve relativo à folha de estilo
    // (css/), não à página: absolutiza antes de aplicar.
    const resolved = new URL(source, location.href).href;
    element.style.setProperty("--fade-image", `url("${resolved}")`);
    const image = new Image();
    image.onload = image.onerror = () => element.classList.add("is-loaded");
    image.src = resolved;
    if (image.complete) element.classList.add("is-loaded");
  }
}
hydrateFadeImages();

Promise.all([
  window.restaurantSections.loadMenu(),
  window.restaurantI18n.ready,
]).then(([{ sections: menuSections, items }]) => {
  sections = menuSections;
  menuItems = items.filter(
    (item) => !item.deleted && !item.status.includes("Desativado"),
  );
  if (searchInput && savedMenuState.query)
    searchInput.value = savedMenuState.query;
  syncFilterLabels();
  renderMenu(searchInput?.value || "");
  lucide.createIcons();
  const sectionId = new URLSearchParams(location.search).get("section");
  if (sectionId)
    document
      .querySelector(`[data-section-id="${sectionId}"]`)
      ?.scrollIntoView({ behavior: "smooth" });
});

const FILTER_LABEL_KEYS = {
  "": "restaurant_menu_filter_none",
  Promoção: "restaurant_menu_filter_promotions",
  Novidade: "restaurant_menu_filter_news",
  Limitado: "restaurant_menu_filter_limited",
};
const SORT_LABEL_KEYS = {
  "": "restaurant_menu_sort_none",
  recent: "restaurant_menu_sort_recent",
  lowest: "restaurant_menu_sort_lowest_price",
  highest: "restaurant_menu_sort_highest_price",
};
function syncFilterLabels() {
  document.querySelector(".filter-label").textContent = t(
    FILTER_LABEL_KEYS[activeFilter] || FILTER_LABEL_KEYS[""],
  );
  document.querySelector(".listing-label").textContent = t(
    SORT_LABEL_KEYS[activeSort] || SORT_LABEL_KEYS[""],
  );
}
addEventListener("restaurant-locale", () => {
  if (!menuItems.length) return;
  syncFilterLabels();
  renderMenu(searchInput?.value || "");
  lucide.createIcons();
});

const normalize = (text) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

function filterMenu(query) {
  renderMenu(query);
}

searchInput?.addEventListener("input", (event) => {
  persistMenuState();
  filterMenu(event.target.value);
});

document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput?.focus();
    searchInput?.select();
  }
  if (event.key === "Escape") {
    document
      .querySelectorAll(".dropdown__menu")
      .forEach((menu) => menu.classList.remove("open"));
  }
  if (event.key === "Escape" && document.activeElement === searchInput) {
    searchInput.value = "";
    filterMenu("");
    searchInput.blur();
  }
});

for (const button of document.querySelectorAll(".dropdown__menu button")) {
  button.addEventListener("click", () => {
    if ("filter" in button.dataset) {
      const value = button.dataset.filter;
      activeFilter = activeFilter === value ? "" : value;
    }
    if ("sort" in button.dataset) activeSort = button.dataset.sort;
    syncFilterLabels();
    persistMenuState();
    renderMenu(searchInput?.value || "");
    lucide.createIcons();
  });
}

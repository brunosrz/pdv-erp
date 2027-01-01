const sections = [
  ["Destaques", "public/menu-header.jpg"],
  ["Pizzas", "public/menu-header_2.jpg"],
  ["Lanches", "public/menu-header_3.jpg"],
  ["Porções", "public/menu-header_4.jpg"],
];

let menuItems = [];
let activeFilter = "";
let activeSort = "";
let activeSize = "Média";
const searchInput = document.querySelector(".search input");

function itemCard(data) {
  const link = document.createElement("a");
  link.className = "menu-item";
  link.href = `editor.html?id=${data.id}`;
  link.innerHTML = `<div class="menu-item__image" style="background-image:url(${data.image})"></div><div class="menu-item__content"><h3 class="menu-item__title"></h3><p class="menu-item__description"></p><div class="menu-item__prices"><div class="menu-item__price"><span class="menu-item__price-value"><span class="menu-item__currency">R$</span><span class="menu-item__value"></span></span></div></div></div>`;
  link.querySelector(".menu-item__title").textContent = data.title;
  link.querySelector(".menu-item__description").textContent = data.description;
  const variant =
    data.variants?.find((entry) => entry.size === activeSize) ||
    data.variants?.[0];
  const shownPrice = variant?.price || data.price;
  const shownOld = variant?.oldPrice || data.oldPrice;
  link.querySelector(".menu-item__value").textContent = shownPrice;
  if (variant) {
    const size = document.createElement("span");
    size.className = `menu-item__size menu-item__size--${variant.size === "Grande" ? "large" : variant.size === "Broto" ? "small" : "medium"}`;
    size.textContent = variant.size;
    link.querySelector(".menu-item__price").append(size);
  }
  if (shownOld) {
    const price = (value) => parseFloat(String(value).replace(",", "."));
    const percent = Math.round((1 - price(shownPrice) / price(shownOld)) * 100);
    const old = document.createElement("div");
    old.className = "menu-item__old-price";
    old.innerHTML = `<span class="menu-item__old-value"></span><span class="menu-item__percent"></span>`;
    old.querySelector(".menu-item__old-value").textContent = `R$ ${shownOld}`;
    old.querySelector(".menu-item__percent").textContent = `-${percent}%`;
    link.querySelector(".menu-item__prices").append(old);
  }
  const badges = {
    Promoção: ["promotion", "tag"],
    Novidade: ["news", "sparkles"],
    Limitado: ["limited", "timer"],
  };
  if (badges[data.status]) {
    const badge = document.createElement("span");
    badge.className = `badge badge--${badges[data.status][0]}`;
    badge.innerHTML = `<i data-lucide="${badges[data.status][1]}" class="badge__icon"></i><span class="badge__label"></span>`;
    badge.querySelector(".badge__label").textContent = data.status;
    link.querySelector(".menu-item__image").append(badge);
  }
  return link;
}

function renderMenu(query = "") {
  const content = document.querySelector(".menu-content");
  content.innerHTML = "";
  const term = normalize(query.trim());
  if (term || activeFilter) {
    const seen = new Set();
    const list = document.createElement("div");
    list.className = "menu-items";
    const price = (data) =>
      parseFloat(
        String(
          (
            data.variants?.find((v) => v.size === activeSize) ||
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
        !normalize(`${data.title} ${data.description}`).includes(term)
      )
        continue;
      if (activeFilter && data.status !== activeFilter) continue;
      const key = normalize(data.title.replace(/ \+ Bebida$/, ""));
      if (seen.has(key)) continue;
      seen.add(key);
      list.append(itemCard(data));
    }
    content.append(list);
    return;
  }
  for (const [name, header] of sections) {
    const section = document.createElement("section");
    section.className = "menu-section";
    const availableSizes =
      name === "Pizzas"
        ? [
            ["Broto", "4F", "small"],
            ["Média", "8F", "medium"],
            ["Grande", "12F", "large"],
          ].filter(([label]) =>
            menuItems.some((entry) =>
              entry.variants?.some((variant) => variant.size === label),
            ),
          )
        : [];
    section.innerHTML = `<div class="menu-header" style="background-image:url(${header})"><h2 class="menu-header__title">${name}</h2></div>${availableSizes.length ? `<div class="size-selector">${availableSizes.map(([label, slices, tone]) => `<button class="size-selector__option size-selector__option--${tone}${activeSize === label ? " size-selector__option--active" : ""}" data-size="${label}">${label} - ${slices}</button>`).join("")}</div>` : ""}<div class="menu-items"></div>`;
    for (const button of section.querySelectorAll(".size-selector__option")) {
      button.addEventListener("click", () => {
        activeSize = button.dataset.size;
        renderMenu(searchInput?.value || "");
        lucide.createIcons();
      });
    }
    const list = section.querySelector(".menu-items");
    const price = (data) =>
      parseFloat(
        String(
          (
            data.variants?.find((v) => v.size === activeSize) ||
            data.variants?.[0]
          )?.price || data.price,
        ).replace(",", "."),
      );
    const items = menuItems
      .filter((entry) => entry.section === name)
      .sort((a, b) =>
        activeSort === "lowest"
          ? price(a) - price(b)
          : activeSort === "highest"
            ? price(b) - price(a)
            : activeSort === "recent"
              ? b.id - a.id
              : a.id - b.id,
      );
    for (const data of items) {
      list.append(itemCard(data));
    }
    content.append(section);
  }
}

fetch("menu.json")
  .then((response) => response.json())
  .then((items) => {
    const overrides = JSON.parse(localStorage.getItem("menuOverrides") || "{}");
    menuItems = items.map((item) => ({
      ...item,
      ...(overrides[item.id] || {}),
    }));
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

searchInput?.addEventListener("input", (event) =>
  filterMenu(event.target.value),
);

document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput?.focus();
    searchInput?.select();
  }
  if (event.key === "Escape" && document.activeElement === searchInput) {
    searchInput.value = "";
    filterMenu("");
    searchInput.blur();
  }
});

for (const button of document.querySelectorAll(".dropdown__menu button")) {
  button.addEventListener("click", () => {
    const label = button.textContent.trim();
    const filters = {
      "Sem filtro": "",
      Promoções: "Promoção",
      Novidades: "Novidade",
      Limitados: "Limitado",
    };
    const sorts = {
      "Sem ordenação": "",
      "Mais Recentes": "recent",
      "Menor Preço": "lowest",
      "Maior Preço": "highest",
    };
    if (label in filters) {
      activeFilter = activeFilter === filters[label] ? "" : filters[label];
      document.querySelector(".filter-button").textContent = `⚙ ${label}`;
    }
    if (label in sorts) {
      activeSort = sorts[label];
      document.querySelector(".listing-button").textContent = `${label} ▾`;
    }
    renderMenu(searchInput?.value || "");
    lucide.createIcons();
  });
}

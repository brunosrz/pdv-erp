// Editor e novo item: estado, seletores, adicionais, imagem e salvar.
const isNewItem = /new-item(\.html)?$/.test(location.pathname);
const itemId = new URLSearchParams(location.search).get("id");
const extraKeys = ["pizzas", "lanches", "porcoes", "bebidas", "combos"];
const slices = { Broto: 4, Média: 8, Grande: 12 };
const SIZE_KEYS = {
  Broto: "restaurant_size_small",
  Média: "restaurant_size_medium",
  Grande: "restaurant_size_large",
  Único: "restaurant_size_single",
};
const { t } = window.restaurantI18n;
const fieldClass =
  "editor__field flex flex-col gap-3 border-2 border-solid border-text-primary rounded-xl p-3 bg-text-primary-dark w-full max-w-full box-border h-auto dark:bg-background-primary-dark dark:border-text-primary-dark dark:text-text-primary-dark [&_input]:bg-transparent [&_input]:border-0 [&_input]:text-text-primary dark:[&_input]:text-text-primary-dark [&_input]:font-inherit";
const activeClass = {
  Novidade: "bg-news",
  Promoção: "bg-promotion",
  Limitado: "bg-limited",
  Desativado: "bg-black-5",
  Único: "bg-black-5",
  Grande: "bg-size-large",
  Média: "bg-size-medium",
  Broto: "bg-size-small",
};
// Seletores em grade são todos multi-seleção com array (JSON manda).
const state = {
  status: [],
  sizes: ["Único"],
  division: [],
  section: [],
  prices: {},
};
const asArray = (value) =>
  Array.isArray(value) ? value : value ? [value] : [];
let baseItem = null;

const grids = [...document.querySelectorAll(".selector-grid")];
const groupNames = ["status", "sizes", "division", "section"];
grids.forEach((grid, index) => {
  grid.dataset.group = groupNames[index];
  grid.querySelectorAll(".selector-option").forEach((button) => {
    button.type = "button";
    button.dataset.value =
      button.querySelector("[data-value]")?.dataset.value ||
      button.textContent.trim();
  });
});
document
  .querySelector(".editor__form")
  ?.addEventListener("submit", (event) => event.preventDefault());

// Sessões do editor são as mesmas do cardápio (sections.js): o que o
// restaurante criou/renomeou/reordenou no Perfil aparece aqui, na
// mesma ordem e com a mesma cor. Valor guardado é o id da sessão.
let menuSections = [];
function buildSectionOptions() {
  const grid = grids[groupNames.indexOf("section")];
  if (!grid) return;
  grid.innerHTML = menuSections
    .map(
      (section) =>
        `<button type="button" class="selector-option flex flex-row justify-center items-center px-4 gap-1 w-full h-[30px] border-0 rounded-md font-mulish font-bold text-[15px] text-text-primary-dark cursor-pointer box-border bg-black-4" data-value="${section.id}"><span></span></button>`,
    )
    .join("");
  grid.querySelectorAll(".selector-option").forEach((button, index) => {
    button.querySelector("span").textContent = window.restaurantSections.label(
      menuSections[index],
      t,
    );
  });
}

function paintSelectors() {
  for (const grid of grids) {
    const group = grid.dataset.group;
    for (const button of grid.querySelectorAll(".selector-option")) {
      const value = button.dataset.value;
      const active = state[group].includes(value);
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
      for (const cls of Object.values(activeClass))
        button.classList.remove(cls);
      button.classList.remove("bg-black-4");
      if (group === "section") {
        // Cor da sessão representa a sessão no seletor: chip ativo na
        // cor dela, texto claro ou escuro pelo contraste da cor.
        const section = menuSections.find((entry) => entry.id === value);
        button.style.backgroundColor = active ? section?.color || "" : "";
        if (active && section?.color) {
          const value255 = parseInt(section.color.slice(1, 7), 16);
          const luminance =
            (0.299 * ((value255 >> 16) & 255) +
              0.587 * ((value255 >> 8) & 255) +
              0.114 * (value255 & 255)) /
            255;
          // Limiar alto de proposito: texto branco continua legivel
          // em cor media/clara (laranja #fca336 incluido); so cor
          // quase branca pede texto escuro.
          button.style.color =
            luminance > 0.85
              ? "var(--color-text-primary)"
              : "var(--color-text-primary-dark)";
        } else button.style.color = "";
        if (!active) button.classList.add("bg-black-4");
      } else {
        button.classList.add(active ? activeClass[value] : "bg-black-4");
      }
    }
  }
}

// Mascara monetaria: vazio mostra 00,00, so numeros entram da
// direita (centavos primeiro) e casa nao usada fica com 0 —
// 7,99 exibe 07,99. O estado guarda o valor canonico sem o zero
// de preenchimento ("7,99"), vazio quando zerado.
const moneyCents = (value) =>
  Math.round(
    (Number(
      String(value || "")
        .replace(/\./g, "")
        .replace(",", "."),
    ) || 0) * 100,
  );
const maskMoney = (cents) => {
  const integer = String(Math.floor(cents / 100))
    .padStart(2, "0")
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${integer},${String(cents % 100).padStart(2, "0")}`;
};
const canonicalMoney = (cents) =>
  cents
    ? `${Math.floor(cents / 100)},${String(cents % 100).padStart(2, "0")}`
    : "";

function priceFields() {
  const sizes = [
    ...(state.sizes.includes("Único") ? [null] : []),
    ...["Broto", "Média", "Grande"].filter((size) =>
      state.sizes.includes(size),
    ),
  ];
  document.querySelector(".editor__variants").innerHTML = sizes
    .map((size) => {
      const key = size || "Único";
      const price = state.prices[key] || {};
      return `<div class="flex flex-col gap-3">
        <h2>${size ? t("restaurant_editor_price_heading", t(SIZE_KEYS[size]), t("restaurant_editor_slices", slices[size])) : t("restaurant_editor_price_label")}</h2>
        <div class="editor__prices flex gap-[25px] w-full max-w-full box-border h-auto [&>*]:flex-1 [&>*]:min-w-0">
          <label class="${fieldClass}"><span>${t("restaurant_editor_regular_price_label")}</span><input inputmode="numeric" autocomplete="off" data-price-size="${key}" data-price-kind="oldPrice" value="R$ ${maskMoney(moneyCents(price.oldPrice || price.price))}" /></label>
          <label class="${fieldClass}"><span>${t("restaurant_editor_promotional_price_label")}</span><input class="!text-accent-soft font-bold" inputmode="numeric" autocomplete="off" data-price-size="${key}" data-price-kind="price" value="R$ ${maskMoney(moneyCents(price.price))}" /></label>
        </div>
      </div>`;
    })
    .join("");
  for (const input of document.querySelectorAll("[data-price-size]")) {
    input.addEventListener("input", () => {
      const digits = input.value.replace(/\D/g, "").slice(0, 9);
      const cents = Number(digits) || 0;
      input.value = `R$ ${maskMoney(cents)}`;
      input.setSelectionRange(input.value.length, input.value.length);
      const key = input.dataset.priceSize;
      state.prices[key] = state.prices[key] || {};
      state.prices[key][input.dataset.priceKind] = canonicalMoney(cents);
      refreshErrors();
    });
  }
}

for (const grid of grids) {
  grid.addEventListener("click", (event) => {
    const button = event.target.closest(".selector-option");
    if (!button) return;
    const group = grid.dataset.group;
    const value = button.dataset.value;
    state[group] = state[group].includes(value)
      ? state[group].filter((entry) => entry !== value)
      : [...state[group], value];
    if (group === "sizes") priceFields();
    paintSelectors();
    refreshErrors();
  });
}

// Adicionais, bebidas e combos (combos é radio: um ativo por vez).
function paintExtraGroup(group) {
  group.querySelector(".extra-check").textContent = group.querySelector(
    ".extra-toggle.is-active",
  )
    ? "✓"
    : "";
}
document.querySelectorAll(".extra-group").forEach((group, groupIndex) => {
  group.dataset.extraKey = extraKeys[groupIndex];
  group.querySelectorAll(".extra-toggle").forEach((button) => {
    button.addEventListener("click", () => {
      const wasActive = button.classList.contains("is-active");
      if (group.dataset.extraKey === "combos") {
        group.querySelectorAll(".extra-toggle").forEach((entry) => {
          entry.classList.remove("is-active");
          entry.textContent = "+";
        });
      }
      button.classList.toggle("is-active", !wasActive);
      button.textContent = wasActive ? "+" : "×";
      paintExtraGroup(group);
    });
  });
});

function extrasState() {
  const extras = {};
  const details = {};
  document.querySelectorAll(".extra-group").forEach((group) => {
    const active = [...group.querySelectorAll(".extra-item")]
      .filter((item) => item.querySelector(".extra-toggle.is-active"))
      .map((item) => item.querySelector("p").firstChild.textContent.trim());
    extras[group.dataset.extraKey] = active.length > 0;
    details[group.dataset.extraKey] = active;
  });
  return { extras, extraDetails: details };
}

// Imagem: editar (modal + drag and drop) e Fancybox só com imagem de verdade.
const imageBox = document.querySelector(".editor__image");
const uploadModal = document.querySelector(".upload-modal");
const uploadBox = document.querySelector(".upload-box");
const fileInput = document.createElement("input");
fileInput.type = "file";
fileInput.accept =
  "image/png,image/jpeg,image/gif,image/webp,image/svg+xml,image/avif,.png,.jpg,.jpeg,.gif,.webp,.svg,.avif";
fileInput.hidden = true;
document.body.append(fileInput);
function setImage(src) {
  imageBox.style.backgroundImage = `url(${src || "public/placeholder.png"})`;
  imageBox.dataset.image = src || "";
  refreshErrors();
}
const isSupportedImage = (file) =>
  /\.(png|jpe?g|gif|webp|svg|avif)$/i.test(file.name) ||
  file.type.startsWith("image/");
fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  if (!file || !isSupportedImage(file)) return;
  const reader = new FileReader();
  reader.onload = () => {
    setImage(reader.result);
    uploadModal.hidden = true;
  };
  reader.readAsDataURL(file);
});
document.querySelector(".editor__edit")?.addEventListener("click", () => {
  uploadModal.hidden = false;
});
uploadBox?.addEventListener("click", () => fileInput.click());
uploadModal?.addEventListener("click", (event) => {
  if (event.target === uploadModal) uploadModal.hidden = true;
});
["dragover", "dragleave", "drop"].forEach((name) =>
  uploadBox?.addEventListener(name, (event) => {
    event.preventDefault();
    uploadBox.classList.toggle("is-drag", name === "dragover");
    if (name === "drop") {
      const file = event.dataTransfer.files[0];
      if (!file || !isSupportedImage(file)) return;
      const reader = new FileReader();
      reader.onload = () => {
        setImage(reader.result);
        uploadModal.hidden = true;
      };
      reader.readAsDataURL(file);
    }
  }),
);
imageBox?.addEventListener("click", (event) => {
  if (event.target.closest("button") || !imageBox.dataset.image) return;
  Fancybox.show([{ src: imageBox.dataset.image, type: "image" }]);
});

// Excluir com confirmação. Item novo ainda não existe: botão desabilitado.
const deleteButton = document.querySelector(".editor__delete");
const deleteModal = document.querySelector(".delete-modal");
if (isNewItem && deleteButton) {
  deleteButton.disabled = true;
  const syncDeleteTitle = () => {
    deleteButton.title = t("restaurant_editor_new_item_not_saved");
  };
  window.restaurantI18n.ready.then(syncDeleteTitle);
  addEventListener("restaurant-locale", syncDeleteTitle);
  deleteButton.classList.add("opacity-50", "cursor-not-allowed");
}
deleteButton?.addEventListener("click", () => {
  if (!isNewItem) deleteModal.hidden = false;
});
document.querySelector(".delete-cancel")?.addEventListener("click", () => {
  deleteModal.hidden = true;
});
deleteModal?.addEventListener("click", (event) => {
  if (event.target === deleteModal) deleteModal.hidden = true;
});
document.querySelector(".delete-confirm")?.addEventListener("click", () => {
  const data = JSON.parse(localStorage.getItem("menuOverrides") || "{}");
  data[itemId] = { ...(data[itemId] || {}), deleted: true };
  localStorage.setItem("menuOverrides", JSON.stringify(data));
  showFeedback(t("restaurant_editor_item_deleted"));
  setTimeout(() => (location.href = "menu.html"), 450);
});

function showFeedback(text) {
  document.querySelectorAll(".feedback-toast").forEach((old) => old.remove());
  const toast = document.createElement("div");
  toast.className =
    "feedback-toast fixed left-1/2 bottom-20 z-[80] max-w-[90vw] -translate-x-1/2 rounded-md bg-black-1 px-4 py-2 text-center font-mulish font-bold text-text-primary-dark shadow-lg dark:bg-paper dark:text-black-1";
  toast.textContent = text;
  toast.setAttribute("role", "alert");
  document.body.append(toast);
  requestAnimationFrame(() => toast.classList.add("is-visible"));
}

// Obrigatórios pra criar/salvar: título, descrição, preço, sessão e imagem.
let attemptedSave = false;
const titleInput = () => document.querySelector(".editor__field input");
const descriptionInput = () =>
  document.querySelector(".editor__field textarea");
const priceValue = (value) =>
  Number(
    String(value || "")
      .replace(/\./g, "")
      .replace(",", "."),
  ) || 0;
const effectivePrice = (price) =>
  priceValue(price?.price) > 0 ? price.price : price?.oldPrice || "";

function missingFields() {
  const missing = [];
  const image = imageBox?.dataset.image || "";
  if (!image || image.includes("placeholder.png"))
    missing.push({
      label: t("restaurant_editor_missing_image"),
      mark: imageBox,
      focus: document.querySelector(".editor__edit"),
    });
  if (!titleInput()?.value.trim())
    missing.push({
      label: t("restaurant_editor_missing_title"),
      mark: titleInput()?.closest(".editor__field"),
      focus: titleInput(),
    });
  if (!descriptionInput()?.value.trim())
    missing.push({
      label: t("restaurant_editor_missing_description"),
      mark: descriptionInput()?.closest(".editor__field"),
      focus: descriptionInput(),
    });
  if (!state.sizes.length)
    missing.push({
      label: t("restaurant_editor_missing_size"),
      mark: grids[groupNames.indexOf("sizes")],
      focus:
        grids[groupNames.indexOf("sizes")]?.querySelector(".selector-option"),
    });
  else if (
    !state.sizes.some(
      (size) => priceValue(effectivePrice(state.prices[size])) > 0,
    )
  )
    missing.push({
      label: t("restaurant_editor_missing_price"),
      mark: document.querySelector(".editor__variants"),
      focus: document.querySelector("[data-price-size]"),
    });
  if (!state.section.length)
    missing.push({
      label: t("restaurant_editor_missing_section"),
      mark: grids[groupNames.indexOf("section")],
      focus:
        grids[groupNames.indexOf("section")]?.querySelector(".selector-option"),
    });
  return missing;
}

function paintErrors(missing) {
  const marked = new Set(missing.map((entry) => entry.mark));
  const candidates = [
    imageBox,
    titleInput()?.closest(".editor__field"),
    descriptionInput()?.closest(".editor__field"),
    document.querySelector(".editor__variants"),
    ...grids,
  ];
  for (const element of candidates) {
    if (!element) continue;
    const invalid = marked.has(element);
    element.style.borderWidth = invalid ? "4px" : "";
    element.style.borderStyle = invalid ? "solid" : "";
    element.style.borderColor = invalid
      ? `var(--color-text-primary${document.body.classList.contains("dark") ? "-dark" : ""})`
      : "";
    if (invalid) element.setAttribute("aria-invalid", "true");
    else element.removeAttribute("aria-invalid");
  }
}

function refreshErrors() {
  if (attemptedSave) paintErrors(missingFields());
}
for (const input of [titleInput(), descriptionInput()])
  input?.addEventListener("input", refreshErrors);

document.querySelector(".editor__save")?.addEventListener("click", () => {
  attemptedSave = true;
  const missing = missingFields();
  paintErrors(missing);
  if (missing.length) {
    const labels = missing.map((entry) => entry.label);
    const list = new Intl.ListFormat(window.restaurantI18n.locale, {
      type: "conjunction",
    }).format(labels);
    showFeedback(t("restaurant_editor_missing_fields", list));
    missing[0].focus?.focus();
    missing[0].mark?.scrollIntoView({ block: "center", behavior: "smooth" });
    return;
  }
  const title = titleInput().value.trim();
  const { extras, extraDetails } = extrasState();
  const variants = ["Broto", "Média", "Grande"]
    .filter((size) => state.sizes.includes(size))
    .map((size) => {
      const price = state.prices[size] || {};
      const variant = { size, price: effectivePrice(price) || "0,00" };
      if (price.oldPrice && price.oldPrice !== price.price)
        variant.oldPrice = price.oldPrice;
      return variant;
    });
  const single = state.prices["Único"] || {};
  const item = {
    title,
    description: descriptionInput().value.trim(),
    image: imageBox.dataset.image,
    section: state.section,
    status: state.status,
    sizes: state.sizes,
    division: state.division,
    extras,
    extraDetails,
    variants,
    price: state.sizes.includes("Único")
      ? effectivePrice(single) || "0,00"
      : undefined,
    oldPrice:
      state.sizes.includes("Único") && single.oldPrice !== single.price
        ? single.oldPrice
        : undefined,
  };
  if (isNewItem) {
    const created = JSON.parse(localStorage.getItem("menuNewItems") || "[]");
    const id =
      Math.max(1000, ...created.map((entry) => Number(entry.id) || 0)) + 1;
    created.push({ id, ...item });
    localStorage.setItem("menuNewItems", JSON.stringify(created));
  } else {
    const data = JSON.parse(localStorage.getItem("menuOverrides") || "{}");
    data[itemId] = { ...(data[itemId] || {}), ...item, deleted: false };
    localStorage.setItem("menuOverrides", JSON.stringify(data));
  }
  showFeedback(t("restaurant_editor_item_saved"));
  setTimeout(() => (location.href = "menu.html"), 450);
});

async function loadItem() {
  const [menu] = await Promise.all([
    window.restaurantSections.loadMenu(),
    window.restaurantI18n.ready,
  ]);
  menuSections = menu.sections;
  buildSectionOptions();
  if (isNewItem) {
    paintSelectors();
    priceFields();
    document
      .querySelectorAll(".extra-group")
      .forEach((group) => paintExtraGroup(group));
    return;
  }
  const items = menu.items;
  const created = JSON.parse(localStorage.getItem("menuNewItems") || "[]");
  const base =
    [...items, ...created].find((entry) => String(entry.id) === itemId) ||
    items[0];
  const overrides = JSON.parse(localStorage.getItem("menuOverrides") || "{}");
  baseItem = { ...base, ...(overrides[itemId] || {}) };
  setImage(baseItem.image || "");
  document.querySelector(".editor__field input").value = baseItem.title || "";
  document.querySelector(".editor__field textarea").value =
    baseItem.description || "";
  state.status = asArray(baseItem.status);
  state.section = asArray(baseItem.section).map((value) =>
    window.restaurantSections.idOf(menuSections, value),
  );
  state.division = asArray(baseItem.division);
  state.sizes = [
    ...(baseItem.price !== undefined && baseItem.price !== "" ? ["Único"] : []),
    ...(baseItem.variants || []).map((variant) => variant.size),
  ];
  if (!state.sizes.length) state.sizes = ["Único"];
  for (const variant of baseItem.variants || [])
    state.prices[variant.size] = {
      price: variant.price,
      oldPrice: variant.oldPrice || variant.price,
    };
  state.prices["Único"] = {
    price: baseItem.price || "",
    oldPrice: baseItem.oldPrice || baseItem.price || "",
  };
  paintSelectors();
  priceFields();
  document.querySelectorAll(".extra-group").forEach((group) => {
    const key = group.dataset.extraKey;
    const saved = baseItem.extraDetails?.[key];
    group.querySelectorAll(".extra-item").forEach((entry, index) => {
      const name = entry.querySelector("p").firstChild.textContent.trim();
      const active = saved
        ? saved.includes(name)
        : key === "combos"
          ? Boolean(baseItem.extras?.[key]) && index === 2
          : Boolean(baseItem.extras?.[key]);
      const button = entry.querySelector(".extra-toggle");
      button.classList.toggle("is-active", active);
      button.textContent = active ? "×" : "+";
    });
    paintExtraGroup(group);
  });
}
loadItem();
addEventListener("restaurant-locale", () => {
  buildSectionOptions();
  paintSelectors();
  if (document.querySelector(".editor__variants")?.children.length)
    priceFields();
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (uploadModal) uploadModal.hidden = true;
  if (deleteModal) deleteModal.hidden = true;
});

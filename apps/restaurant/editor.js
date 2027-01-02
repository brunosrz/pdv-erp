// Editor e novo item: estado, seletores, adicionais, imagem e salvar.
const isNewItem = /new-item(\.html)?$/.test(location.pathname);
const itemId = new URLSearchParams(location.search).get("id");
const { t } = window.restaurantI18n;
const fieldClass =
  "editor__field flex flex-col gap-3 border-2 border-solid border-text-primary rounded-xl p-3 bg-text-primary-dark w-full max-w-full box-border h-auto dark:bg-background-primary-dark dark:border-text-primary-dark dark:text-text-primary-dark [&_input]:bg-transparent [&_input]:border-0 [&_input]:text-text-primary dark:[&_input]:text-text-primary-dark [&_input]:font-inherit";
const activeClass = {
  Novidade: "bg-news",
  Promoção: "bg-promotion",
  Limitado: "bg-limited",
  Desativado: "bg-black-5",
};
// Seletores em grade são todos multi-seleção com array (JSON manda).
const state = {
  status: [],
  section: [],
  kind:
    new URLSearchParams(location.search).get("kind") === "combo"
      ? "combo"
      : "item",
  variants: [
    {
      id: "unico",
      label: "Único",
      labelKey: "restaurant_size_single",
      detail: "",
      color: "#303030",
      price: "",
      oldPrice: "",
    },
  ],
  optionGroups: [],
  components: [],
};
let catalogGroups = [];
let catalogItems = [];
const asArray = (value) =>
  Array.isArray(value) ? value : value ? [value] : [];
let baseItem = null;

const grids = [...document.querySelectorAll(".selector-grid")];
const groupNames = ["status", "section"];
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
          const value255 = parseInt(section.color.slice(1), 16);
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
        button.classList.add(
          active ? activeClass[value] || "bg-black-5" : "bg-black-4",
        );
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

const escHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const variantLabel = (variant) =>
  variant.labelKey ? t(variant.labelKey) : variant.label;
const groupLabel = (group) =>
  group.labelKey ? t(group.labelKey) : group.title;

function kindField() {
  const box = document.querySelector(".editor__kind");
  if (!box) return;
  box.innerHTML = `<h2>${t("restaurant_editor_kind_label")}</h2><div class="grid grid-cols-2 gap-2.5">${[
    "item",
    "combo",
  ]
    .map(
      (kind) =>
        `<button type="button" data-kind="${kind}" aria-pressed="${state.kind === kind}" class="h-[30px] cursor-pointer rounded-md border-0 font-mulish text-[15px] font-bold text-text-primary-dark ${state.kind === kind ? "bg-accent-soft" : "bg-black-4"}">${t(kind === "combo" ? "restaurant_editor_kind_combo" : "restaurant_editor_kind_item")}</button>`,
    )
    .join("")}</div>`;
  box.querySelectorAll("[data-kind]").forEach((button) =>
    button.addEventListener("click", () => {
      state.kind = button.dataset.kind;
      kindField();
      componentFields();
    }),
  );
}

// Variantes livres: lista editável do item (nome, detalhe, cor, preços
// com máscara 00,00). Lanche ganha 300g/500g; pizza mantém as suas.
function priceFields() {
  const box = document.querySelector(".editor__variants");
  box.innerHTML =
    state.variants
      .map(
        (
          variant,
          index,
        ) => `<div class="flex flex-col gap-3" data-variant="${index}">
        <div class="flex items-center justify-between gap-3">
          <h2 class="m-0">${escHtml(variantLabel(variant))}${variant.detail ? ` - ${escHtml(variant.detail)}` : ""}</h2>
          <span class="flex gap-2">
            <button type="button" data-variant-move="-1" ${index === 0 ? "disabled" : ""} aria-label="${escHtml(t("restaurant_catalog_move_up", variantLabel(variant)))}" class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-0 bg-black-4 font-bold text-text-primary-dark disabled:opacity-35">↑</button>
            <button type="button" data-variant-move="1" ${index === state.variants.length - 1 ? "disabled" : ""} aria-label="${escHtml(t("restaurant_catalog_move_down", variantLabel(variant)))}" class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-0 bg-black-4 font-bold text-text-primary-dark disabled:opacity-35">↓</button>
            <button type="button" data-variant-remove ${state.variants.length === 1 ? "disabled" : ""} aria-label="${escHtml(t("restaurant_editor_variant_remove"))}" class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-0 bg-black-4 font-bold text-danger disabled:opacity-35">×</button>
          </span>
        </div>
        <div class="grid grid-cols-2 gap-[25px]">
          <label class="${fieldClass}"><span>${t("restaurant_editor_variant_name_label")}</span><input data-variant-field="label" value="${escHtml(variantLabel(variant))}" /></label>
          <label class="${fieldClass}"><span>${t("restaurant_editor_variant_detail_label")}</span><input data-variant-field="detail" value="${escHtml(variant.detail)}" /></label>
        </div>
        <label class="${fieldClass}"><span>${t("restaurant_editor_variant_color_label")}</span><span class="flex items-center gap-3"><input type="color" data-variant-field="color" value="${escHtml(variant.color || "#fca336")}" class="h-9 w-14 cursor-pointer rounded border-0 bg-transparent p-0" /><input data-variant-field="colorHex" value="${escHtml(variant.color || "#fca336")}" spellcheck="false" class="uppercase" /></span></label>
        <div class="editor__prices flex gap-[25px] w-full max-w-full box-border h-auto [&>*]:flex-1 [&>*]:min-w-0">
          <label class="${fieldClass}"><span>${t("restaurant_editor_regular_price_label")}</span><input inputmode="numeric" autocomplete="off" data-price-kind="oldPrice" value="R$ ${maskMoney(moneyCents(variant.oldPrice || variant.price))}" /></label>
          <label class="${fieldClass}"><span>${t("restaurant_editor_promotional_price_label")}</span><input class="!text-accent-soft font-bold" inputmode="numeric" autocomplete="off" data-price-kind="price" value="R$ ${maskMoney(moneyCents(variant.price))}" /></label>
        </div>
      </div>`,
      )
      .join("") +
    `<button type="button" id="add-variant" class="cursor-pointer self-start border-0 bg-transparent px-2 py-2 font-mulish font-bold text-accent">+ ${t("restaurant_editor_variant_add")}</button>`;
  box.querySelectorAll("[data-variant]").forEach((row) => {
    const index = Number(row.dataset.variant);
    row.querySelectorAll("[data-variant-field]").forEach((input) =>
      input.addEventListener("input", () => {
        const fieldName = input.dataset.variantField;
        if (fieldName === "label") {
          state.variants[index].label = input.value;
          state.variants[index].labelKey = "";
          if (!state.variants[index].id || state.variants[index].id === "unico")
            state.variants[index].id = window.restaurantMenu.slug(input.value);
        } else if (fieldName === "color" || fieldName === "colorHex") {
          state.variants[index].color = input.value;
          row
            .querySelectorAll(
              "[data-variant-field='color'],[data-variant-field='colorHex']",
            )
            .forEach((entry) => {
              if (entry !== input && /^#[0-9a-f]{6}$/i.test(input.value))
                entry.value = input.value;
            });
        } else state.variants[index][fieldName] = input.value;
      }),
    );
    row.querySelectorAll("[data-price-kind]").forEach((input) =>
      input.addEventListener("input", () => {
        const digits = input.value.replace(/\D/g, "").slice(0, 9);
        const cents = Number(digits) || 0;
        input.value = `R$ ${maskMoney(cents)}`;
        input.setSelectionRange(input.value.length, input.value.length);
        state.variants[index][input.dataset.priceKind] = canonicalMoney(cents);
        refreshErrors();
      }),
    );
    row.querySelectorAll("[data-variant-move]").forEach((button) =>
      button.addEventListener("click", () => {
        const target = index + Number(button.dataset.variantMove);
        [state.variants[index], state.variants[target]] = [
          state.variants[target],
          state.variants[index],
        ];
        priceFields();
      }),
    );
    row
      .querySelector("[data-variant-remove]")
      ?.addEventListener("click", () => {
        state.variants.splice(index, 1);
        priceFields();
        refreshErrors();
      });
  });
  box.querySelector("#add-variant").addEventListener("click", () => {
    state.variants.push({
      id: `variante-${Date.now()}`,
      label: "",
      labelKey: "",
      detail: "",
      color: "#fca336",
      price: "",
      oldPrice: "",
    });
    priceFields();
  });
}

// Grupos gerados do catálogo: selecionar quais opções valem pro item.
function groupFields() {
  const box = document.querySelector(".editor__groups");
  if (!box) return;
  box.innerHTML = catalogGroups
    .map((group) => {
      const entry = state.optionGroups.find(
        (item) => item.groupId === group.id,
      );
      const activeIds = entry
        ? entry.optionIds || group.options.map((o) => o.id)
        : [];
      return `<section class="extra-group" data-group-id="${escHtml(group.id)}">
        <h2 class="flex justify-between gap-3 bg-gray-2 p-3 text-text-primary dark:bg-black-5 dark:text-text-primary-dark"><span>${escHtml(groupLabel(group))}${group.required || group.min > 0 ? ` <small>${escHtml(t("restaurant_editor_group_required_badge", Math.max(group.min, group.required ? 1 : 0), group.max || "∞"))}</small>` : ""}</span><span class="extra-check text-success">${activeIds.length ? "✓" : ""}</span></h2>
        <div class="extra-list flex w-full flex-col gap-3 @min-[600px]:grid @min-[600px]:grid-cols-[repeat(auto-fit,minmax(220px,1fr))] @min-[600px]:gap-4">
          ${group.options
            .map(
              (
                option,
              ) => `<div class="extra-item flex items-center justify-between gap-3 p-3 [&_img]:ml-auto [&_img]:h-16 [&_img]:w-16 [&_img]:rounded-xl [&_img]:object-cover [&_p]:m-0 [&_p]:text-text-primary dark:[&_p]:text-text-primary-dark">
                <p>${escHtml(option.title)}<br />+ R$ ${escHtml(window.restaurantI18n.formatPriceText(option.price))}${option.available ? "" : `<br />${escHtml(t("restaurant_menu_sold_out"))}`}</p>
                ${option.image ? `<img src="${escHtml(option.image)}" alt="" />` : ""}
                <button type="button" class="extra-toggle border-0 bg-transparent text-[28px] text-danger cursor-pointer ${activeIds.includes(option.id) ? "is-active" : ""}" data-option-id="${escHtml(option.id)}" aria-label="${escHtml(t("restaurant_editor_toggle_extra_label", option.title))}">${activeIds.includes(option.id) ? "×" : "+"}</button>
              </div>`,
            )
            .join("")}
        </div>
      </section>`;
    })
    .join("");
  box.querySelectorAll(".extra-toggle").forEach((button) =>
    button.addEventListener("click", () => {
      const groupId = button.closest("[data-group-id]").dataset.groupId;
      const group = catalogGroups.find((entry) => entry.id === groupId);
      let entry = state.optionGroups.find((item) => item.groupId === groupId);
      if (!entry) {
        entry = { groupId, optionIds: [] };
        state.optionGroups.push(entry);
      }
      if (!entry.optionIds) entry.optionIds = group.options.map((o) => o.id);
      const optionId = button.dataset.optionId;
      entry.optionIds = entry.optionIds.includes(optionId)
        ? entry.optionIds.filter((id) => id !== optionId)
        : [...entry.optionIds, optionId];
      if (!entry.optionIds.length)
        state.optionGroups = state.optionGroups.filter(
          (item) => item !== entry,
        );
      groupFields();
    }),
  );
}

// Componentes do combo: itens existentes com variante e quantidade.
function componentFields() {
  const box = document.querySelector(".editor__components");
  if (!box) return;
  if (state.kind !== "combo") {
    box.innerHTML = "";
    return;
  }
  const choices = catalogItems.filter(
    (item) => String(item.id) !== String(itemId) && !item.deleted,
  );
  box.innerHTML = `<div class="flex flex-col gap-3">
    <h2 class="m-0">${t("restaurant_editor_components_label")}</h2>
    <p class="m-0 font-mulish text-sm text-inactive dark:text-gray-4">${t("restaurant_editor_components_hint")}</p>
    ${state.components
      .map((component, index) => {
        const item = choices.find(
          (entry) => String(entry.id) === String(component.itemId),
        );
        return `<div class="flex flex-wrap items-center gap-3" data-component="${index}">
          <select data-component-field="itemId" class="min-w-0 flex-1 rounded-lg border-2 border-solid ${item ? "border-gray-3 dark:border-black-5" : "border-danger"} bg-transparent px-3 py-2 font-mulish font-semibold text-text-primary dark:bg-background-primary-dark dark:text-text-primary-dark">
            ${item ? "" : `<option value="${escHtml(component.itemId)}" selected>${escHtml(t("restaurant_menu_component_unavailable"))}</option>`}
            ${choices.map((entry) => `<option value="${escHtml(entry.id)}" ${String(entry.id) === String(component.itemId) ? "selected" : ""}>${escHtml(entry.title)}${entry.available === false ? ` (${escHtml(t("restaurant_menu_sold_out"))})` : ""}</option>`).join("")}
          </select>
          ${item ? "" : `<span class="font-mulish text-sm font-bold text-danger">${escHtml(t("restaurant_editor_component_missing_hint"))}</span>`}
          <select data-component-field="variantId" class="rounded-lg border-2 border-solid border-gray-3 bg-transparent px-3 py-2 font-mulish font-semibold text-text-primary dark:border-black-5 dark:bg-background-primary-dark dark:text-text-primary-dark">
            ${(item?.variants || []).map((variant) => `<option value="${escHtml(variant.id)}" ${variant.id === component.variantId ? "selected" : ""}>${escHtml(variantLabel(variant))}</option>`).join("")}
          </select>
          <input data-component-field="quantity" type="number" min="1" max="99" value="${escHtml(component.quantity || 1)}" aria-label="${escHtml(t("common_quantity_label"))}" class="w-16 rounded-lg border-2 border-solid border-gray-3 bg-transparent px-2 py-2 text-center font-mulish font-semibold text-text-primary dark:border-black-5 dark:text-text-primary-dark" />
          <button type="button" data-component-remove class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-0 bg-black-4 font-bold text-danger">×</button>
        </div>`;
      })
      .join("")}
    <button type="button" id="add-component" class="cursor-pointer self-start border-0 bg-transparent px-2 py-2 font-mulish font-bold text-accent">+ ${t("restaurant_editor_component_add")}</button>
  </div>`;
  box.querySelectorAll("[data-component]").forEach((row) => {
    const index = Number(row.dataset.component);
    row.querySelectorAll("[data-component-field]").forEach((input) =>
      input.addEventListener("change", () => {
        const fieldName = input.dataset.componentField;
        state.components[index][fieldName] =
          fieldName === "quantity"
            ? Math.max(1, Number(input.value) || 1)
            : input.value;
        if (fieldName === "itemId") {
          const item = choices.find(
            (entry) => String(entry.id) === input.value,
          );
          state.components[index].variantId = item?.variants?.[0]?.id || "";
          componentFields();
        }
      }),
    );
    row
      .querySelector("[data-component-remove]")
      .addEventListener("click", () => {
        state.components.splice(index, 1);
        componentFields();
      });
  });
  box.querySelector("#add-component").addEventListener("click", () => {
    const first = choices[0];
    if (!first) return;
    state.components.push({
      itemId: first.id,
      variantId: first.variants?.[0]?.id || "",
      quantity: 1,
    });
    componentFields();
  });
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
    paintSelectors();
    refreshErrors();
  });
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
  const labeledVariants = state.variants.filter((variant) =>
    variant.label.trim(),
  );
  const variantLabels = labeledVariants.map((variant) =>
    variant.label.trim().toLowerCase(),
  );
  if (
    !labeledVariants.length ||
    labeledVariants.some(
      (variant) => priceValue(effectivePrice(variant)) <= 0,
    ) ||
    new Set(variantLabels).size !== variantLabels.length
  )
    missing.push({
      label: t("restaurant_editor_missing_variant"),
      mark: document.querySelector(".editor__variants"),
      focus: document.querySelector("[data-price-kind]"),
    });
  if (state.kind === "combo" && !state.components.length)
    missing.push({
      label: t("restaurant_editor_missing_components"),
      mark: document.querySelector(".editor__components"),
      focus: document.querySelector("#add-component"),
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
    document.querySelector(".editor__components"),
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
  const variants = state.variants
    .filter((variant) => variant.label.trim())
    .map((variant) => ({
      id: variant.id || window.restaurantMenu.slug(variant.label),
      label: variant.label.trim(),
      labelKey: variant.labelKey || "",
      detail: variant.detail || "",
      color: variant.color || "#fca336",
      price: effectivePrice(variant),
      oldPrice:
        priceValue(variant.oldPrice) > priceValue(effectivePrice(variant))
          ? variant.oldPrice
          : "",
    }));
  const item = {
    ...(baseItem || {}),
    id: isNewItem
      ? Math.max(1000, ...catalogItems.map((entry) => Number(entry.id) || 0)) +
        1
      : (baseItem?.id ?? itemId),
    kind: state.kind,
    title,
    description: descriptionInput().value.trim(),
    image: imageBox.dataset.image,
    section: state.section,
    status: state.status,
    available: baseItem?.available !== false,
    sectionOrder: baseItem?.sectionOrder || {},
    variants,
    optionGroups: state.optionGroups,
    components: state.kind === "combo" ? state.components : [],
  };
  window.restaurantMenu.saveItem(item, isNewItem);
  showFeedback(t("restaurant_editor_item_saved"));
  setTimeout(() => (location.href = "menu.html"), 450);
});

async function loadItem() {
  const [menu] = await Promise.all([
    window.restaurantSections.loadMenu(),
    window.restaurantI18n.ready,
  ]);
  menuSections = menu.sections;
  catalogGroups = menu.optionGroups || [];
  catalogItems = menu.items;
  buildSectionOptions();
  if (isNewItem) {
    paintSelectors();
    kindField();
    priceFields();
    groupFields();
    componentFields();
    return;
  }
  baseItem =
    catalogItems.find((entry) => String(entry.id) === itemId) ||
    catalogItems[0];
  setImage(baseItem.image || "");
  document.querySelector(".editor__field input").value = baseItem.title || "";
  document.querySelector(".editor__field textarea").value =
    baseItem.description || "";
  state.status = asArray(baseItem.status);
  state.section = asArray(baseItem.section);
  state.kind = baseItem.kind || "item";
  state.variants = JSON.parse(JSON.stringify(baseItem.variants || []));
  state.optionGroups = JSON.parse(JSON.stringify(baseItem.optionGroups || []));
  state.components = JSON.parse(JSON.stringify(baseItem.components || []));
  paintSelectors();
  kindField();
  priceFields();
  groupFields();
  componentFields();
}
loadItem();
addEventListener("restaurant-locale", () => {
  buildSectionOptions();
  paintSelectors();
  kindField();
  if (document.querySelector(".editor__variants")?.children.length) {
    priceFields();
    groupFields();
    componentFields();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (uploadModal) uploadModal.hidden = true;
  if (deleteModal) deleteModal.hidden = true;
});

// Página de definições: tamanhos, adicionais, opcionais e combos são
// cadastrados aqui; o editor do item só usa o que já foi definido.
// Mesmo padrão de config do resto: lista -> tela separada de edição,
// rascunho com Salvar/Cancelar, id estável, excluir em uso bloqueado.
const { t } = window.restaurantI18n;
const listEl = document.querySelector("#catalog-list");
const editEl = document.querySelector("#catalog-edit");
let catalogGroups = [];
let catalogFilter = "all";
let variantDefinitions = [];
let variantGroups = [];
let catalogSections = [];
let allMenuItems = [];

let toastTimer;
function toast(text) {
  document.querySelectorAll(".feedback-toast").forEach((old) => old.remove());
  const el = document.createElement("div");
  el.className =
    "feedback-toast fixed left-1/2 bottom-20 z-[80] max-w-[90vw] -translate-x-1/2 rounded-md bg-black-1 px-4 py-2 text-center font-mulish font-bold text-text-primary-dark shadow-lg dark:bg-paper dark:text-black-1";
  el.textContent = text;
  el.setAttribute("role", "status");
  document.body.append(el);
  requestAnimationFrame(() => el.classList.add("is-visible"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), 2200);
}

const esc = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const chevron =
  '<svg class="h-5 w-5 flex-none text-inactive dark:text-gray-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>';
const inputClass =
  "w-full box-border rounded-lg border-2 border-solid border-gray-3 bg-transparent px-3 py-2 font-mulish font-semibold text-text-primary dark:border-black-5 dark:text-text-primary-dark";
const labelClass =
  "font-mulish font-semibold text-text-primary dark:text-text-primary-dark";
const hintClass = "m-0 font-mulish text-sm text-inactive dark:text-gray-4";
const chipClass = (active) =>
  `flex-1 cursor-pointer rounded-lg border-0 px-3 py-2 font-mulish font-bold motion-safe:transition-colors motion-safe:duration-150 ${active ? "bg-accent-soft text-text-primary-dark" : "bg-gray-2 text-text-primary dark:bg-black-4 dark:text-text-primary-dark"}`;

function field(label, inner, hint = "") {
  return `<div class="flex flex-col gap-2"><span class="${labelClass}">${label}</span>${inner}${hint ? `<p class="${hintClass}">${hint}</p>` : ""}</div>`;
}
function toggleSwitch(key, label, on) {
  return `<button type="button" role="switch" aria-checked="${on}" aria-label="${label}" data-toggle="${key}" class="relative h-7 w-12 flex-none cursor-pointer rounded-full border-0 ${on ? "bg-accent-soft" : "bg-gray-3 dark:bg-black-4"} motion-safe:transition-colors motion-safe:duration-150"><span class="absolute top-1 left-1 h-5 w-5 rounded-full bg-paper motion-safe:transition-transform motion-safe:duration-150" style="transform: translateX(${on ? 20 : 0}px)"></span></button>`;
}
function stepper(key, label, unit, stepSize, min, max, decimals, draft) {
  const buttonClass =
    "flex w-8 flex-none items-center justify-center border-0 bg-gray-2 font-mulish text-lg leading-none font-bold text-text-primary select-none hover:bg-accent-soft hover:text-text-primary-dark active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-black-4 dark:text-text-primary-dark motion-safe:transition motion-safe:duration-150 cursor-pointer";
  return `<div class="flex items-center justify-between gap-4">
    <span class="${labelClass}">${label}</span>
    <span class="flex items-center gap-2">
      <span class="flex items-stretch overflow-hidden rounded-lg border-2 border-solid border-gray-3 dark:border-black-5">
        <button type="button" data-step="-1" data-target="cfg-${key}" aria-label="${t("restaurant_profile_decrease_label", label.toLowerCase())}" class="${buttonClass}">−</button>
        <input id="cfg-${key}" data-draft-field="${key}" data-step-size="${stepSize}" data-min="${min}" data-max="${max}" data-decimals="${decimals}" type="text" inputmode="${decimals ? "decimal" : "numeric"}" value="${esc(draft[key])}" class="w-14 border-0 bg-transparent px-1 py-2 text-center font-mulish font-semibold text-text-primary outline-none dark:text-text-primary-dark" />
        <button type="button" data-step="1" data-target="cfg-${key}" aria-label="${t("restaurant_profile_increase_label", label.toLowerCase())}" class="${buttonClass}">+</button>
      </span>
      <span class="w-8 font-mulish text-sm text-inactive dark:text-gray-4">${unit}</span>
    </span>
  </div>`;
}

function renderHome() {
  editEl.classList.add("hidden");
  editEl.hidden = true;
  listEl.classList.remove("hidden");
  const combos = allMenuItems.filter((item) => item.kind === "combo").length;
  const entry = (id, label, value) =>
    `<button type="button" data-catalog-open="${id}" class="flex w-full items-center justify-between gap-4 border-0 bg-transparent px-5 py-4 text-left cursor-pointer hover:bg-gray-2 dark:hover:bg-black-4 motion-safe:transition-colors motion-safe:duration-150">
      <span class="flex min-w-0 flex-col gap-0.5">
        <span class="font-mulish font-semibold text-text-primary dark:text-text-primary-dark">${esc(label)}</span>
        <span class="truncate font-mulish text-sm text-inactive dark:text-gray-4">${esc(value)}</span>
      </span>${chevron}</button>`;
  listEl.innerHTML = `
    <div class="flex flex-col gap-1">
      <h1 class="m-0 font-josefin text-[28px] font-bold text-text-primary dark:text-text-primary-dark">${esc(t("restaurant_definitions_title"))}</h1>
      <p class="m-0 font-mulish text-sm text-inactive dark:text-gray-4">${esc(t("restaurant_definitions_hint"))}</p>
    </div>
    <div class="flex flex-col divide-y divide-gray-3 overflow-hidden rounded-xl border-2 border-solid border-gray-3 bg-background-secondary dark:divide-black-5 dark:border-black-5 dark:bg-background-secondary-dark">
      ${entry("sizes", t("restaurant_editor_sizes_label"), t("restaurant_definitions_size_groups_count", variantGroups.length, variantDefinitions.length))}
      ${entry("groups", t("restaurant_catalog_groups_label"), t("restaurant_catalog_groups_count", catalogGroups.length))}
      ${entry("combos", t("restaurant_catalog_combos_label"), t("restaurant_catalog_combos_count", combos))}
    </div>`;
  listEl.querySelectorAll("[data-catalog-open]").forEach((button) =>
    button.addEventListener("click", () => {
      if (button.dataset.catalogOpen === "sizes") openSizes();
      else if (button.dataset.catalogOpen === "groups") openGroups();
      else openCombos();
    }),
  );
}

// --- Cadastro de adicionais/opcionais e combos ---------------------------
// Mesmo padrão das sessões: lista -> edição separada. Grupo e opção têm
// id estável (renomear não órfã item); excluir em uso é bloqueado.
const groupLabel = (group) =>
  group.labelKey ? t(group.labelKey) : group.title;
const groupUsage = (groupId, optionId) =>
  allMenuItems.filter((item) =>
    (item.optionGroups || []).some(
      (entry) =>
        entry.groupId === groupId &&
        (!optionId || !entry.optionIds || entry.optionIds.includes(optionId)),
    ),
  ).length;

function showCatalog(title, hint, body, bind, back = renderHome) {
  editEl.innerHTML = `<div class="flex flex-col gap-5 motion-safe:animate-[rise_220ms_ease_both]">
    <div class="flex items-center gap-3">
      <button type="button" id="catalog-back" aria-label="${t("restaurant_profile_back_label")}" class="flex h-10 w-10 flex-none cursor-pointer items-center justify-center rounded-lg border-2 border-solid border-gray-3 bg-transparent text-text-primary dark:border-black-5 dark:text-text-primary-dark"><svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg></button>
      <h1 class="m-0 font-josefin text-[24px] font-bold text-text-primary dark:text-text-primary-dark">${esc(title)}</h1>
    </div>
    ${hint ? `<p class="${hintClass}">${esc(hint)}</p>` : ""}
    <div class="flex flex-col gap-5 rounded-xl border-2 border-solid border-gray-3 bg-background-secondary p-5 dark:border-black-5 dark:bg-background-secondary-dark">${body}</div>
  </div>`;
  listEl.classList.add("hidden");
  editEl.classList.remove("hidden");
  editEl.classList.add("flex");
  editEl.hidden = false;
  window.scrollTo(0, 0);
  editEl.querySelector("#catalog-back").addEventListener("click", back);
  bind?.();
}

const catalogRow = (attrs, title, subtitle, thumb = "") =>
  `<div class="flex items-center gap-2">
    <button type="button" ${attrs} class="flex min-w-0 flex-1 cursor-pointer items-center gap-3 border-0 bg-transparent px-2 py-2 text-left">
      ${thumb ? `<img src="${esc(thumb)}" alt="" class="h-10 w-14 flex-none rounded-lg object-cover" />` : ""}
      <span class="flex min-w-0 flex-col gap-0.5">
        <span class="truncate font-mulish font-semibold text-text-primary dark:text-text-primary-dark">${esc(title)}</span>
        <span class="truncate font-mulish text-sm text-inactive dark:text-gray-4">${esc(subtitle)}</span>
      </span>${chevron}
    </button>
  </div>`;

function openGroups() {
  const filters = [
    ["all", t("restaurant_catalog_filter_all")],
    ["extra", t("restaurant_catalog_group_kind_extra")],
    ["choice", t("restaurant_catalog_group_kind_choice")],
  ];
  const visible = catalogGroups.filter(
    (group) => catalogFilter === "all" || group.kind === catalogFilter,
  );
  showCatalog(
    t("restaurant_catalog_groups_label"),
    t("restaurant_catalog_groups_hint"),
    `<div class="flex gap-2" role="group">${filters
      .map(
        ([value, label]) =>
          `<button type="button" data-catalog-filter="${value}" aria-pressed="${catalogFilter === value}" class="${chipClass(catalogFilter === value)}">${esc(label)}</button>`,
      )
      .join("")}</div>
     <div class="flex flex-col divide-y divide-gray-3 dark:divide-black-5">
       ${visible
         .map((group, index) =>
           catalogRow(
             `data-group-open="${esc(group.id)}"`,
             groupLabel(group),
             `${t(group.kind === "extra" ? "restaurant_catalog_group_kind_extra" : "restaurant_catalog_group_kind_choice")} · ${t("restaurant_catalog_group_options_count", group.options.length)}`,
             group.options.find((option) => option.image)?.image || "",
           ).replace(
             "</div>",
             `<button type="button" data-group-move="-1" data-group-id="${esc(group.id)}" aria-label="${esc(t("restaurant_catalog_move_up", groupLabel(group)))}" ${index === 0 ? "disabled" : ""} class="flex h-8 w-8 flex-none cursor-pointer items-center justify-center rounded-lg border-0 bg-gray-2 font-mulish font-bold text-text-primary disabled:opacity-35 dark:bg-black-4 dark:text-text-primary-dark">↑</button><button type="button" data-group-move="1" data-group-id="${esc(group.id)}" aria-label="${esc(t("restaurant_catalog_move_down", groupLabel(group)))}" ${index === visible.length - 1 ? "disabled" : ""} class="flex h-8 w-8 flex-none cursor-pointer items-center justify-center rounded-lg border-0 bg-gray-2 font-mulish font-bold text-text-primary disabled:opacity-35 dark:bg-black-4 dark:text-text-primary-dark">↓</button></div>`,
           ),
         )
         .join("")}
     </div>
     <button type="button" id="add-group" class="cursor-pointer self-start border-0 bg-transparent px-2 py-2 font-mulish font-bold text-accent">+ ${t("restaurant_catalog_group_add")}</button>`,
    () => {
      editEl.querySelectorAll("[data-catalog-filter]").forEach((button) =>
        button.addEventListener("click", () => {
          catalogFilter = button.dataset.catalogFilter;
          openGroups();
        }),
      );
      editEl
        .querySelectorAll("[data-group-open]")
        .forEach((button) =>
          button.addEventListener("click", () =>
            openGroupEdit(button.dataset.groupOpen),
          ),
        );
      editEl.querySelectorAll("[data-group-move]").forEach((button) =>
        button.addEventListener("click", () => {
          const groups = [...catalogGroups];
          const index = groups.findIndex(
            (g) => g.id === button.dataset.groupId,
          );
          const target = index + Number(button.dataset.groupMove);
          if (target < 0 || target >= groups.length) return;
          [groups[index], groups[target]] = [groups[target], groups[index]];
          catalogGroups = groups;
          window.restaurantMenu.saveGroups(groups);
          openGroups();
        }),
      );
      editEl
        .querySelector("#add-group")
        .addEventListener("click", () => openGroupEdit(null));
    },
  );
}

function openGroupEdit(id, draftOverride = null) {
  const existing = catalogGroups.find((group) => group.id === id);
  const draft = draftOverride
    ? draftOverride
    : existing
      ? JSON.parse(JSON.stringify(existing))
      : {
          id: "",
          title: "",
          labelKey: "",
          kind: "extra",
          required: false,
          min: 0,
          max: 0,
          options: [],
        };
  showCatalog(
    t(
      existing || draftOverride
        ? "restaurant_catalog_group_edit_title"
        : "restaurant_catalog_group_new_title",
    ),
    "",
    `${field(t("restaurant_catalog_group_name_label"), `<input id="group-name" value="${esc(draftOverride ? draft.title : existing ? groupLabel(existing) : "")}" class="${inputClass}" />`)}
     ${field(t("restaurant_catalog_group_kind_label"), `<div class="flex gap-2">${["extra", "choice"].map((kind) => `<button type="button" data-group-kind="${kind}" aria-pressed="${draft.kind === kind}" class="${chipClass(draft.kind === kind)}">${t(kind === "extra" ? "restaurant_catalog_group_kind_extra" : "restaurant_catalog_group_kind_choice")}</button>`).join("")}</div>`)}
     <div class="flex items-center justify-between gap-4"><span class="${labelClass}">${t("restaurant_catalog_group_required_label")}</span>${toggleSwitch("groupRequired", t("restaurant_catalog_group_required_label"), draft.required)}</div>
     ${stepper("groupMin", t("restaurant_catalog_group_min_label"), "", 1, 0, 20, 0, { groupMin: draft.min })}
     ${stepper("groupMax", t("restaurant_catalog_group_max_label"), "", 1, 0, 20, 0, { groupMax: draft.max })}
     <div class="flex flex-col gap-2"><span class="${labelClass}">${t("restaurant_catalog_group_options_label")}</span>
       <div class="flex flex-col divide-y divide-gray-3 dark:divide-black-5">${draft.options.map((option) => catalogRow(`data-option-open="${esc(option.id)}"`, option.title, `R$ ${window.restaurantI18n.formatPriceText(option.price)}${option.available ? "" : ` · ${t("restaurant_menu_sold_out")}`}`, option.image)).join("")}</div>
       <button type="button" id="add-option" class="cursor-pointer self-start border-0 bg-transparent px-2 py-2 font-mulish font-bold text-accent">+ ${t("restaurant_catalog_option_add")}</button>
     </div>
     <p class="${hintClass}" id="group-feedback" aria-live="polite"></p>
     ${existing ? `<button type="button" id="group-delete" class="cursor-pointer self-start border-0 bg-transparent px-2 py-2 font-mulish font-bold text-danger">${t("restaurant_catalog_group_delete")}</button>` : ""}
     <div class="flex gap-3">
       <button type="button" id="group-cancel" class="flex-1 cursor-pointer rounded-lg border-2 border-solid border-gray-3 bg-transparent px-4 py-2.5 font-mulish font-bold text-text-primary dark:border-black-5 dark:text-text-primary-dark">${t("common_cancel")}</button>
       <button type="button" id="group-save" class="flex-1 cursor-pointer rounded-lg border-0 bg-accent-soft px-4 py-2.5 font-mulish font-bold text-text-primary-dark">${t("restaurant_save_button")}</button>
     </div>`,
    () => {
      const readDraft = () => {
        draft.title = editEl.querySelector("#group-name").value.trim();
        if (existing && draft.title !== groupLabel(existing))
          draft.labelKey = "";
        draft.min = Number(editEl.querySelector("#cfg-groupMin").value) || 0;
        draft.max = Number(editEl.querySelector("#cfg-groupMax").value) || 0;
        return draft;
      };
      const validateDraft = () => {
        readDraft();
        const feedback = editEl.querySelector("#group-feedback");
        if (!draft.title) {
          feedback.textContent = t("restaurant_catalog_group_name_required");
          return false;
        }
        if (draft.required && draft.min < 1) draft.min = 1;
        if (draft.max > 0 && draft.min > draft.max) {
          feedback.textContent = t("restaurant_catalog_group_min_max_invalid");
          return false;
        }
        if (!draft.id) {
          const base = window.restaurantMenu.slug(draft.title);
          draft.id = base;
          let suffix = 2;
          while (catalogGroups.some((group) => group.id === draft.id))
            draft.id = `${base}-${suffix++}`;
        }
        return true;
      };
      const persistGroup = () => {
        if (!validateDraft()) return false;
        const groups = catalogGroups.some((group) => group.id === draft.id)
          ? catalogGroups.map((group) =>
              group.id === draft.id ? draft : group,
            )
          : [...catalogGroups, draft];
        catalogGroups = groups;
        try {
          window.restaurantMenu.saveGroups(groups);
        } catch {
          toast(t("restaurant_profile_storage_full"));
          return false;
        }
        return true;
      };
      editEl.querySelectorAll("[data-group-kind]").forEach((button) =>
        button.addEventListener("click", () => {
          draft.kind = button.dataset.groupKind;
          editEl.querySelectorAll("[data-group-kind]").forEach((entry) => {
            entry.className = chipClass(entry.dataset.groupKind === draft.kind);
            entry.setAttribute(
              "aria-pressed",
              String(entry.dataset.groupKind === draft.kind),
            );
          });
        }),
      );
      editEl
        .querySelector("[data-toggle='groupRequired']")
        ?.addEventListener("click", (event) => {
          draft.required = !draft.required;
          const button = event.currentTarget;
          button.setAttribute("aria-checked", String(draft.required));
          button.classList.toggle("bg-accent-soft", draft.required);
          button.firstElementChild.style.transform = draft.required
            ? "translateX(20px)"
            : "translateX(0)";
        });
      bindSteppers();
      editEl.querySelectorAll("[data-option-open]").forEach((button) =>
        button.addEventListener("click", () => {
          if (validateDraft()) openOptionEdit(draft, button.dataset.optionOpen);
        }),
      );
      editEl.querySelector("#add-option").addEventListener("click", () => {
        if (validateDraft()) openOptionEdit(draft, null);
      });
      editEl
        .querySelector("#group-cancel")
        .addEventListener("click", openGroups);
      editEl.querySelector("#group-save").addEventListener("click", () => {
        if (persistGroup()) {
          toast(t("restaurant_catalog_group_saved"));
          openGroups();
        }
      });
      editEl.querySelector("#group-delete")?.addEventListener("click", () => {
        const usage = groupUsage(draft.id);
        if (usage) {
          editEl.querySelector("#group-feedback").textContent = t(
            "restaurant_catalog_group_delete_blocked",
            usage,
          );
          return;
        }
        catalogGroups = catalogGroups.filter((group) => group.id !== draft.id);
        window.restaurantMenu.saveGroups(catalogGroups);
        openGroups();
      });
    },
    openGroups,
  );
}

function bindSteppers() {
  editEl.querySelectorAll("[data-step]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = document.getElementById(button.dataset.target);
      const next =
        (Number(input.value) || 0) +
        Number(button.dataset.step) * Number(input.dataset.stepSize);
      input.value = Math.min(
        Number(input.dataset.max),
        Math.max(Number(input.dataset.min), next),
      );
    });
  });
}

const moneyMask = (cents) =>
  `${String(Math.floor(cents / 100)).padStart(2, "0")},${String(cents % 100).padStart(2, "0")}`;

// Opção edita o rascunho do grupo em memória; quem grava no storage é o
// Salvar do grupo. Cancelar em qualquer nível descarta o rascunho.
function openOptionEdit(group, optionId) {
  if (!group) return openGroups();
  const groupId = group.id;
  const existing = group.options.find((option) => option.id === optionId);
  const draft = existing
    ? { ...existing }
    : { id: "", title: "", price: "0,00", image: "", available: true };
  const cents = Math.round(
    (Number(String(draft.price).replace(".", "").replace(",", ".")) || 0) * 100,
  );
  showCatalog(
    t(
      existing
        ? "restaurant_catalog_option_edit_title"
        : "restaurant_catalog_option_new_title",
    ),
    groupLabel(group),
    `${field(t("restaurant_catalog_option_name_label"), `<input id="option-name" value="${esc(draft.title)}" class="${inputClass}" />`)}
     ${field(t("restaurant_catalog_option_price_label"), `<input id="option-price" inputmode="numeric" autocomplete="off" value="R$ ${moneyMask(cents)}" class="${inputClass}" />`)}
     ${field(t("restaurant_catalog_option_image_label"), `<div class="flex items-center gap-3">${draft.image ? `<img id="option-image-preview" src="${esc(draft.image)}" alt="" class="h-14 w-14 rounded-lg object-cover" />` : `<span id="option-image-preview"></span>`}<button type="button" id="option-image-button" class="cursor-pointer rounded-lg border-2 border-solid border-gray-3 bg-transparent px-3 py-2 font-mulish font-bold text-text-primary dark:border-black-5 dark:text-text-primary-dark">${t("restaurant_profile_change_image_button")}</button><input id="option-image-input" type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml,image/avif" hidden /></div>`)}
     <div class="flex items-center justify-between gap-4"><span class="${labelClass}">${t("restaurant_catalog_option_available_label")}</span>${toggleSwitch("optionAvailable", t("restaurant_catalog_option_available_label"), draft.available)}</div>
     <p class="${hintClass}" id="option-feedback" aria-live="polite"></p>
     ${existing ? `<button type="button" id="option-delete" class="cursor-pointer self-start border-0 bg-transparent px-2 py-2 font-mulish font-bold text-danger">${t("restaurant_catalog_option_delete")}</button>` : ""}
     <div class="flex gap-3">
       <button type="button" id="option-cancel" class="flex-1 cursor-pointer rounded-lg border-2 border-solid border-gray-3 bg-transparent px-4 py-2.5 font-mulish font-bold text-text-primary dark:border-black-5 dark:text-text-primary-dark">${t("common_cancel")}</button>
       <button type="button" id="option-save" class="flex-1 cursor-pointer rounded-lg border-0 bg-accent-soft px-4 py-2.5 font-mulish font-bold text-text-primary-dark">${t("restaurant_save_button")}</button>
     </div>`,
    () => {
      const priceInput = editEl.querySelector("#option-price");
      priceInput.addEventListener("input", () => {
        const value =
          Number(priceInput.value.replace(/\D/g, "").slice(0, 9)) || 0;
        priceInput.value = `R$ ${moneyMask(value)}`;
        draft.price = value
          ? `${Math.floor(value / 100)},${String(value % 100).padStart(2, "0")}`
          : "0,00";
      });
      editEl
        .querySelector("[data-toggle='optionAvailable']")
        ?.addEventListener("click", (event) => {
          draft.available = !draft.available;
          event.currentTarget.setAttribute(
            "aria-checked",
            String(draft.available),
          );
          event.currentTarget.classList.toggle(
            "bg-accent-soft",
            draft.available,
          );
          event.currentTarget.firstElementChild.style.transform =
            draft.available ? "translateX(20px)" : "translateX(0)";
        });
      const imageInput = editEl.querySelector("#option-image-input");
      editEl
        .querySelector("#option-image-button")
        .addEventListener("click", () => imageInput.click());
      imageInput.addEventListener("change", () => {
        const file = imageInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const image = new Image();
          image.onload = () => {
            const scale = Math.min(
              1,
              640 / Math.max(image.width, image.height),
            );
            if (scale >= 1 || file.type === "image/svg+xml") {
              draft.image = reader.result;
            } else {
              const canvas = document.createElement("canvas");
              canvas.width = Math.round(image.width * scale);
              canvas.height = Math.round(image.height * scale);
              canvas
                .getContext("2d")
                .drawImage(image, 0, 0, canvas.width, canvas.height);
              draft.image = canvas.toDataURL("image/jpeg", 0.82);
            }
            const preview = editEl.querySelector("#option-image-preview");
            preview.outerHTML = `<img id="option-image-preview" src="${draft.image}" alt="" class="h-14 w-14 rounded-lg object-cover" />`;
          };
          image.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
      editEl
        .querySelector("#option-cancel")
        .addEventListener("click", () => openGroupEdit(groupId, group));
      editEl.querySelector("#option-save").addEventListener("click", () => {
        draft.title = editEl.querySelector("#option-name").value.trim();
        if (!draft.title) {
          editEl.querySelector("#option-feedback").textContent = t(
            "restaurant_catalog_option_name_required",
          );
          return;
        }
        if (!draft.id) {
          const base = window.restaurantMenu.slug(draft.title);
          draft.id = base;
          let suffix = 2;
          while (group.options.some((option) => option.id === draft.id))
            draft.id = `${base}-${suffix++}`;
        }
        group.options = existing
          ? group.options.map((option) =>
              option.id === draft.id ? draft : option,
            )
          : [...group.options, draft];
        toast(t("restaurant_catalog_option_saved"));
        openGroupEdit(groupId, group);
      });
      editEl.querySelector("#option-delete")?.addEventListener("click", () => {
        const usage = groupUsage(groupId, draft.id);
        if (usage) {
          editEl.querySelector("#option-feedback").textContent = t(
            "restaurant_catalog_option_delete_blocked",
            usage,
          );
          return;
        }
        group.options = group.options.filter(
          (option) => option.id !== draft.id,
        );
        openGroupEdit(groupId, group);
      });
    },
    () => openGroupEdit(groupId, group),
  );
}

function openCombos() {
  const combos = allMenuItems.filter((item) => item.kind === "combo");
  showCatalog(
    t("restaurant_catalog_combos_label"),
    t("restaurant_catalog_combos_hint"),
    `<div class="flex flex-col divide-y divide-gray-3 dark:divide-black-5">
       ${combos.map((combo) => catalogRow(`data-combo-open="${esc(combo.id)}"`, combo.title, combo.description || "", combo.image)).join("")}
     </div>
     <button type="button" id="add-combo" class="cursor-pointer self-start border-0 bg-transparent px-2 py-2 font-mulish font-bold text-accent">+ ${t("restaurant_catalog_combo_add")}</button>`,
    () => {
      editEl.querySelectorAll("[data-combo-open]").forEach((button) =>
        button.addEventListener("click", () => {
          location.href = `editor.html?id=${button.dataset.comboOpen}`;
        }),
      );
      editEl.querySelector("#add-combo").addEventListener("click", () => {
        location.href = "new-item.html?kind=combo";
      });
    },
  );
}

// --- Tamanhos (definições de variante) -----------------------------------
const definitionLabel = (definition) =>
  definition.labelKey ? t(definition.labelKey) : definition.label;
const definitionUsage = (id) =>
  allMenuItems.filter((item) =>
    (item.variants || []).some((variant) => variant.id === id),
  ).length;

const sectionLabel = (section) => window.restaurantSections.label(section, t);
const toggleChipClass = (active) =>
  `cursor-pointer rounded-lg border-0 px-3 py-2 font-mulish font-bold motion-safe:transition-colors motion-safe:duration-150 ${active ? "bg-accent-soft text-text-primary-dark" : "bg-gray-2 text-text-primary dark:bg-black-4 dark:text-text-primary-dark"}`;

function openSizes() {
  showCatalog(
    t("restaurant_editor_sizes_label"),
    t("restaurant_definitions_sizes_hint"),
    `<div class="flex flex-col gap-3">
       <h2 class="m-0 font-mulish font-bold text-text-primary dark:text-text-primary-dark">${esc(t("restaurant_definitions_size_groups_label"))}</h2>
       <div class="flex flex-col divide-y divide-gray-3 dark:divide-black-5">
         ${variantGroups
           .map((group) =>
             catalogRow(
               `data-size-group-open="${esc(group.id)}"`,
               group.title,
               [
                 group.sectionIds
                   .map((id) =>
                     catalogSections.find((section) => section.id === id),
                   )
                   .filter(Boolean)
                   .map(sectionLabel)
                   .join(", "),
                 group.definitionIds
                   .map((id) =>
                     variantDefinitions.find((entry) => entry.id === id),
                   )
                   .filter(Boolean)
                   .map(definitionLabel)
                   .join(" · "),
               ]
                 .filter(Boolean)
                 .join(" — "),
               "",
             ),
           )
           .join("")}
       </div>
       <button type="button" id="add-size-group" class="cursor-pointer self-start border-0 bg-transparent px-2 py-2 font-mulish font-bold text-accent">+ ${t("restaurant_definitions_size_group_add")}</button>
     </div>
     <div class="flex flex-col gap-3">
       <h2 class="m-0 font-mulish font-bold text-text-primary dark:text-text-primary-dark">${esc(t("restaurant_editor_sizes_label"))}</h2>
       <div class="flex flex-col divide-y divide-gray-3 dark:divide-black-5">
         ${variantDefinitions
           .map((definition, index) =>
             catalogRow(
               `data-size-open="${esc(definition.id)}"`,
               definitionLabel(definition),
               [
                 definition.detail,
                 t(
                   "restaurant_definitions_size_usage",
                   definitionUsage(definition.id),
                 ),
               ]
                 .filter(Boolean)
                 .join(" · "),
               "",
             ).replace(
               "</div>",
               `<span class="h-4 w-4 flex-none rounded-full" style="background-color:${esc(definition.color)}"></span><button type="button" data-size-move="-1" data-size-id="${esc(definition.id)}" aria-label="${esc(t("restaurant_catalog_move_up", definitionLabel(definition)))}" ${index === 0 ? "disabled" : ""} class="flex h-8 w-8 flex-none cursor-pointer items-center justify-center rounded-lg border-0 bg-gray-2 font-mulish font-bold text-text-primary disabled:opacity-35 dark:bg-black-4 dark:text-text-primary-dark">↑</button><button type="button" data-size-move="1" data-size-id="${esc(definition.id)}" aria-label="${esc(t("restaurant_catalog_move_down", definitionLabel(definition)))}" ${index === variantDefinitions.length - 1 ? "disabled" : ""} class="flex h-8 w-8 flex-none cursor-pointer items-center justify-center rounded-lg border-0 bg-gray-2 font-mulish font-bold text-text-primary disabled:opacity-35 dark:bg-black-4 dark:text-text-primary-dark">↓</button></div>`,
             ),
           )
           .join("")}
       </div>
       <button type="button" id="add-size" class="cursor-pointer self-start border-0 bg-transparent px-2 py-2 font-mulish font-bold text-accent">+ ${t("restaurant_definitions_size_add")}</button>
     </div>`,
    () => {
      editEl
        .querySelectorAll("[data-size-group-open]")
        .forEach((button) =>
          button.addEventListener("click", () =>
            openSizeGroupEdit(button.dataset.sizeGroupOpen),
          ),
        );
      editEl
        .querySelector("#add-size-group")
        .addEventListener("click", () => openSizeGroupEdit(null));
      editEl
        .querySelectorAll("[data-size-open]")
        .forEach((button) =>
          button.addEventListener("click", () =>
            openSizeEdit(button.dataset.sizeOpen),
          ),
        );
      editEl.querySelectorAll("[data-size-move]").forEach((button) => {
        button.addEventListener("click", () => {
          const definitions = [...variantDefinitions];
          const index = definitions.findIndex(
            (entry) => entry.id === button.dataset.sizeId,
          );
          const target = index + Number(button.dataset.sizeMove);
          if (target < 0 || target >= definitions.length) return;
          [definitions[index], definitions[target]] = [
            definitions[target],
            definitions[index],
          ];
          variantDefinitions =
            window.restaurantMenu.saveDefinitions(definitions);
          openSizes();
        });
      });
      editEl
        .querySelector("#add-size")
        .addEventListener("click", () => openSizeEdit(null));
    },
  );
}

function openSizeGroupEdit(id, draftState = null) {
  const existing = variantGroups.find((entry) => entry.id === id);
  const draft =
    draftState ||
    (existing
      ? JSON.parse(JSON.stringify(existing))
      : {
          id: "",
          title: "",
          sectionIds: [],
          definitionIds: [],
          defaultDefinitionId: "",
        });
  const selectableSections = catalogSections.filter(
    (section) => section.id !== "destaques",
  );
  const selectableDefinitions = variantDefinitions.filter(
    (definition) => definition.id !== "unico",
  );
  const rerender = () => {
    draft.title =
      editEl.querySelector("#size-group-title")?.value ?? draft.title;
    openSizeGroupEdit(id, draft);
  };
  showCatalog(
    t(
      existing
        ? "restaurant_definitions_size_group_edit_title"
        : "restaurant_definitions_size_group_new_title",
    ),
    "",
    `${field(t("restaurant_definitions_size_group_title_label"), `<input id="size-group-title" value="${esc(draft.title)}" class="${inputClass}" />`)}
     ${field(
       t("restaurant_definitions_size_group_sections_label"),
       `<div class="flex flex-wrap gap-2">${selectableSections
         .map(
           (section) =>
             `<button type="button" data-group-section="${esc(section.id)}" aria-pressed="${draft.sectionIds.includes(section.id)}" class="${toggleChipClass(draft.sectionIds.includes(section.id))}">${esc(sectionLabel(section))}</button>`,
         )
         .join("")}</div>`,
     )}
     ${field(
       t("restaurant_definitions_size_group_sizes_label"),
       `<div class="flex flex-wrap gap-2">${selectableDefinitions
         .map(
           (definition) =>
             `<button type="button" data-group-definition="${esc(definition.id)}" aria-pressed="${draft.definitionIds.includes(definition.id)}" class="${toggleChipClass(draft.definitionIds.includes(definition.id))}">${esc(definitionLabel(definition))}${definition.detail ? ` - ${esc(definition.detail)}` : ""}</button>`,
         )
         .join("")}</div>`,
     )}
     ${field(
       t("restaurant_definitions_size_group_default_label"),
       `<select id="size-group-default" class="${inputClass}">${draft.definitionIds
         .map((definitionId) =>
           variantDefinitions.find((entry) => entry.id === definitionId),
         )
         .filter(Boolean)
         .map(
           (definition) =>
             `<option value="${esc(definition.id)}" ${definition.id === draft.defaultDefinitionId ? "selected" : ""}>${esc(definitionLabel(definition))}</option>`,
         )
         .join("")}</select>`,
     )}
     <p class="${hintClass}" id="size-group-feedback" aria-live="polite"></p>
     ${existing ? `<button type="button" id="size-group-delete" class="cursor-pointer self-start border-0 bg-transparent px-2 py-2 font-mulish font-bold text-danger">${t("restaurant_definitions_size_group_delete")}</button>` : ""}
     <div class="flex gap-3">
       <button type="button" id="size-group-cancel" class="flex-1 cursor-pointer rounded-lg border-2 border-solid border-gray-3 bg-transparent px-4 py-2.5 font-mulish font-bold text-text-primary dark:border-black-5 dark:text-text-primary-dark">${t("common_cancel")}</button>
       <button type="button" id="size-group-save" class="flex-1 cursor-pointer rounded-lg border-0 bg-accent-soft px-4 py-2.5 font-mulish font-bold text-text-primary-dark">${t("restaurant_save_button")}</button>
     </div>`,
    () => {
      editEl.querySelectorAll("[data-group-section]").forEach((button) =>
        button.addEventListener("click", () => {
          const sectionId = button.dataset.groupSection;
          draft.sectionIds = draft.sectionIds.includes(sectionId)
            ? draft.sectionIds.filter((entry) => entry !== sectionId)
            : [...draft.sectionIds, sectionId];
          rerender();
        }),
      );
      editEl.querySelectorAll("[data-group-definition]").forEach((button) =>
        button.addEventListener("click", () => {
          const definitionId = button.dataset.groupDefinition;
          draft.definitionIds = draft.definitionIds.includes(definitionId)
            ? draft.definitionIds.filter((entry) => entry !== definitionId)
            : [...draft.definitionIds, definitionId];
          if (!draft.definitionIds.includes(draft.defaultDefinitionId))
            draft.defaultDefinitionId = draft.definitionIds[0] || "";
          rerender();
        }),
      );
      editEl
        .querySelector("#size-group-cancel")
        .addEventListener("click", openSizes);
      editEl.querySelector("#size-group-save").addEventListener("click", () => {
        draft.title = editEl.querySelector("#size-group-title").value.trim();
        draft.defaultDefinitionId =
          editEl.querySelector("#size-group-default").value ||
          draft.definitionIds[0] ||
          "";
        if (
          !draft.title ||
          !draft.sectionIds.length ||
          draft.definitionIds.length < 2
        ) {
          editEl.querySelector("#size-group-feedback").textContent = t(
            "restaurant_definitions_size_group_invalid",
          );
          return;
        }
        if (!draft.id) {
          const base = window.restaurantMenu.slug(draft.title);
          draft.id = base;
          let suffix = 2;
          while (variantGroups.some((entry) => entry.id === draft.id))
            draft.id = `${base}-${suffix++}`;
        }
        const groups = existing
          ? variantGroups.map((entry) =>
              entry.id === draft.id ? draft : entry,
            )
          : [...variantGroups, draft];
        variantGroups = window.restaurantMenu.saveVariantGroups(groups);
        toast(t("restaurant_definitions_size_group_saved"));
        openSizes();
      });
      editEl
        .querySelector("#size-group-delete")
        ?.addEventListener("click", () => {
          variantGroups = window.restaurantMenu.saveVariantGroups(
            variantGroups.filter((entry) => entry.id !== draft.id),
          );
          openSizes();
        });
    },
    openSizes,
  );
}

function openSizeEdit(id) {
  const existing = variantDefinitions.find((entry) => entry.id === id);
  const draft = existing
    ? { ...existing }
    : { id: "", label: "", labelKey: "", detail: "", color: "#fca336" };
  showCatalog(
    t(
      existing
        ? "restaurant_definitions_size_edit_title"
        : "restaurant_definitions_size_new_title",
    ),
    "",
    `${field(t("restaurant_editor_variant_name_label"), `<input id="size-name" value="${esc(existing ? definitionLabel(existing) : "")}" class="${inputClass}" />`)}
     ${field(t("restaurant_editor_variant_detail_label"), `<input id="size-detail" value="${esc(draft.detail)}" class="${inputClass}" />`)}
     ${field(t("restaurant_editor_variant_color_label"), `<span class="flex items-center gap-3"><input id="size-color" type="color" value="${esc(draft.color)}" aria-label="${esc(t("restaurant_editor_variant_color_label"))}" class="h-11 w-16 flex-none cursor-pointer rounded-lg border-2 border-solid border-gray-3 bg-transparent p-1 dark:border-black-5" /><input id="size-color-hex" value="${esc(draft.color)}" spellcheck="false" class="${inputClass} uppercase" /></span>`)}
     <p class="${hintClass}" id="size-feedback" aria-live="polite"></p>
     ${existing ? `<button type="button" id="size-delete" class="cursor-pointer self-start border-0 bg-transparent px-2 py-2 font-mulish font-bold text-danger">${t("restaurant_definitions_size_delete")}</button>` : ""}
     <div class="flex gap-3">
       <button type="button" id="size-cancel" class="flex-1 cursor-pointer rounded-lg border-2 border-solid border-gray-3 bg-transparent px-4 py-2.5 font-mulish font-bold text-text-primary dark:border-black-5 dark:text-text-primary-dark">${t("common_cancel")}</button>
       <button type="button" id="size-save" class="flex-1 cursor-pointer rounded-lg border-0 bg-accent-soft px-4 py-2.5 font-mulish font-bold text-text-primary-dark">${t("restaurant_save_button")}</button>
     </div>`,
    () => {
      const colorInput = editEl.querySelector("#size-color");
      const hexInput = editEl.querySelector("#size-color-hex");
      colorInput.addEventListener("input", () => {
        draft.color = colorInput.value;
        hexInput.value = colorInput.value;
      });
      hexInput.addEventListener("input", () => {
        const normalized = window.restaurantSections.normalizeColor(
          hexInput.value,
        );
        if (normalized) {
          draft.color = normalized;
          colorInput.value = normalized;
        }
      });
      editEl.querySelector("#size-cancel").addEventListener("click", openSizes);
      editEl.querySelector("#size-save").addEventListener("click", () => {
        draft.label = editEl.querySelector("#size-name").value.trim();
        draft.detail = editEl.querySelector("#size-detail").value.trim();
        if (!draft.label) {
          editEl.querySelector("#size-feedback").textContent = t(
            "restaurant_definitions_size_name_required",
          );
          return;
        }
        if (existing && draft.label !== definitionLabel(existing))
          draft.labelKey = "";
        if (!draft.id) {
          const base = window.restaurantMenu.slug(draft.label);
          draft.id = base;
          let suffix = 2;
          while (variantDefinitions.some((entry) => entry.id === draft.id))
            draft.id = `${base}-${suffix++}`;
        }
        const definitions = existing
          ? variantDefinitions.map((entry) =>
              entry.id === draft.id ? draft : entry,
            )
          : [...variantDefinitions, draft];
        variantDefinitions = window.restaurantMenu.saveDefinitions(definitions);
        toast(t("restaurant_definitions_size_saved"));
        openSizes();
      });
      editEl.querySelector("#size-delete")?.addEventListener("click", () => {
        const groupUsage = variantGroups.filter((group) =>
          group.definitionIds.includes(draft.id),
        ).length;
        if (groupUsage) {
          editEl.querySelector("#size-feedback").textContent = t(
            "restaurant_definitions_size_delete_blocked_group",
            groupUsage,
          );
          return;
        }
        const usage = definitionUsage(draft.id);
        if (usage) {
          editEl.querySelector("#size-feedback").textContent = t(
            "restaurant_definitions_size_delete_blocked",
            usage,
          );
          return;
        }
        variantDefinitions = window.restaurantMenu.saveDefinitions(
          variantDefinitions.filter((entry) => entry.id !== draft.id),
        );
        openSizes();
      });
    },
    openSizes,
  );
}

async function loadCatalog() {
  const catalog = await window.restaurantSections.loadMenu();
  catalogGroups = catalog.optionGroups || [];
  variantDefinitions = catalog.variantDefinitions || [];
  variantGroups = catalog.variantGroups || [];
  catalogSections = catalog.sections || [];
  allMenuItems = (catalog.items || []).filter((item) => !item.deleted);
  renderHome();
}
window.restaurantI18n.ready.then(loadCatalog);
addEventListener("restaurant-locale", loadCatalog);

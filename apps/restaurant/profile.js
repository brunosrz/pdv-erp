// Perfil: lista de configurações; tocar num item abre a tela de edição
// daquela informação (Salvar confirma, Cancelar/Esc descarta o rascunho).
// Preview sem backend: tudo persiste só neste aparelho.
const defaults = {
  storeName: "Sabores da Canastra",
  storeIcon: "",
  storeAddress: "",
  storeWhatsapp: "",
  storeEmail: "",
  username: "saboresdacanastra",
  passwordHash: "",
  storeFormat: "ambos",
  storeOpen: true,
  openTime: "18:00",
  closeTime: "23:00",
  openDays: ["S", "T", "Q", "Q2", "S2", "S3", "D"],
  deliveryMarkup: "15",
  deliveryFee: "5,00",
  minOrder: "20,00",
  prepTime: "40",
  payPix: true,
  payCard: true,
  payCash: true,
  notifyNewOrder: true,
  notifySound: true,
  themePref: localStorage.getItem("theme") === "light" ? "light" : "dark",
  locale: "pt-BR",
};
const settings = {
  ...defaults,
  ...JSON.parse(localStorage.getItem("restaurantSettings") || "{}"),
};

const { t } = window.restaurantI18n;
const listEl = document.querySelector("#profile-list");
const editEl = document.querySelector("#profile-edit");
const contentEl = document.querySelector(".profile-content");
let summaryCounts = null;
let allMenuItems = [];
let menuSections = [];
let catalogGroups = [];
let catalogFilter = "all";
let currentEdit = null;
let listScroll = 0;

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

// Espelho em cookie do que o SSR Nitro injeta no servidor: tema,
// idioma e nome da loja chegam prontos no HTML, sem flash.
function mirrorCookie(name, value) {
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

function applyTheme() {
  const dark =
    settings.themePref === "dark" ||
    (settings.themePref === "auto" &&
      matchMedia("(prefers-color-scheme: dark)").matches);
  document.body.classList.toggle("dark", dark);
  localStorage.setItem("theme", dark ? "dark" : "light");
  mirrorCookie("restaurant-theme", dark ? "dark" : "light");
}

function persist(message = t("restaurant_profile_setting_saved")) {
  localStorage.setItem("restaurantSettings", JSON.stringify(settings));
  mirrorCookie("restaurant-locale", settings.locale);
  if (settings.storeName)
    mirrorCookie("restaurant-store-name", settings.storeName);
  // Logo pequena viaja em cookie pro SSR ja entregar no header;
  // imagem grande fica so no storage (cookie estouraria).
  if (settings.storeIcon && settings.storeIcon.length <= 3000)
    mirrorCookie("restaurant-store-icon", settings.storeIcon);
  else
    document.cookie = "restaurant-store-icon=; Path=/; Max-Age=0; SameSite=Lax";
  dispatchEvent(new Event("restaurant-settings"));
  renderList();
  if (message) toast(message);
}

const esc = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const FORMAT_KEYS = {
  delivery: "restaurant_profile_format_delivery",
  fisico: "restaurant_profile_format_physical",
  ambos: "restaurant_profile_format_both",
};
// Tema e idioma são seletores diretos na lista de Preferências, sem
// tela interna: tocar aplica na hora e persiste.
const THEME_OPTIONS = [
  ["light", "settings_theme_light"],
  ["dark", "settings_theme_dark"],
  ["auto", "settings_theme_system"],
];
const LOCALE_OPTIONS = [
  ["pt-BR", "restaurant_profile_language_portuguese"],
  ["en", "restaurant_profile_language_english"],
];
const DAY_KEYS = {
  D: "restaurant_profile_day_sunday",
  S: "restaurant_profile_day_monday",
  T: "restaurant_profile_day_tuesday",
  Q: "restaurant_profile_day_wednesday",
  Q2: "restaurant_profile_day_thursday",
  S2: "restaurant_profile_day_friday",
  S3: "restaurant_profile_day_saturday",
};
const dayName = (day) => t(DAY_KEYS[day]);

function daysSummary() {
  if (settings.openDays.length === 7) return t("restaurant_profile_days_all");
  if (!settings.openDays.length) return t("restaurant_profile_days_none");
  return Object.keys(DAY_KEYS)
    .filter((day) => settings.openDays.includes(day))
    .map((day) => dayName(day).slice(0, 3))
    .join(", ");
}

// "18:00" guardado exibido no formato do idioma (6:00 PM em inglês).
function formatClock(value) {
  const [hour, minute] = String(value).split(":").map(Number);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return value;
  return window.restaurantI18n.formatTime(new Date(2000, 0, 1, hour, minute));
}

function paymentSummary() {
  const on = [
    settings.payPix && t("payment_method_pix"),
    settings.payCard && t("restaurant_profile_payment_card"),
    settings.payCash && t("payment_method_cash"),
  ].filter(Boolean);
  return on.length ? on.join(", ") : t("restaurant_profile_payment_none");
}

function notifySummary() {
  const on = [
    settings.notifyNewOrder && t("restaurant_profile_notify_new_order"),
    settings.notifySound && t("restaurant_profile_notify_sound"),
  ].filter(Boolean);
  return on.length
    ? new Intl.ListFormat(window.restaurantI18n.locale, {
        type: "conjunction",
      }).format(on)
    : t("restaurant_profile_notify_off");
}

const chevron =
  '<svg class="h-5 w-5 flex-none text-inactive dark:text-gray-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>';

function row(screen, label, value) {
  return `<button type="button" data-open="${screen}" class="flex w-full flex-1 items-center justify-between gap-4 bg-transparent px-5 py-4 text-left cursor-pointer border-0 hover:bg-gray-2 dark:hover:bg-black-4 motion-safe:transition-colors motion-safe:duration-150">
    <span class="flex min-w-0 flex-col gap-0.5">
      <span class="font-mulish font-semibold text-text-primary dark:text-text-primary-dark">${label}</span>
      <span class="truncate font-mulish text-sm text-inactive dark:text-gray-4">${esc(value)}</span>
    </span>${chevron}</button>`;
}

function toggleSwitch(key, label, on) {
  return `<button type="button" role="switch" aria-checked="${on}" aria-label="${label}" data-toggle="${key}" class="relative h-7 w-12 flex-none cursor-pointer rounded-full border-0 ${on ? "bg-accent-soft" : "bg-gray-3 dark:bg-black-4"} motion-safe:transition-colors motion-safe:duration-150"><span class="absolute top-1 left-1 h-5 w-5 rounded-full bg-paper motion-safe:transition-transform motion-safe:duration-150" style="transform: translateX(${on ? 20 : 0}px)"></span></button>`;
}

function section(title, rows, cell = "") {
  return `<div class="flex h-full flex-col overflow-hidden rounded-xl border-2 border-solid border-gray-3 bg-background-secondary dark:border-black-5 dark:bg-background-secondary-dark ${cell}">
    <h2 class="m-0 px-5 pt-4 pb-1 font-josefin text-lg font-bold text-text-primary dark:text-text-primary-dark">${title}</h2>
    <div class="flex flex-1 flex-col divide-y divide-gray-3 dark:divide-black-5">${rows}</div>
  </div>`;
}

const chipClass = (active) =>
  `flex-1 cursor-pointer rounded-lg border-0 px-3 py-2 font-mulish font-bold motion-safe:transition-colors motion-safe:duration-150 ${active ? "bg-accent-soft text-text-primary-dark" : "bg-gray-2 text-text-primary dark:bg-black-4 dark:text-text-primary-dark"}`;

// Linha de preferência com seletor inline (tema/idioma): sem tela
// interna, tocar numa opção aplica na hora.
function preferenceRow(label, options, current, attr) {
  return `<div class="flex flex-1 flex-col justify-center gap-2 px-5 py-4">
    <span class="font-mulish font-semibold text-text-primary dark:text-text-primary-dark">${label}</span>
    <div class="flex gap-2" role="group" aria-label="${label}">${options
      .map(
        ([value, key]) =>
          `<button type="button" ${attr}="${value}" aria-pressed="${current === value}" class="${chipClass(current === value)}">${t(key)}</button>`,
      )
      .join("")}</div>
  </div>`;
}

// --- Sessões do cardápio -------------------------------------------------
// Modelo único em sections.js: a lista daqui é a mesma que o cardápio
// desenha e que o editor de item oferece. Ordem do array é a ordem no
// cardápio; renomear guarda o nome antigo em aliases pros itens do
// menu.json/overrides antigos continuarem alocados.
function sectionItemCount(section) {
  return allMenuItems.filter((item) =>
    window.restaurantSections.itemInSection(item, section),
  ).length;
}

function menuSectionsCell() {
  const sections = menuSections;
  const rows = sections
    .map((sectionData, index) => {
      const count = summaryCounts
        ? t(
            "restaurant_profile_menu_sections_count",
            sectionItemCount(sectionData),
          )
        : "";
      const moveButton = (direction, disabled, label) =>
        `<button type="button" data-section-move="${direction}" data-section-id="${esc(sectionData.id)}" aria-label="${esc(label)}" ${disabled ? "disabled" : ""} class="flex h-8 w-8 flex-none cursor-pointer items-center justify-center rounded-lg border-0 bg-gray-2 font-mulish font-bold text-text-primary disabled:cursor-not-allowed disabled:opacity-35 dark:bg-black-4 dark:text-text-primary-dark">${direction < 0 ? "↑" : "↓"}</button>`;
      return `<div class="flex flex-1 items-center gap-2 px-3 py-2">
        <button type="button" data-section-open="${esc(sectionData.id)}" class="flex min-w-0 flex-1 cursor-pointer items-center gap-3 border-0 bg-transparent px-2 py-2 text-left">
          <span class="h-10 w-14 flex-none overflow-hidden rounded-lg bg-cover bg-center" style="${window.restaurantSections.headerStyle(sectionData)}"></span>
          <span class="flex min-w-0 flex-col gap-0.5">
            <span class="flex items-center gap-2 truncate font-mulish font-semibold text-text-primary dark:text-text-primary-dark"><span class="h-3 w-3 flex-none rounded-full" style="background-color:${esc(sectionData.color)}"></span>${esc(window.restaurantSections.label(sectionData, t))}</span>
            <span class="truncate font-mulish text-sm text-inactive dark:text-gray-4">${esc(count)}</span>
          </span>${chevron}
        </button>
        <button type="button" data-section-duplicate="${esc(sectionData.id)}" aria-label="${esc(t("restaurant_profile_menu_sections_duplicate"))}" class="flex h-8 w-8 flex-none cursor-pointer items-center justify-center rounded-lg border-0 bg-gray-2 font-mulish font-bold text-text-primary dark:bg-black-4 dark:text-text-primary-dark">⧉</button>
        ${moveButton(-1, index === 0, t("restaurant_profile_menu_sections_move_up", window.restaurantSections.label(sectionData, t)))}
        ${moveButton(1, index === sections.length - 1, t("restaurant_profile_menu_sections_move_down", window.restaurantSections.label(sectionData, t)))}
      </div>`;
    })
    .join("");
  return section(
    t("restaurant_profile_menu_section"),
    rows +
      `<button type="button" id="add-section" class="w-full flex-none cursor-pointer border-0 bg-transparent px-5 py-4 text-left font-mulish font-bold text-accent hover:bg-gray-2 dark:hover:bg-black-4 motion-safe:transition-colors motion-safe:duration-150">+ ${t("restaurant_profile_menu_sections_add")}</button>` +
      row(
        "catalog-groups",
        t("restaurant_catalog_groups_label"),
        t("restaurant_catalog_groups_count", catalogGroups.length),
      ) +
      row(
        "catalog-combos",
        t("restaurant_catalog_combos_label"),
        t(
          "restaurant_catalog_combos_count",
          allMenuItems.filter((item) => item.kind === "combo").length,
        ),
      ),
    "@min-[820px]:col-span-6 @min-[820px]:row-span-2",
  );
}

function moveSection(id, direction) {
  const sections = [...menuSections];
  const index = sections.findIndex((entry) => entry.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= sections.length) return;
  [sections[index], sections[target]] = [sections[target], sections[index]];
  menuSections = sections;
  window.restaurantSections.save(sections);
  renderList();
}

function renderList() {
  if (!window.restaurantI18n.loaded) return;
  const icon = settings.storeIcon || "brand/favicon.svg";
  const notInformed = t("restaurant_profile_not_informed");
  const summary = summaryCounts
    ? t("restaurant_profile_summary", summaryCounts.total, summaryCounts.orders)
    : t("restaurant_profile_loading_summary");
  listEl.innerHTML = `
    <div class="flex items-center justify-between gap-4">
      <h1 class="m-0 font-josefin text-[28px] font-bold text-text-primary dark:text-text-primary-dark">${t("restaurant_profile_title")}</h1>
      <span class="rounded-md px-2.5 py-1 font-mulish text-sm font-bold text-text-primary-dark ${settings.storeOpen ? "bg-success" : "bg-danger"}">${t(settings.storeOpen ? "restaurant_profile_store_open_badge" : "restaurant_profile_store_paused_badge")}</span>
    </div>
    <button type="button" data-open="loja" class="flex items-center gap-4 rounded-xl border-2 border-solid border-gray-3 bg-background-secondary p-5 text-left cursor-pointer dark:border-black-5 dark:bg-background-secondary-dark hover:bg-gray-2 dark:hover:bg-black-4 motion-safe:transition-colors motion-safe:duration-150">
      <img src="${esc(icon)}" alt="${t("restaurant_profile_store_icon_alt")}" class="h-16 w-16 flex-none rounded-xl border-2 border-solid border-gray-3 object-cover dark:border-black-5" />
      <span class="flex min-w-0 flex-1 flex-col gap-1">
        <span class="truncate font-josefin text-xl font-bold text-accent">${esc(settings.storeName || t("brand_name"))}</span>
        <span class="font-mulish text-sm text-inactive dark:text-gray-4">${esc(summary)}</span>
      </span>${chevron}
    </button>
    <div class="grid gap-5 @min-[820px]:grid-cols-12">
      ${section(
        t("restaurant_profile_store_section"),
        row(
          "loja",
          t("restaurant_profile_store_name_icon_label"),
          settings.storeName || notInformed,
        ) +
          row(
            "endereco",
            t("restaurant_profile_address_label"),
            settings.storeAddress || notInformed,
          ) +
          row(
            "whatsapp",
            t("restaurant_profile_whatsapp_label"),
            settings.storeWhatsapp || notInformed,
          ) +
          row(
            "email",
            t("restaurant_profile_email_label"),
            settings.storeEmail || notInformed,
          ) +
          row(
            "formato",
            t("restaurant_profile_store_format_label"),
            t(FORMAT_KEYS[settings.storeFormat]),
          ) +
          row(
            "horario",
            t("restaurant_profile_hours_days_label"),
            t(
              "restaurant_profile_hours_summary",
              formatClock(settings.openTime),
              formatClock(settings.closeTime),
              daysSummary(),
            ),
          ) +
          `<div class="flex flex-1 items-center justify-between gap-4 px-5 py-4">
            <span class="flex flex-col gap-0.5">
              <span class="font-mulish font-semibold text-text-primary dark:text-text-primary-dark">${t("restaurant_profile_store_open_label")}</span>
              <span class="font-mulish text-sm text-inactive dark:text-gray-4">${t("restaurant_profile_store_open_hint")}</span>
            </span>${toggleSwitch("storeOpen", t("restaurant_profile_store_open_label"), settings.storeOpen)}
          </div>`,
        "@min-[820px]:col-span-6 @min-[820px]:row-span-3",
      )}
      ${section(
        t("restaurant_profile_delivery_section"),
        row(
          "percentual",
          t("restaurant_profile_delivery_markup_label"),
          `${settings.deliveryMarkup}%`,
        ) +
          row(
            "valores",
            t("restaurant_profile_delivery_values_label"),
            t(
              "restaurant_profile_delivery_values_summary",
              window.restaurantI18n.formatPriceText(settings.deliveryFee),
              window.restaurantI18n.formatPriceText(settings.minOrder),
              settings.prepTime,
            ),
          ),
        "@min-[820px]:col-span-6",
      )}
      ${section(
        t("restaurant_profile_payment_section"),
        row(
          "pagamento",
          t("restaurant_profile_payment_accepted_label"),
          paymentSummary(),
        ),
        "@min-[820px]:col-span-6",
      )}
      ${section(
        t("nav_orders"),
        row(
          "notificacoes",
          t("restaurant_profile_notifications_label"),
          notifySummary(),
        ),
        "@min-[820px]:col-span-6",
      )}
      ${menuSectionsCell()}
      ${section(
        t("settings_preferences_title"),
        preferenceRow(
          t("restaurant_profile_theme_label"),
          THEME_OPTIONS,
          settings.themePref,
          "data-theme-pref",
        ) +
          preferenceRow(
            t("restaurant_profile_language_label"),
            LOCALE_OPTIONS,
            settings.locale,
            "data-locale",
          ),
        "@min-[820px]:col-span-6",
      )}
      ${section(
        t("restaurant_profile_account_section"),
        row(
          "usuario",
          t("restaurant_profile_username_label"),
          settings.username || notInformed,
        ) +
          row("senha", t("restaurant_profile_password_label"), "••••••••") +
          `<button type="button" id="logout" class="w-full flex-1 bg-transparent px-5 py-4 text-left font-mulish font-bold text-danger cursor-pointer border-0 hover:bg-gray-2 dark:hover:bg-black-4 motion-safe:transition-colors motion-safe:duration-150">${t("restaurant_profile_logout_button")}</button>`,
        "@min-[820px]:col-span-6",
      )}
    </div>`;
  listEl
    .querySelectorAll("[data-open]")
    .forEach((button) =>
      button.addEventListener("click", () =>
        button.dataset.open === "catalog-groups"
          ? openGroups()
          : button.dataset.open === "catalog-combos"
            ? openCombos()
            : openEdit(button.dataset.open),
      ),
    );
  listEl.querySelectorAll("[data-toggle]").forEach((button) =>
    button.addEventListener("click", () => {
      settings.storeOpen = !settings.storeOpen;
      persist(
        t(
          settings.storeOpen
            ? "restaurant_profile_store_opened_toast"
            : "restaurant_profile_store_paused_toast",
        ),
      );
    }),
  );
  listEl.querySelectorAll("[data-theme-pref]").forEach((button) =>
    button.addEventListener("click", () => {
      if (settings.themePref === button.dataset.themePref) return;
      settings.themePref = button.dataset.themePref;
      applyTheme();
      persist();
    }),
  );
  listEl.querySelectorAll("[data-locale]").forEach((button) =>
    button.addEventListener("click", async () => {
      if (settings.locale === button.dataset.locale) return;
      settings.locale = button.dataset.locale;
      localStorage.setItem("restaurantSettings", JSON.stringify(settings));
      mirrorCookie("restaurant-locale", settings.locale);
      dispatchEvent(new Event("restaurant-settings"));
      await window.restaurantI18n.setLocale(settings.locale);
      toast(t("restaurant_profile_setting_saved"));
    }),
  );
  listEl
    .querySelectorAll("[data-section-open]")
    .forEach((button) =>
      button.addEventListener("click", () =>
        openSectionEdit(button.dataset.sectionOpen),
      ),
    );
  listEl
    .querySelectorAll("[data-section-move]")
    .forEach((button) =>
      button.addEventListener("click", () =>
        moveSection(
          button.dataset.sectionId,
          Number(button.dataset.sectionMove),
        ),
      ),
    );
  listEl.querySelectorAll("[data-section-duplicate]").forEach((button) =>
    button.addEventListener("click", () => {
      const source = menuSections.find(
        (entry) => entry.id === button.dataset.sectionDuplicate,
      );
      if (!source) return;
      const copy = {
        ...source,
        id: `${source.id}-copia-${Date.now()}`,
        title: `${window.restaurantSections.label(source, t)} ${t("restaurant_menu_copy_suffix")}`,
        labelKey: "",
        aliases: [],
      };
      const sections = [...menuSections];
      sections.splice(sections.indexOf(source) + 1, 0, copy);
      menuSections = sections;
      window.restaurantSections.save(sections);
      // Mesmos itens referenciados (D5): item ganha a sessão nova.
      for (const item of allMenuItems.filter((entry) =>
        window.restaurantSections.itemInSection(entry, source),
      )) {
        item.section = [...new Set([...(item.section || []), copy.id])];
        window.restaurantMenu.patchItem(item.id, { section: item.section });
      }
      renderList();
    }),
  );
  listEl
    .querySelector("#add-section")
    ?.addEventListener("click", () => openSectionEdit(null));
  listEl
    .querySelector("#logout")
    .addEventListener("click", () =>
      toast(t("restaurant_profile_logout_prototype_toast")),
    );
}

// --- Tela de edição -------------------------------------------------------
const inputClass =
  "w-full box-border rounded-lg border-2 border-solid border-gray-3 bg-transparent px-3 py-2 font-mulish font-semibold text-text-primary dark:border-black-5 dark:text-text-primary-dark";
const labelClass =
  "font-mulish font-semibold text-text-primary dark:text-text-primary-dark";
const hintClass = "m-0 font-mulish text-sm text-inactive dark:text-gray-4";

function field(label, inner, hint = "") {
  return `<div class="flex flex-col gap-2"><span class="${labelClass}">${label}</span>${inner}${hint ? `<p class="${hintClass}">${hint}</p>` : ""}</div>`;
}

function textInput(key, draft, attrs = "") {
  return `<input data-draft-field="${key}" value="${esc(draft[key])}" class="${inputClass}" ${attrs} />`;
}

function chipGroup(key, options, draft) {
  return `<div class="flex gap-2" role="group">${options
    .map(
      ([value, label]) =>
        `<button type="button" data-draft-chip="${key}" data-value="${value}" aria-pressed="${draft[key] === value}" class="${chipClass(draft[key] === value)}">${label}</button>`,
    )
    .join("")}</div>`;
}

function toggleRow(key, label, draft, hint = "") {
  return `<div class="flex items-center justify-between gap-4">
    <span class="flex flex-col gap-0.5"><span class="${labelClass}">${label}</span>${hint ? `<span class="${hintClass}">${hint}</span>` : ""}</span>
    ${toggleSwitch(key, label, Boolean(draft[key]))}
  </div>`;
}

// Stepper integrado dos campos numéricos: −/+ no lugar do spinner nativo.
function parseNumber(text) {
  const clean = String(text).trim().replace(/\s/g, "");
  const normalized = clean.includes(",")
    ? clean.replace(/\./g, "").replace(",", ".")
    : clean;
  return Number(normalized);
}
function formatNumber(input, value) {
  const decimals = Number(input.dataset.decimals || 0);
  const clamped = Math.min(
    Number(input.dataset.max),
    Math.max(Number(input.dataset.min), value),
  );
  return clamped
    .toFixed(decimals)
    .replace(".", window.restaurantI18n.locale === "en" ? "." : ",");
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

// Telas de edição restantes (tema e idioma saíram: seletor direto na
// lista de Preferências). Título/dica por chave; corpo traduz ao abrir.
const SCREENS = {
  loja: {
    titleKey: "restaurant_profile_store_name_icon_label",
    hintKey: "restaurant_profile_store_screen_hint",
    keys: ["storeName", "storeIcon"],
    body: (draft) => `
      ${field(
        t("restaurant_profile_store_icon_alt"),
        `<div class="flex items-center gap-4">
          <img id="draft-icon-preview" src="${esc(draft.storeIcon || "brand/favicon.svg")}" alt="${t("restaurant_profile_store_icon_alt")}" class="h-16 w-16 flex-none rounded-xl border-2 border-solid border-gray-3 object-cover dark:border-black-5" />
          <button type="button" id="draft-icon-button" class="cursor-pointer rounded-lg border-2 border-solid border-gray-3 bg-transparent px-3 py-2 font-mulish font-bold text-text-primary dark:border-black-5 dark:text-text-primary-dark">${t("restaurant_profile_change_image_button")}</button>
          <input id="draft-icon-input" type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml,image/avif,.png,.jpg,.jpeg,.gif,.webp,.svg,.avif" hidden />
        </div>`,
        t("restaurant_profile_store_icon_hint"),
      )}
      ${field(t("restaurant_profile_store_name_label"), textInput("storeName", draft, 'type="text" autocomplete="organization"'))}`,
    validate: (draft) =>
      draft.storeName.trim() ? "" : t("restaurant_profile_store_name_required"),
  },
  endereco: {
    titleKey: "restaurant_profile_address_label",
    hintKey: "restaurant_profile_address_hint",
    keys: ["storeAddress"],
    body: (draft) =>
      field(
        t("restaurant_profile_address_label"),
        textInput(
          "storeAddress",
          draft,
          `type="text" autocomplete="street-address" placeholder="${t("restaurant_profile_address_placeholder")}"`,
        ),
      ),
  },
  whatsapp: {
    titleKey: "restaurant_profile_whatsapp_label",
    hintKey: "restaurant_profile_whatsapp_hint",
    keys: ["storeWhatsapp"],
    body: (draft) =>
      field(
        t("restaurant_profile_whatsapp_label"),
        textInput(
          "storeWhatsapp",
          draft,
          'type="tel" autocomplete="tel" inputmode="tel" placeholder="(00) 00000-0000"',
        ),
      ),
    validate: (draft) =>
      !draft.storeWhatsapp.trim() ||
      draft.storeWhatsapp.replace(/\D/g, "").length >= 10
        ? ""
        : t("restaurant_profile_whatsapp_incomplete"),
  },
  email: {
    titleKey: "restaurant_profile_email_label",
    hintKey: "restaurant_profile_email_hint",
    keys: ["storeEmail"],
    body: (draft) =>
      field(
        t("restaurant_profile_email_label"),
        textInput(
          "storeEmail",
          draft,
          `type="email" autocomplete="email" placeholder="${t("restaurant_profile_email_placeholder")}"`,
        ),
      ),
    validate: (draft) =>
      !draft.storeEmail.trim() ||
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.storeEmail.trim())
        ? ""
        : t("restaurant_profile_email_invalid"),
  },
  formato: {
    titleKey: "restaurant_profile_store_format_label",
    hintKey: "restaurant_profile_store_format_hint",
    keys: ["storeFormat"],
    body: (draft) =>
      chipGroup(
        "storeFormat",
        [
          ["delivery", t("restaurant_profile_format_delivery")],
          ["fisico", t("restaurant_profile_format_physical")],
          ["ambos", t("restaurant_profile_format_both")],
        ],
        draft,
      ),
  },
  horario: {
    titleKey: "restaurant_profile_hours_days_label",
    hintKey: "restaurant_profile_hours_hint",
    keys: ["openTime", "closeTime", "openDays"],
    body: (draft) => `
      <div class="flex items-center justify-between gap-4">
        <span class="${labelClass}">${t("restaurant_profile_opens_at_label")}</span>
        <input data-draft-field="openTime" type="time" value="${esc(draft.openTime)}" class="w-32 rounded-lg border-2 border-solid border-gray-3 bg-transparent px-3 py-2 text-right font-mulish font-semibold text-text-primary dark:border-black-5 dark:text-text-primary-dark" />
      </div>
      <div class="flex items-center justify-between gap-4">
        <span class="${labelClass}">${t("restaurant_profile_closes_at_label")}</span>
        <input data-draft-field="closeTime" type="time" value="${esc(draft.closeTime)}" class="w-32 rounded-lg border-2 border-solid border-gray-3 bg-transparent px-3 py-2 text-right font-mulish font-semibold text-text-primary dark:border-black-5 dark:text-text-primary-dark" />
      </div>
      ${field(
        t("restaurant_profile_open_days_label"),
        `<div class="flex gap-1.5" role="group">${Object.keys(DAY_KEYS)
          .map(
            (day) =>
              `<button type="button" data-draft-day="${day}" aria-label="${dayName(day)}" aria-pressed="${draft.openDays.includes(day)}" class="flex-1 cursor-pointer rounded-lg border-0 px-1 py-2 font-mulish text-sm font-bold motion-safe:transition-colors motion-safe:duration-150 ${draft.openDays.includes(day) ? "bg-accent-soft text-text-primary-dark" : "bg-gray-2 text-text-primary dark:bg-black-4 dark:text-text-primary-dark"}">${dayName(day).charAt(0)}</button>`,
          )
          .join("")}</div>`,
      )}`,
    validate: (draft) =>
      !draft.openTime || !draft.closeTime
        ? t("restaurant_profile_hours_required")
        : draft.openDays.length
          ? ""
          : t("restaurant_profile_open_day_required"),
  },
  percentual: {
    titleKey: "restaurant_profile_delivery_markup_title",
    hintKey: "restaurant_profile_delivery_markup_hint",
    keys: ["deliveryMarkup"],
    body: (draft) =>
      chipGroup(
        "deliveryMarkup",
        [
          ["0", "0%"],
          ["10", "10%"],
          ["15", "15%"],
          ["20", "20%"],
        ],
        draft,
      ),
  },
  valores: {
    titleKey: "restaurant_profile_delivery_values_label",
    hintKey: "restaurant_profile_delivery_values_hint",
    keys: ["deliveryFee", "minOrder", "prepTime"],
    body: (draft) => `
      ${stepper("deliveryFee", t("restaurant_profile_delivery_fee_label"), "R$", 0.5, 0, 999, 2, draft)}
      ${stepper("minOrder", t("restaurant_profile_min_order_label"), "R$", 1, 0, 9999, 2, draft)}
      ${stepper("prepTime", t("restaurant_profile_prep_time_label"), t("restaurant_profile_prep_time_unit"), 5, 1, 240, 0, draft)}`,
  },
  pagamento: {
    titleKey: "restaurant_profile_payment_section",
    hintKey: "restaurant_profile_payment_hint",
    keys: ["payPix", "payCard", "payCash"],
    body: (draft) => `
      ${toggleRow("payPix", t("payment_method_pix"), draft)}
      ${toggleRow("payCard", t("restaurant_profile_payment_card"), draft)}
      ${toggleRow("payCash", t("payment_method_cash"), draft)}`,
  },
  notificacoes: {
    titleKey: "restaurant_profile_notifications_label",
    hintKey: "restaurant_profile_notifications_hint",
    keys: ["notifyNewOrder", "notifySound"],
    body: (draft) => `
      ${toggleRow("notifyNewOrder", t("restaurant_profile_notify_new_order_label"), draft)}
      ${toggleRow("notifySound", t("restaurant_profile_notify_sound_label"), draft)}`,
  },
  usuario: {
    titleKey: "restaurant_profile_username_label",
    hintKey: "restaurant_profile_username_hint",
    keys: ["username"],
    body: (draft) =>
      field(
        t("restaurant_profile_username_label"),
        textInput("username", draft, 'type="text" autocomplete="username"'),
      ),
    validate: (draft) =>
      draft.username.trim() ? "" : t("restaurant_profile_username_required"),
  },
  senha: {
    // Sem hash salvo ainda nao ha senha atual pra confirmar: a tela
    // vira "definir senha" e nao pede um campo que aceitaria qualquer
    // valor.
    titleKey: () =>
      settings.passwordHash
        ? "restaurant_profile_change_password_title"
        : "restaurant_profile_set_password_title",
    hintKey: () =>
      settings.passwordHash
        ? "restaurant_profile_change_password_hint"
        : "restaurant_profile_set_password_hint",
    keys: [],
    body: () => `
      ${settings.passwordHash ? field(t("restaurant_profile_current_password_label"), `<input id="pwd-current" type="password" autocomplete="current-password" class="${inputClass}" />`) : ""}
      ${field(t("restaurant_profile_new_password_label"), `<input id="pwd-new" type="password" autocomplete="new-password" class="${inputClass}" />`, t("restaurant_profile_new_password_hint"))}
      ${field(t("restaurant_profile_confirm_password_label"), `<input id="pwd-confirm" type="password" autocomplete="new-password" class="${inputClass}" />`)}
      <p class="${hintClass}" id="password-feedback" aria-live="polite"></p>`,
  },
};
function paintEdit() {
  const { draft } = currentEdit;
  editEl.querySelectorAll("[data-draft-chip]").forEach((button) => {
    const on = draft[button.dataset.draftChip] === button.dataset.value;
    button.className = chipClass(on);
    button.setAttribute("aria-pressed", String(on));
  });
  editEl.querySelectorAll("[data-draft-day]").forEach((button) => {
    const on = draft.openDays.includes(button.dataset.draftDay);
    button.className = `flex-1 cursor-pointer rounded-lg border-0 px-1 py-2 font-mulish text-sm font-bold motion-safe:transition-colors motion-safe:duration-150 ${on ? "bg-accent-soft text-text-primary-dark" : "bg-gray-2 text-text-primary dark:bg-black-4 dark:text-text-primary-dark"}`;
    button.setAttribute("aria-pressed", String(on));
  });
  editEl.querySelectorAll("[data-toggle]").forEach((button) => {
    const on = Boolean(draft[button.dataset.toggle]);
    button.setAttribute("aria-checked", String(on));
    button.classList.toggle("bg-accent-soft", on);
    button.classList.toggle("bg-gray-3", !on);
    button.classList.toggle("dark:bg-black-4", !on);
    button.firstElementChild.style.transform = on
      ? "translateX(20px)"
      : "translateX(0)";
  });
  editEl.querySelectorAll("[data-step]").forEach((button) => {
    const input = document.getElementById(button.dataset.target);
    const value = parseNumber(input.value);
    button.disabled =
      Number(button.dataset.step) < 0
        ? value <= Number(input.dataset.min)
        : value >= Number(input.dataset.max);
  });
}

function openEdit(id) {
  const screen = SCREENS[id];
  const draft = {};
  for (const key of screen.keys)
    draft[key] = Array.isArray(settings[key])
      ? [...settings[key]]
      : settings[key];
  currentEdit = { id, draft };
  listScroll = contentEl.scrollTop;
  editEl.innerHTML = `
    <div class="flex flex-col gap-5 motion-safe:animate-[rise_220ms_ease_both]">
      <div class="flex items-center gap-3">
        <button type="button" id="edit-back" aria-label="${t("restaurant_profile_back_label")}" class="flex h-10 w-10 flex-none cursor-pointer items-center justify-center rounded-lg border-2 border-solid border-gray-3 bg-transparent text-text-primary dark:border-black-5 dark:text-text-primary-dark">
          <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg>
        </button>
        <h1 class="m-0 font-josefin text-[24px] font-bold text-text-primary dark:text-text-primary-dark">${t(typeof screen.titleKey === "function" ? screen.titleKey() : screen.titleKey)}</h1>
      </div>
      <p class="${hintClass}">${t(typeof screen.hintKey === "function" ? screen.hintKey() : screen.hintKey)}</p>
      <div class="flex flex-col gap-5 rounded-xl border-2 border-solid border-gray-3 bg-background-secondary p-5 dark:border-black-5 dark:bg-background-secondary-dark">
        ${screen.body(draft)}
      </div>
      <div class="flex gap-3">
        <button type="button" id="edit-cancel" class="flex-1 cursor-pointer rounded-lg border-2 border-solid border-gray-3 bg-transparent px-4 py-2.5 font-mulish font-bold text-text-primary dark:border-black-5 dark:text-text-primary-dark">${t("common_cancel")}</button>
        <button type="button" id="edit-save" class="flex-1 cursor-pointer rounded-lg border-0 bg-accent-soft px-4 py-2.5 font-mulish font-bold text-text-primary-dark">${t("restaurant_save_button")}</button>
      </div>
    </div>`;
  listEl.classList.add("hidden");
  editEl.classList.remove("hidden");
  editEl.classList.add("flex");
  editEl.hidden = false;
  contentEl.scrollTop = 0;
  bindEdit();
  paintEdit();
  editEl.querySelector("input, select")?.focus();
}

function closeEdit() {
  currentEdit = null;
  editEl.classList.add("hidden");
  editEl.classList.remove("flex");
  editEl.hidden = true;
  editEl.innerHTML = "";
  listEl.classList.remove("hidden");
  renderList();
  contentEl.scrollTop = listScroll;
}

function readDraftFields() {
  const { draft } = currentEdit;
  let invalid = "";
  editEl.querySelectorAll("[data-draft-field]").forEach((input) => {
    let value = input.value.trim();
    if (input.dataset.stepSize) {
      const parsed = parseNumber(value);
      if (!Number.isFinite(parsed)) {
        invalid = t("restaurant_profile_invalid_value");
        return;
      }
      value = formatNumber(input, parsed);
    }
    draft[input.dataset.draftField] = value;
  });
  return invalid;
}

// Troca de senha do preview: só o hash fica no storage, nunca o texto.
async function hashPassword(text) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function saveEdit() {
  const screen = SCREENS[currentEdit.id];
  if (currentEdit.id === "senha") {
    const current = editEl.querySelector("#pwd-current");
    const next = editEl.querySelector("#pwd-new");
    const confirm = editEl.querySelector("#pwd-confirm");
    const feedback = editEl.querySelector("#password-feedback");
    const fail = (text) => {
      feedback.textContent = text;
      toast(text);
    };
    if (
      settings.passwordHash &&
      (await hashPassword(current?.value || "")) !== settings.passwordHash
    )
      return fail(t("restaurant_profile_current_password_wrong"));
    if (next.value.length < 4)
      return fail(t("restaurant_profile_new_password_too_short"));
    if (next.value !== confirm.value)
      return fail(t("restaurant_profile_password_mismatch"));
    settings.passwordHash = await hashPassword(next.value);
    persist(t("restaurant_profile_password_changed"));
    closeEdit();
    return;
  }
  const invalid = readDraftFields();
  if (invalid) return toast(invalid);
  const error = screen.validate?.(currentEdit.draft);
  if (error) return toast(error);
  if (currentEdit.id === "whatsapp") {
    const digits = currentEdit.draft.storeWhatsapp.replace(/\D/g, "");
    const local =
      digits.startsWith("55") && digits.length > 11 ? digits.slice(2) : digits;
    currentEdit.draft.storeWhatsapp = local
      ? `(${local.slice(0, 2)}) ${local.slice(2, -4)}-${local.slice(-4)}`
      : "";
  }
  Object.assign(settings, currentEdit.draft);
  persist();
  closeEdit();
}

// Tela de edição de uma sessão: nome, cor (roda de cor + hex), imagem,
// escurecimento (véu só na imagem, título acima) e ordem. Excluir só
// sem itens alocados: com itens, bloqueia e manda mover antes.
function openSectionEdit(id) {
  const sections = menuSections;
  const index = sections.findIndex((entry) => entry.id === id);
  const existing = index >= 0 ? sections[index] : null;
  const draft = existing
    ? { ...existing, aliases: [...existing.aliases] }
    : {
        id: "",
        title: "",
        labelKey: "",
        color: "#fca336",
        image: "",
        darkness: 26,
        aliases: [],
      };
  currentEdit = {
    id: "sessao",
    draft,
    sectionId: existing?.id || null,
    position: existing ? index : sections.length,
    total: existing ? sections.length : sections.length + 1,
  };
  listScroll = contentEl.scrollTop;
  const title = t(
    existing
      ? "restaurant_profile_menu_sections_edit_title"
      : "restaurant_profile_menu_sections_new_title",
  );
  editEl.innerHTML = `
    <div class="flex flex-col gap-5 motion-safe:animate-[rise_220ms_ease_both]">
      <div class="flex items-center gap-3">
        <button type="button" id="edit-back" aria-label="${t("restaurant_profile_back_label")}" class="flex h-10 w-10 flex-none cursor-pointer items-center justify-center rounded-lg border-2 border-solid border-gray-3 bg-transparent text-text-primary dark:border-black-5 dark:text-text-primary-dark">
          <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg>
        </button>
        <h1 class="m-0 font-josefin text-[24px] font-bold text-text-primary dark:text-text-primary-dark">${title}</h1>
      </div>
      <p class="${hintClass}">${t("restaurant_profile_menu_sections_hint")}</p>
      <div class="flex flex-col gap-5 rounded-xl border-2 border-solid border-gray-3 bg-background-secondary p-5 dark:border-black-5 dark:bg-background-secondary-dark">
        <div id="section-preview" class="relative flex h-20 items-center justify-center overflow-hidden rounded-xl bg-cover bg-center">
          <span id="section-preview-title" class="relative z-[1] px-3 text-center font-ultra text-[32px] leading-[41px] text-text-primary-dark"></span>
        </div>
        ${field(
          t("restaurant_profile_menu_sections_name_label"),
          `<input id="section-name" type="text" value="${esc(draft.title)}" placeholder="${t("restaurant_profile_menu_sections_name_placeholder")}" class="${inputClass}" />`,
        )}
        ${field(
          t("restaurant_profile_menu_sections_color_label"),
          `<div class="flex items-center gap-3">
            <input id="section-color" type="color" value="${esc(draft.color)}" aria-label="${t("restaurant_profile_menu_sections_color_label")}" class="h-11 w-16 flex-none cursor-pointer rounded-lg border-2 border-solid border-gray-3 bg-transparent p-1 dark:border-black-5" />
            <input id="section-color-hex" type="text" value="${esc(draft.color)}" spellcheck="false" class="${inputClass} uppercase" />
          </div>`,
        )}
        ${field(
          t("restaurant_profile_menu_sections_image_label"),
          `<div class="flex flex-wrap items-center gap-3">
            <button type="button" id="section-image-button" class="cursor-pointer rounded-lg border-2 border-solid border-gray-3 bg-transparent px-3 py-2 font-mulish font-bold text-text-primary dark:border-black-5 dark:text-text-primary-dark">${t("restaurant_profile_change_image_button")}</button>
            <button type="button" id="section-image-remove" class="cursor-pointer rounded-lg border-0 bg-transparent px-3 py-2 font-mulish font-bold text-danger" ${draft.image ? "" : "hidden"}>${t("restaurant_profile_menu_sections_image_remove")}</button>
            <input id="section-image-input" type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml,image/avif,.png,.jpg,.jpeg,.gif,.webp,.svg,.avif" hidden />
          </div>`,
          t("restaurant_profile_menu_sections_image_hint"),
        )}
        ${field(
          t("restaurant_profile_menu_sections_darkness_label"),
          `<div class="flex items-center gap-3">
            <input id="section-darkness" type="range" min="0" max="90" step="1" value="${draft.darkness}" class="min-w-0 flex-1" style="accent-color:var(--color-accent-soft)" />
            <span id="section-darkness-value" class="w-12 flex-none text-right font-mulish font-bold text-text-primary dark:text-text-primary-dark">${draft.darkness}%</span>
          </div>`,
          t("restaurant_profile_menu_sections_darkness_hint"),
        )}
        <div class="flex items-center justify-between gap-4">
          <span class="${labelClass}">${t("restaurant_profile_menu_sections_order_label")}</span>
          <span class="flex items-center gap-2">
            <button type="button" id="section-order-up" aria-label="${t("restaurant_profile_menu_sections_move_up", draft.title)}" class="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border-0 bg-gray-2 font-mulish font-bold text-text-primary disabled:cursor-not-allowed disabled:opacity-35 dark:bg-black-4 dark:text-text-primary-dark">↑</button>
            <span id="section-order-value" class="min-w-28 text-center font-mulish text-sm text-inactive dark:text-gray-4"></span>
            <button type="button" id="section-order-down" aria-label="${t("restaurant_profile_menu_sections_move_down", draft.title)}" class="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border-0 bg-gray-2 font-mulish font-bold text-text-primary disabled:cursor-not-allowed disabled:opacity-35 dark:bg-black-4 dark:text-text-primary-dark">↓</button>
          </span>
        </div>
        <p class="${hintClass}" id="section-feedback" aria-live="polite"></p>
        ${
          existing
            ? `<div class="flex flex-col gap-3">
                <button type="button" id="section-delete" class="cursor-pointer self-start rounded-lg border-0 bg-transparent px-3 py-2 font-mulish font-bold text-danger">${t("restaurant_profile_menu_sections_delete")}</button>
                <div id="section-delete-confirm" class="hidden flex-col gap-3 rounded-lg border-2 border-solid border-danger p-4">
                  <span class="${labelClass}">${t("restaurant_profile_menu_sections_delete_confirm")}</span>
                  <div class="flex gap-3">
                    <button type="button" id="section-delete-cancel" class="flex-1 cursor-pointer rounded-lg border-2 border-solid border-gray-3 bg-transparent px-4 py-2 font-mulish font-bold text-text-primary dark:border-black-5 dark:text-text-primary-dark">${t("common_cancel")}</button>
                    <button type="button" id="section-delete-yes" class="flex-1 cursor-pointer rounded-lg border-0 bg-danger px-4 py-2 font-mulish font-bold text-text-primary-dark">${t("restaurant_profile_menu_sections_delete_confirm_button")}</button>
                  </div>
                </div>
              </div>`
            : ""
        }
      </div>
      <div class="flex gap-3">
        <button type="button" id="edit-cancel" class="flex-1 cursor-pointer rounded-lg border-2 border-solid border-gray-3 bg-transparent px-4 py-2.5 font-mulish font-bold text-text-primary dark:border-black-5 dark:text-text-primary-dark">${t("common_cancel")}</button>
        <button type="button" id="edit-save" class="flex-1 cursor-pointer rounded-lg border-0 bg-accent-soft px-4 py-2.5 font-mulish font-bold text-text-primary-dark">${t("restaurant_save_button")}</button>
      </div>
    </div>`;
  listEl.classList.add("hidden");
  editEl.classList.remove("hidden");
  editEl.classList.add("flex");
  editEl.hidden = false;
  contentEl.scrollTop = 0;
  bindSectionEdit();
  paintSectionPreview();
  editEl.querySelector("#section-name")?.focus();
}

function paintSectionPreview() {
  const { draft, position, total } = currentEdit;
  const preview = editEl.querySelector("#section-preview");
  if (!preview) return;
  preview.setAttribute("style", window.restaurantSections.headerStyle(draft));
  editEl.querySelector("#section-preview-title").textContent =
    draft.title || t("restaurant_profile_menu_sections_name_placeholder");
  editEl.querySelector("#section-darkness-value").textContent =
    `${draft.darkness}%`;
  editEl.querySelector("#section-order-value").textContent = t(
    "restaurant_profile_menu_sections_order_value",
    position + 1,
    total,
  );
  editEl.querySelector("#section-order-up").disabled = position <= 0;
  editEl.querySelector("#section-order-down").disabled = position >= total - 1;
}

function bindSectionEdit() {
  const { draft } = currentEdit;
  const feedback = editEl.querySelector("#section-feedback");
  editEl.querySelector("#edit-back").addEventListener("click", closeEdit);
  editEl.querySelector("#edit-cancel").addEventListener("click", closeEdit);
  editEl.querySelector("#edit-save").addEventListener("click", saveSection);
  editEl.querySelector("#section-name").addEventListener("input", (event) => {
    draft.title = event.target.value;
    paintSectionPreview();
  });
  const colorInput = editEl.querySelector("#section-color");
  const hexInput = editEl.querySelector("#section-color-hex");
  colorInput.addEventListener("input", () => {
    draft.color = colorInput.value;
    hexInput.value = colorInput.value;
    feedback.textContent = "";
    paintSectionPreview();
  });
  hexInput.addEventListener("input", () => {
    const normalized = window.restaurantSections.normalizeColor(
      hexInput.value.startsWith("#") ? hexInput.value : `#${hexInput.value}`,
    );
    if (normalized) {
      draft.color = normalized;
      colorInput.value = normalized;
      feedback.textContent = "";
      paintSectionPreview();
    }
  });
  const imageInput = editEl.querySelector("#section-image-input");
  editEl
    .querySelector("#section-image-button")
    .addEventListener("click", () => imageInput.click());
  imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];
    const supported =
      file &&
      (/\.(png|jpe?g|gif|webp|svg|avif)$/i.test(file.name) ||
        file.type.startsWith("image/"));
    if (!supported) return;
    // Cabeçalho é faixa larga: redimensiona/comprime antes de guardar,
    // senão a foto crua estoura a quota do localStorage do preview.
    const store = (dataUrl) => {
      if (currentEdit?.draft !== draft) return;
      draft.image = dataUrl;
      const remove = editEl.querySelector("#section-image-remove");
      if (remove) remove.hidden = false;
      paintSectionPreview();
    };
    if (/svg|gif/i.test(file.type) || file.size < 300_000) {
      const reader = new FileReader();
      reader.onload = () => store(reader.result);
      reader.readAsDataURL(file);
    } else {
      createImageBitmap(file)
        .then((bitmap) => {
          const scale = Math.min(1, 1280 / bitmap.width);
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(bitmap.width * scale);
          canvas.height = Math.round(bitmap.height * scale);
          canvas
            .getContext("2d")
            .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
          store(canvas.toDataURL("image/jpeg", 0.82));
        })
        .catch(() => {
          const reader = new FileReader();
          reader.onload = () => store(reader.result);
          reader.readAsDataURL(file);
        });
    }
    imageInput.value = "";
  });
  editEl
    .querySelector("#section-image-remove")
    .addEventListener("click", (event) => {
      draft.image = "";
      event.currentTarget.hidden = true;
      paintSectionPreview();
    });
  editEl
    .querySelector("#section-darkness")
    .addEventListener("input", (event) => {
      draft.darkness = Number(event.target.value);
      paintSectionPreview();
    });
  editEl.querySelector("#section-order-up").addEventListener("click", () => {
    currentEdit.position = Math.max(0, currentEdit.position - 1);
    paintSectionPreview();
  });
  editEl.querySelector("#section-order-down").addEventListener("click", () => {
    currentEdit.position = Math.min(
      currentEdit.total - 1,
      currentEdit.position + 1,
    );
    paintSectionPreview();
  });
  const deleteButton = editEl.querySelector("#section-delete");
  if (deleteButton) {
    const confirmBox = editEl.querySelector("#section-delete-confirm");
    deleteButton.addEventListener("click", () => {
      const current = menuSections.find(
        (entry) => entry.id === currentEdit.sectionId,
      );
      const count = current ? sectionItemCount(current) : 0;
      if (count > 0) {
        feedback.textContent = t(
          "restaurant_profile_menu_sections_delete_blocked",
          count,
        );
        toast(feedback.textContent);
        return;
      }
      confirmBox.classList.remove("hidden");
      confirmBox.classList.add("flex");
    });
    editEl
      .querySelector("#section-delete-cancel")
      .addEventListener("click", () => {
        confirmBox.classList.add("hidden");
        confirmBox.classList.remove("flex");
      });
    editEl
      .querySelector("#section-delete-yes")
      .addEventListener("click", () => {
        menuSections = menuSections.filter(
          (entry) => entry.id !== currentEdit.sectionId,
        );
        window.restaurantSections.save(menuSections);
        toast(t("restaurant_profile_menu_sections_deleted"));
        closeEdit();
      });
  }
}

function saveSection() {
  const { draft, sectionId, position } = currentEdit;
  const feedback = editEl.querySelector("#section-feedback");
  const fail = (text) => {
    feedback.textContent = text;
    toast(text);
  };
  const title = draft.title.trim();
  if (!title) return fail(t("restaurant_profile_menu_sections_name_required"));
  const hex = editEl.querySelector("#section-color-hex").value.trim();
  const color = window.restaurantSections.normalizeColor(
    hex.startsWith("#") ? hex : `#${hex}`,
  );
  if (!color)
    return fail(t("restaurant_profile_menu_sections_color_hex_invalid"));
  const sections = [...menuSections];
  const taken = sections.some(
    (entry) =>
      entry.id !== sectionId &&
      entry.title.toLowerCase() === title.toLowerCase(),
  );
  if (taken) return fail(t("restaurant_profile_menu_sections_name_taken"));

  const index = sections.findIndex((entry) => entry.id === sectionId);
  let entry;
  if (index >= 0) {
    entry = { ...sections[index], ...draft, title, color };
    // Renomear não órfã item: nome antigo vira alias de casamento.
    if (sections[index].title !== title) {
      // Título novo é dado do restaurante: sai a tradução do padrão e
      // o título antigo vira alias pros itens já alocados.
      entry.labelKey = "";
      if (!entry.aliases.includes(sections[index].title))
        entry.aliases = [...entry.aliases, sections[index].title];
    }
    sections.splice(index, 1);
  } else {
    const slug =
      title
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "sessao";
    let id = slug;
    let suffix = 2;
    while (sections.some((item) => item.id === id)) {
      id = `${slug}-${suffix}`;
      suffix += 1;
    }
    entry = { ...draft, id, title, color };
  }
  sections.splice(Math.min(position, sections.length), 0, entry);
  try {
    window.restaurantSections.save(sections);
    menuSections = sections;
  } catch {
    return fail(t("common_save_failed"));
  }
  toast(t("restaurant_profile_menu_sections_saved"));
  closeEdit();
}

function bindEdit() {
  const { draft } = currentEdit;
  editEl.querySelector("#edit-back").addEventListener("click", closeEdit);
  editEl.querySelector("#edit-cancel").addEventListener("click", closeEdit);
  editEl.querySelector("#edit-save").addEventListener("click", saveEdit);
  editEl.querySelectorAll("[data-draft-chip]").forEach((button) =>
    button.addEventListener("click", () => {
      draft[button.dataset.draftChip] = button.dataset.value;
      paintEdit();
    }),
  );
  editEl.querySelectorAll("[data-draft-day]").forEach((button) =>
    button.addEventListener("click", () => {
      const day = button.dataset.draftDay;
      draft.openDays = draft.openDays.includes(day)
        ? draft.openDays.filter((entry) => entry !== day)
        : [...draft.openDays, day];
      paintEdit();
    }),
  );
  editEl.querySelectorAll("[data-toggle]").forEach((button) =>
    button.addEventListener("click", () => {
      draft[button.dataset.toggle] = !draft[button.dataset.toggle];
      if (
        button.dataset.toggle === "notifyNewOrder" &&
        draft.notifyNewOrder &&
        "Notification" in window &&
        Notification.permission === "default"
      )
        Notification.requestPermission();
      paintEdit();
    }),
  );
  editEl.querySelectorAll("[data-step]").forEach((button) => {
    let delay, repeat;
    const stop = () => {
      clearTimeout(delay);
      clearInterval(repeat);
    };
    const step = () => {
      const input = document.getElementById(button.dataset.target);
      const next =
        parseNumber(input.value || draft[input.dataset.draftField]) +
        Number(button.dataset.step) * Number(input.dataset.stepSize);
      input.value = formatNumber(input, next);
      paintEdit();
    };
    button.addEventListener("pointerdown", () => {
      step();
      delay = setTimeout(() => {
        repeat = setInterval(step, 80);
      }, 450);
    });
    button.addEventListener("pointerup", stop);
    button.addEventListener("pointerleave", stop);
    button.addEventListener("pointercancel", stop);
    button.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        step();
      }
    });
  });
  const iconInput = editEl.querySelector("#draft-icon-input");
  if (iconInput) {
    editEl
      .querySelector("#draft-icon-button")
      .addEventListener("click", () => iconInput.click());
    iconInput.addEventListener("change", () => {
      const file = iconInput.files[0];
      const supported =
        file &&
        (/\.(png|jpe?g|gif|webp|svg|avif)$/i.test(file.name) ||
          file.type.startsWith("image/"));
      if (!supported) return;
      const reader = new FileReader();
      reader.onload = () => {
        draft.storeIcon = reader.result;
        editEl.querySelector("#draft-icon-preview").src = reader.result;
      };
      reader.readAsDataURL(file);
      iconInput.value = "";
    });
  }
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && currentEdit) closeEdit();
});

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

function showCatalog(title, hint, body, bind, back = closeEdit) {
  currentEdit = { id: "catalog", draft: {} };
  listScroll = contentEl.scrollTop;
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
  contentEl.scrollTop = 0;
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

applyTheme();
addEventListener("restaurant-locale", () => {
  if (!currentEdit) renderList();
});
window.restaurantI18n.ready.then(renderList);
window.restaurantSections
  .loadMenu()
  .then(({ sections, items, optionGroups }) => {
    catalogGroups = optionGroups || [];
    menuSections = sections;
    allMenuItems = items.filter((item) => !item.deleted);
    const total = allMenuItems.length;
    const orders = JSON.parse(localStorage.getItem("orders") || "[]").filter(
      (order) => !order.cancelled,
    ).length;
    summaryCounts = { total, orders };
    if (!currentEdit) renderList();
  });

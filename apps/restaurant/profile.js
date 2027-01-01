// Perfil: configurações da loja, persistidas neste aparelho.
const defaults = {
  storeName: "brunosrz",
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

function applyTheme() {
  const dark =
    settings.themePref === "dark" ||
    (settings.themePref === "auto" &&
      matchMedia("(prefers-color-scheme: dark)").matches);
  document.body.classList.toggle("dark", dark);
  localStorage.setItem("theme", dark ? "dark" : "light");
  const toggle = document.querySelector(".theme-toggle");
  toggle?.querySelector("svg")?.remove();
  const icon = document.createElement("i");
  icon.dataset.lucide = dark ? "sun" : "moon";
  toggle?.append(icon);
  lucide.createIcons();
}

function paint() {
  document.querySelector("#store-name-label").textContent =
    settings.storeName || "brunosrz";
  const status = document.querySelector("#store-status");
  status.textContent = settings.storeOpen ? "Aberta" : "Pausada";
  status.className = `rounded-md px-2.5 py-1 font-mulish font-bold text-sm text-text-primary-dark ${settings.storeOpen ? "bg-success" : "bg-danger"}`;
  document
    .querySelectorAll("[data-toggle], [data-erp-toggle]")
    .forEach((button) => {
      const on = Boolean(
        settings[button.dataset.toggle || button.dataset.erpToggle],
      );
    button.setAttribute("aria-checked", String(on));
    button.classList.toggle("bg-accent-soft", on);
    button.classList.toggle("bg-gray-3", !on);
    button.classList.toggle("dark:bg-black-4", !on);
    button.firstElementChild.style.transform = on
      ? "translateX(20px)"
      : "translateX(0)";
  });
  document.querySelectorAll("[data-erp-value]").forEach((el) => {
    el.textContent = settings[el.dataset.erpValue] ?? "";
  });
  document
    .querySelectorAll("[data-erp-chip], [data-chip]")
    .forEach((button) => {
    const on =
      settings[button.dataset.chip || button.dataset.erpChip] ===
      button.dataset.value;
    button.classList.toggle("bg-accent-soft", on);
    button.classList.toggle("text-text-primary-dark", on);
    button.classList.toggle("bg-gray-2", !on);
    button.classList.toggle("dark:bg-black-4", !on);
    button.classList.toggle("dark:text-text-primary-dark", !on);
    button.setAttribute("aria-pressed", String(on));
  });
  document.querySelectorAll("[data-day]").forEach((button) => {
    const on = settings.openDays.includes(button.dataset.day);
    button.classList.toggle("bg-accent-soft", on);
    button.classList.toggle("text-text-primary-dark", on);
    button.classList.toggle("bg-gray-2", !on);
    button.classList.toggle("dark:bg-black-4", !on);
    button.classList.toggle("dark:text-text-primary-dark", !on);
    button.setAttribute("aria-pressed", String(on));
    button.textContent = button.dataset.day.replace(/\d/, "");
  });
  document.querySelectorAll("[data-field]").forEach((input) => {
    if (document.activeElement !== input)
      input.value = settings[input.dataset.field] ?? "";
  });
}

function save(message = "Configuração salva") {
  localStorage.setItem("restaurantSettings", JSON.stringify(settings));
  paint();
  toast(message);
}

document.querySelectorAll("[data-toggle]").forEach((button) =>
  button.addEventListener("click", () => {
    const key = button.dataset.toggle;
    settings[key] = !settings[key];
    save(
      key === "storeOpen"
        ? settings.storeOpen
          ? "Loja aberta para pedidos"
          : "Loja pausada"
        : undefined,
    );
  }),
);
document.querySelectorAll("[data-chip]").forEach((button) =>
  button.addEventListener("click", () => {
    settings[button.dataset.chip] = button.dataset.value;
    if (button.dataset.chip === "themePref") applyTheme();
    save();
  }),
);
document.querySelectorAll("[data-day]").forEach((button) =>
  button.addEventListener("click", () => {
    const day = button.dataset.day;
    settings.openDays = settings.openDays.includes(day)
      ? settings.openDays.filter((entry) => entry !== day)
      : [...settings.openDays, day];
    save();
  }),
);
document.querySelectorAll("[data-field]").forEach((input) =>
  input.addEventListener("change", () => {
    settings[input.dataset.field] = input.value.trim();
    save();
  }),
);
document
  .querySelector("#logout")
  .addEventListener("click", () =>
    toast("Protótipo sem sessão: nada para sair aqui"),
  );

applyTheme();
paint();
fetch("menu.json")
  .then((response) => response.json())
  .then((items) => {
    const created = JSON.parse(localStorage.getItem("menuNewItems") || "[]");
    const overrides = JSON.parse(localStorage.getItem("menuOverrides") || "{}");
    const total = [...items, ...created].filter(
      (item) => !overrides[item.id]?.deleted,
    ).length;
    const orders = JSON.parse(localStorage.getItem("orders") || "[]").filter(
      (order) => !order.cancelled,
    ).length;
    document.querySelector("#profile-summary").textContent =
      `${total} itens no cardápio · ${orders} pedidos registrados neste aparelho.`;
  });

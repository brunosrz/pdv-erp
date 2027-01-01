// Perfil: configurações da loja, persistidas neste aparelho.
const defaults = {
  storeName: "brunosrz",
  storeIcon: "",
  storeAddress: "",
  storeWhatsapp: "",
  storeEmail: "",
  username: "brunosrz",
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
}

function paint() {
  document.querySelector("#store-name-label").textContent =
    settings.storeName || "brunosrz";
  const icon = settings.storeIcon || "public/placeholder.png";
  document.querySelector("#store-icon-preview").src = icon;
  document.querySelector("#store-icon-thumb").src = icon;
  const status = document.querySelector("#store-status");
  status.textContent = settings.storeOpen ? "Aberta" : "Pausada";
  status.className = `rounded-md px-2.5 py-1 font-mulish font-bold text-sm text-text-primary-dark ${settings.storeOpen ? "bg-success" : "bg-danger"}`;
  document.querySelectorAll("[data-toggle]").forEach((button) => {
    const on = Boolean(settings[button.dataset.toggle]);
    button.setAttribute("aria-checked", String(on));
    button.classList.toggle("bg-accent-soft", on);
    button.classList.toggle("bg-gray-3", !on);
    button.classList.toggle("dark:bg-black-4", !on);
    button.firstElementChild.style.transform = on
      ? "translateX(20px)"
      : "translateX(0)";
  });
  document.querySelectorAll("[data-chip]").forEach((button) => {
    const on = settings[button.dataset.chip] === button.dataset.value;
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
  document.querySelectorAll("[data-step]").forEach((button) => {
    const input = document.getElementById(button.dataset.target);
    const value = parseNumber(input.value);
    button.disabled =
      Number(button.dataset.step) < 0
        ? value <= Number(input.dataset.min)
        : value >= Number(input.dataset.max);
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
  return clamped.toFixed(decimals).replace(".", ",");
}
function stepValue(button) {
  const input = document.getElementById(button.dataset.target);
  const next =
    parseNumber(input.value || settings[input.dataset.field]) +
    Number(button.dataset.step) * Number(input.dataset.stepSize);
  input.value = formatNumber(input, next);
  input.dispatchEvent(new Event("change", { bubbles: true }));
}
document.querySelectorAll("[data-step]").forEach((button) => {
  let delay, repeat;
  const stop = () => {
    clearTimeout(delay);
    clearInterval(repeat);
  };
  button.addEventListener("pointerdown", () => {
    stepValue(button);
    delay = setTimeout(() => {
      repeat = setInterval(() => stepValue(button), 80);
    }, 450);
  });
  button.addEventListener("pointerup", stop);
  button.addEventListener("pointerleave", stop);
  button.addEventListener("pointercancel", stop);
  button.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      stepValue(button);
    }
  });
});

document.querySelectorAll("[data-field]").forEach((input) =>
  input.addEventListener("change", () => {
    let value = input.value.trim();
    if (input.dataset.stepSize) {
      const parsed = parseNumber(value);
      if (!Number.isFinite(parsed)) {
        input.value = settings[input.dataset.field] ?? "";
        paint();
        toast("Valor inválido");
        return;
      }
      value = formatNumber(input, parsed);
      input.value = value;
    }
    if (
      input.dataset.field === "storeEmail" &&
      value &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    ) {
      paint();
      toast("E-mail inválido");
      return;
    }
    if (
      input.dataset.field === "storeWhatsapp" &&
      value &&
      value.replace(/\D/g, "").length < 10
    ) {
      paint();
      toast("WhatsApp incompleto");
      return;
    }
    settings[input.dataset.field] = value;
    save();
  }),
);

// Ícone da loja: upload com preview, guardado neste aparelho.
const iconInput = document.querySelector("#store-icon-input");
document
  .querySelector("#store-icon-button")
  .addEventListener("click", () => iconInput.click());
iconInput.addEventListener("change", () => {
  const file = iconInput.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    settings.storeIcon = reader.result;
    save("Ícone da loja salvo");
  };
  reader.readAsDataURL(file);
  iconInput.value = "";
});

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
document
  .querySelector("#change-password")
  .addEventListener("click", async () => {
    const current = document.querySelector("#pwd-current");
    const next = document.querySelector("#pwd-new");
    const confirm = document.querySelector("#pwd-confirm");
    const feedback = document.querySelector("#password-feedback");
    const fail = (text) => {
      feedback.textContent = text;
      toast(text);
    };
    if (
      settings.passwordHash &&
      (await hashPassword(current.value)) !== settings.passwordHash
    )
      return fail("Senha atual incorreta");
    if (next.value.length < 4)
      return fail("A nova senha precisa de pelo menos 4 caracteres");
    if (next.value !== confirm.value)
      return fail("A confirmação não bate com a nova senha");
    settings.passwordHash = await hashPassword(next.value);
    current.value = next.value = confirm.value = "";
    feedback.textContent = "Senha alterada neste aparelho.";
    save("Senha alterada");
  });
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

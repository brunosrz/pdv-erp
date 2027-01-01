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

const listEl = document.querySelector("#profile-list");
const editEl = document.querySelector("#profile-edit");
const contentEl = document.querySelector(".profile-content");
let summaryText = "Carregando resumo…";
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

function applyTheme() {
  const dark =
    settings.themePref === "dark" ||
    (settings.themePref === "auto" &&
      matchMedia("(prefers-color-scheme: dark)").matches);
  document.body.classList.toggle("dark", dark);
  localStorage.setItem("theme", dark ? "dark" : "light");
}

function persist(message = "Configuração salva") {
  localStorage.setItem("restaurantSettings", JSON.stringify(settings));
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

const FORMAT_LABEL = {
  delivery: "Delivery",
  fisico: "Físico",
  ambos: "Os dois",
};
const THEME_LABEL = { light: "Claro", dark: "Escuro", auto: "Sistema" };
const LOCALE_LABEL = { "pt-BR": "Português", en: "English" };
const DAY_NAMES = {
  D: "Domingo",
  S: "Segunda",
  T: "Terça",
  Q: "Quarta",
  Q2: "Quinta",
  S2: "Sexta",
  S3: "Sábado",
};

function daysSummary() {
  if (settings.openDays.length === 7) return "Todos os dias";
  if (!settings.openDays.length) return "Nenhum dia";
  return Object.keys(DAY_NAMES)
    .filter((day) => settings.openDays.includes(day))
    .map((day) => DAY_NAMES[day].slice(0, 3))
    .join(", ");
}

function paymentSummary() {
  const on = [
    settings.payPix && "Pix",
    settings.payCard && "Cartão",
    settings.payCash && "Dinheiro",
  ].filter(Boolean);
  return on.length ? on.join(", ") : "Nenhuma forma ativa";
}

function notifySummary() {
  const on = [
    settings.notifyNewOrder && "Novo pedido",
    settings.notifySound && "Som",
  ].filter(Boolean);
  return on.length ? on.join(" e ") : "Desligadas";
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

function renderList() {
  const icon = settings.storeIcon || "brand/favicon.svg";
  listEl.innerHTML = `
    <div class="flex items-center justify-between gap-4">
      <h1 class="m-0 font-josefin text-[28px] font-bold text-text-primary dark:text-text-primary-dark">Perfil</h1>
      <span class="rounded-md px-2.5 py-1 font-mulish text-sm font-bold text-text-primary-dark ${settings.storeOpen ? "bg-success" : "bg-danger"}">${settings.storeOpen ? "Aberta" : "Pausada"}</span>
    </div>
    <button type="button" data-open="loja" class="flex items-center gap-4 rounded-xl border-2 border-solid border-gray-3 bg-background-secondary p-5 text-left cursor-pointer dark:border-black-5 dark:bg-background-secondary-dark hover:bg-gray-2 dark:hover:bg-black-4 motion-safe:transition-colors motion-safe:duration-150">
      <img src="${esc(icon)}" alt="Ícone da loja" class="h-16 w-16 flex-none rounded-xl border-2 border-solid border-gray-3 object-cover dark:border-black-5" />
      <span class="flex min-w-0 flex-1 flex-col gap-1">
        <span class="truncate font-josefin text-xl font-bold text-accent">${esc(settings.storeName || "Sabores da Canastra")}</span>
        <span class="font-mulish text-sm text-inactive dark:text-gray-4">${esc(summaryText)}</span>
      </span>${chevron}
    </button>
    <div class="grid gap-5 @min-[820px]:grid-cols-12">
      ${section(
        "Loja",
        row(
          "loja",
          "Nome e ícone da loja",
          settings.storeName || "Não informado",
        ) +
          row(
            "endereco",
            "Endereço",
            settings.storeAddress || "Não informado",
          ) +
          row(
            "whatsapp",
            "WhatsApp",
            settings.storeWhatsapp || "Não informado",
          ) +
          row("email", "E-mail", settings.storeEmail || "Não informado") +
          row(
            "formato",
            "Formato da loja",
            FORMAT_LABEL[settings.storeFormat],
          ) +
          row(
            "horario",
            "Horário e dias",
            `${settings.openTime} às ${settings.closeTime} · ${daysSummary()}`,
          ) +
          `<div class="flex flex-1 items-center justify-between gap-4 px-5 py-4">
            <span class="flex flex-col gap-0.5">
              <span class="font-mulish font-semibold text-text-primary dark:text-text-primary-dark">Loja aberta</span>
              <span class="font-mulish text-sm text-inactive dark:text-gray-4">Pausar fecha a loja para novos pedidos.</span>
            </span>${toggleSwitch("storeOpen", "Loja aberta", settings.storeOpen)}
          </div>`,
        "@min-[820px]:col-span-6 @min-[820px]:row-span-3",
      )}
      ${section(
        "Delivery",
        row(
          "percentual",
          "Preço do delivery acima do presencial",
          `${settings.deliveryMarkup}%`,
        ) +
          row(
            "valores",
            "Taxa, pedido mínimo e preparo",
            `R$ ${settings.deliveryFee} · mín. R$ ${settings.minOrder} · ${settings.prepTime} min`,
          ),
        "@min-[820px]:col-span-6",
      )}
      ${section(
        "Formas de pagamento",
        row("pagamento", "Formas aceitas", paymentSummary()),
        "@min-[820px]:col-span-6",
      )}
      ${section(
        "Pedidos",
        row("notificacoes", "Notificações", notifySummary()),
        "@min-[820px]:col-span-6",
      )}
      ${section(
        "Preferências",
        row("tema", "Tema", THEME_LABEL[settings.themePref]) +
          row(
            "idioma",
            "Idioma",
            LOCALE_LABEL[settings.locale] || settings.locale,
          ),
        "@min-[820px]:col-span-6",
      )}
      ${section(
        "Conta",
        row("usuario", "Usuário", settings.username || "Não informado") +
          row("senha", "Senha", "••••••••") +
          `<button type="button" id="logout" class="w-full flex-1 bg-transparent px-5 py-4 text-left font-mulish font-bold text-danger cursor-pointer border-0 hover:bg-gray-2 dark:hover:bg-black-4 motion-safe:transition-colors motion-safe:duration-150">Sair</button>`,
        "@min-[820px]:col-span-6",
      )}
    </div>`;
  listEl
    .querySelectorAll("[data-open]")
    .forEach((button) =>
      button.addEventListener("click", () => openEdit(button.dataset.open)),
    );
  listEl.querySelectorAll("[data-toggle]").forEach((button) =>
    button.addEventListener("click", () => {
      settings.storeOpen = !settings.storeOpen;
      persist(settings.storeOpen ? "Loja aberta para pedidos" : "Loja pausada");
    }),
  );
  listEl
    .querySelector("#logout")
    .addEventListener("click", () =>
      toast("Protótipo sem sessão: nada para sair aqui"),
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
        `<button type="button" data-draft-chip="${key}" data-value="${value}" aria-pressed="${draft[key] === value}" class="flex-1 cursor-pointer rounded-lg border-0 px-3 py-2 font-mulish font-bold motion-safe:transition-colors motion-safe:duration-150 ${draft[key] === value ? "bg-accent-soft text-text-primary-dark" : "bg-gray-2 text-text-primary dark:bg-black-4 dark:text-text-primary-dark"}">${label}</button>`,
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
  return clamped.toFixed(decimals).replace(".", ",");
}
function stepper(key, label, unit, stepSize, min, max, decimals, draft) {
  const buttonClass =
    "flex w-8 flex-none items-center justify-center border-0 bg-gray-2 font-mulish text-lg leading-none font-bold text-text-primary select-none hover:bg-accent-soft hover:text-text-primary-dark active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-black-4 dark:text-text-primary-dark motion-safe:transition motion-safe:duration-150 cursor-pointer";
  return `<div class="flex items-center justify-between gap-4">
    <span class="${labelClass}">${label}</span>
    <span class="flex items-center gap-2">
      <span class="flex items-stretch overflow-hidden rounded-lg border-2 border-solid border-gray-3 dark:border-black-5">
        <button type="button" data-step="-1" data-target="cfg-${key}" aria-label="Diminuir ${label.toLowerCase()}" class="${buttonClass}">−</button>
        <input id="cfg-${key}" data-draft-field="${key}" data-step-size="${stepSize}" data-min="${min}" data-max="${max}" data-decimals="${decimals}" type="text" inputmode="${decimals ? "decimal" : "numeric"}" value="${esc(draft[key])}" class="w-14 border-0 bg-transparent px-1 py-2 text-center font-mulish font-semibold text-text-primary outline-none dark:text-text-primary-dark" />
        <button type="button" data-step="1" data-target="cfg-${key}" aria-label="Aumentar ${label.toLowerCase()}" class="${buttonClass}">+</button>
      </span>
      <span class="w-8 font-mulish text-sm text-inactive dark:text-gray-4">${unit}</span>
    </span>
  </div>`;
}

const SCREENS = {
  loja: {
    title: "Nome e ícone da loja",
    hint: "Como a loja aparece para o cliente no cardápio e nos pedidos.",
    keys: ["storeName", "storeIcon"],
    body: (draft) => `
      ${field(
        "Ícone da loja",
        `<div class="flex items-center gap-4">
          <img id="draft-icon-preview" src="${esc(draft.storeIcon || "brand/favicon.svg")}" alt="Ícone da loja" class="h-16 w-16 flex-none rounded-xl border-2 border-solid border-gray-3 object-cover dark:border-black-5" />
          <button type="button" id="draft-icon-button" class="cursor-pointer rounded-lg border-2 border-solid border-gray-3 bg-transparent px-3 py-2 font-mulish font-bold text-text-primary dark:border-black-5 dark:text-text-primary-dark">Trocar imagem</button>
          <input id="draft-icon-input" type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml,image/avif,.png,.jpg,.jpeg,.gif,.webp,.svg,.avif" hidden />
        </div>`,
        "Imagem quadrada exibida no perfil.",
      )}
      ${field("Nome da loja", textInput("storeName", draft, 'type="text" autocomplete="organization"'))}`,
    validate: (draft) =>
      draft.storeName.trim() ? "" : "Informe o nome da loja",
  },
  endereco: {
    title: "Endereço",
    hint: "Endereço da loja usado na retirada e na referência de entrega.",
    keys: ["storeAddress"],
    body: (draft) =>
      field(
        "Endereço",
        textInput(
          "storeAddress",
          draft,
          'type="text" autocomplete="street-address" placeholder="Rua, número, bairro, cidade"',
        ),
      ),
  },
  whatsapp: {
    title: "WhatsApp",
    hint: "Número que recebe o contato dos clientes.",
    keys: ["storeWhatsapp"],
    body: (draft) =>
      field(
        "WhatsApp",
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
        : "WhatsApp incompleto",
  },
  email: {
    title: "E-mail",
    hint: "E-mail de contato da loja.",
    keys: ["storeEmail"],
    body: (draft) =>
      field(
        "E-mail",
        textInput(
          "storeEmail",
          draft,
          'type="email" autocomplete="email" placeholder="loja@exemplo.com"',
        ),
      ),
    validate: (draft) =>
      !draft.storeEmail.trim() ||
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.storeEmail.trim())
        ? ""
        : "E-mail inválido",
  },
  formato: {
    title: "Formato da loja",
    hint: "Quais canais a loja atende.",
    keys: ["storeFormat"],
    body: (draft) =>
      chipGroup(
        "storeFormat",
        [
          ["delivery", "Delivery"],
          ["fisico", "Físico"],
          ["ambos", "Os dois"],
        ],
        draft,
      ),
  },
  horario: {
    title: "Horário e dias",
    hint: "Quando a loja aceita pedidos.",
    keys: ["openTime", "closeTime", "openDays"],
    body: (draft) => `
      <div class="flex items-center justify-between gap-4">
        <span class="${labelClass}">Abre às</span>
        <input data-draft-field="openTime" type="time" value="${esc(draft.openTime)}" class="w-32 rounded-lg border-2 border-solid border-gray-3 bg-transparent px-3 py-2 text-right font-mulish font-semibold text-text-primary dark:border-black-5 dark:text-text-primary-dark" />
      </div>
      <div class="flex items-center justify-between gap-4">
        <span class="${labelClass}">Fecha às</span>
        <input data-draft-field="closeTime" type="time" value="${esc(draft.closeTime)}" class="w-32 rounded-lg border-2 border-solid border-gray-3 bg-transparent px-3 py-2 text-right font-mulish font-semibold text-text-primary dark:border-black-5 dark:text-text-primary-dark" />
      </div>
      ${field(
        "Dias de funcionamento",
        `<div class="flex gap-1.5" role="group">${Object.entries(DAY_NAMES)
          .map(
            ([day, name]) =>
              `<button type="button" data-draft-day="${day}" aria-label="${name}" aria-pressed="${draft.openDays.includes(day)}" class="flex-1 cursor-pointer rounded-lg border-0 px-1 py-2 font-mulish text-sm font-bold motion-safe:transition-colors motion-safe:duration-150 ${draft.openDays.includes(day) ? "bg-accent-soft text-text-primary-dark" : "bg-gray-2 text-text-primary dark:bg-black-4 dark:text-text-primary-dark"}">${day.replace(/\d/, "")}</button>`,
          )
          .join("")}</div>`,
      )}`,
    validate: (draft) =>
      !draft.openTime || !draft.closeTime
        ? "Informe o horário de abertura e fechamento"
        : draft.openDays.length
          ? ""
          : "Escolha pelo menos um dia de funcionamento",
  },
  percentual: {
    title: "Preço do delivery",
    hint: "Percentual padrão acima do presencial, aplicado aos itens; cada item pode ter valor próprio.",
    keys: ["deliveryMarkup"],
    body: (draft) =>
      chipGroup(
        "deliveryMarkup",
        [
          ["10", "10%"],
          ["15", "15%"],
          ["20", "20%"],
        ],
        draft,
      ),
  },
  valores: {
    title: "Taxa, pedido mínimo e preparo",
    hint: "Valores cobrados e tempo estimado mostrados ao cliente.",
    keys: ["deliveryFee", "minOrder", "prepTime"],
    body: (draft) => `
      ${stepper("deliveryFee", "Taxa de entrega", "R$", 0.5, 0, 999, 2, draft)}
      ${stepper("minOrder", "Pedido mínimo", "R$", 1, 0, 9999, 2, draft)}
      ${stepper("prepTime", "Tempo de preparo", "min", 5, 1, 240, 0, draft)}`,
  },
  pagamento: {
    title: "Formas de pagamento",
    hint: "Formas que a loja aceita no fechamento do pedido.",
    keys: ["payPix", "payCard", "payCash"],
    body: (draft) => `
      ${toggleRow("payPix", "Pix", draft)}
      ${toggleRow("payCard", "Cartão", draft)}
      ${toggleRow("payCash", "Dinheiro", draft)}`,
  },
  notificacoes: {
    title: "Notificações",
    hint: "Aprovação de pedidos é regra do ecossistema: a venda só se confirma com a aprovação da loja; recusar devolve o pagamento do cliente.",
    keys: ["notifyNewOrder", "notifySound"],
    body: (draft) => `
      ${toggleRow("notifyNewOrder", "Notificar novo pedido", draft)}
      ${toggleRow("notifySound", "Som de notificação", draft)}`,
  },
  tema: {
    title: "Tema",
    hint: "Idioma e tema são compartilhados entre ERP e PDV neste navegador.",
    keys: ["themePref"],
    body: (draft) =>
      chipGroup(
        "themePref",
        [
          ["light", "Claro"],
          ["dark", "Escuro"],
          ["auto", "Sistema"],
        ],
        draft,
      ),
  },
  idioma: {
    title: "Idioma",
    hint: "Idioma e tema são compartilhados entre ERP e PDV neste navegador.",
    keys: ["locale"],
    body: (draft) =>
      field(
        "Idioma",
        `<select data-draft-field="locale" class="w-full rounded-lg border-2 border-solid border-gray-3 bg-transparent px-3 py-2 font-mulish font-semibold text-text-primary dark:border-black-5 dark:text-text-primary-dark dark:[&>option]:bg-black-3">
          <option value="pt-BR" ${draft.locale === "pt-BR" ? "selected" : ""}>Português</option>
          <option value="en" ${draft.locale === "en" ? "selected" : ""}>English</option>
        </select>`,
      ),
  },
  usuario: {
    title: "Usuário",
    hint: "Usuário de acesso ao painel da loja.",
    keys: ["username"],
    body: (draft) =>
      field(
        "Usuário",
        textInput("username", draft, 'type="text" autocomplete="username"'),
      ),
    validate: (draft) => (draft.username.trim() ? "" : "Informe o usuário"),
  },
  senha: {
    title: "Alterar senha",
    hint: "A senha atual confirma que é você quem está trocando.",
    keys: [],
    body: () => `
      ${field("Senha atual", `<input id="pwd-current" type="password" autocomplete="current-password" class="${inputClass}" />`)}
      ${field("Nova senha", `<input id="pwd-new" type="password" autocomplete="new-password" class="${inputClass}" />`, "Pelo menos 4 caracteres.")}
      ${field("Confirmar nova senha", `<input id="pwd-confirm" type="password" autocomplete="new-password" class="${inputClass}" />`)}
      <p class="${hintClass}" id="password-feedback" aria-live="polite"></p>`,
  },
};

function paintEdit() {
  const { draft } = currentEdit;
  editEl.querySelectorAll("[data-draft-chip]").forEach((button) => {
    const on = draft[button.dataset.draftChip] === button.dataset.value;
    button.className = `flex-1 cursor-pointer rounded-lg border-0 px-3 py-2 font-mulish font-bold motion-safe:transition-colors motion-safe:duration-150 ${on ? "bg-accent-soft text-text-primary-dark" : "bg-gray-2 text-text-primary dark:bg-black-4 dark:text-text-primary-dark"}`;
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
        <button type="button" id="edit-back" aria-label="Voltar ao perfil" class="flex h-10 w-10 flex-none cursor-pointer items-center justify-center rounded-lg border-2 border-solid border-gray-3 bg-transparent text-text-primary dark:border-black-5 dark:text-text-primary-dark">
          <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg>
        </button>
        <h1 class="m-0 font-josefin text-[24px] font-bold text-text-primary dark:text-text-primary-dark">${screen.title}</h1>
      </div>
      <p class="${hintClass}">${screen.hint}</p>
      <div class="flex flex-col gap-5 rounded-xl border-2 border-solid border-gray-3 bg-background-secondary p-5 dark:border-black-5 dark:bg-background-secondary-dark">
        ${screen.body(draft)}
      </div>
      <div class="flex gap-3">
        <button type="button" id="edit-cancel" class="flex-1 cursor-pointer rounded-lg border-2 border-solid border-gray-3 bg-transparent px-4 py-2.5 font-mulish font-bold text-text-primary dark:border-black-5 dark:text-text-primary-dark">Cancelar</button>
        <button type="button" id="edit-save" class="flex-1 cursor-pointer rounded-lg border-0 bg-accent-soft px-4 py-2.5 font-mulish font-bold text-text-primary-dark">Salvar</button>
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
        invalid = "Valor inválido";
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
      (await hashPassword(current.value)) !== settings.passwordHash
    )
      return fail("Senha atual incorreta");
    if (next.value.length < 4)
      return fail("A nova senha precisa de pelo menos 4 caracteres");
    if (next.value !== confirm.value)
      return fail("A confirmação não bate com a nova senha");
    settings.passwordHash = await hashPassword(next.value);
    persist("Senha alterada");
    closeEdit();
    return;
  }
  const invalid = readDraftFields();
  if (invalid) return toast(invalid);
  const error = screen.validate?.(currentEdit.draft);
  if (error) return toast(error);
  Object.assign(settings, currentEdit.draft);
  if (currentEdit.id === "tema") applyTheme();
  persist();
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

applyTheme();
renderList();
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
    summaryText = `${total} itens no cardápio · ${orders} pedidos registrados neste aparelho.`;
    if (!currentEdit) renderList();
  });

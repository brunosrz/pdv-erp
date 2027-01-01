// Identidade da loja (nome e logo do Perfil) aplicada no header e no SEO
// da página: title, description, Open Graph, Twitter, favicon e JSON-LD.
// A URL é fixa (https://restaurant.brunosrz.com): canonical, og:url e
// og:image absolutos do HTML estático não mudam com a troca de nome/logo.
// Sem troca, vale o padrão do restaurante fictício já presente no HTML
// estático (Sabores da Canastra + brand/favicon.svg). Reage na hora quando o Perfil salva,
// sem recarregar. Preview sem backend: crawler lê o HTML estático servido;
// no produto real o SEO vem do servidor/API com os dados da loja.
const STORE_BASE_URL = "https://restaurant.brunosrz.com";
const STORE_SOCIAL_IMAGE = `${STORE_BASE_URL}/social-card.png`;
const STORE_DEFAULT_LOGO = `${STORE_BASE_URL}/brand/favicon.svg`;
const STORE_PAGES = {
  "index.html": [
    "Pedidos",
    "pedidos recebidos, preparo, entrega e cardápio de delivery",
  ],
  "menu.html": ["Cardápio", "destaques, pizzas, lanches e porções para pedir"],
  "profile.html": [
    "Perfil",
    "configurações da loja, funcionamento, delivery e conta",
  ],
  "editor.html": ["Editor", "edição de item do cardápio"],
  "new-item.html": ["Novo item", "cadastro de novo item do cardápio"],
};
const defaultIcons = [
  ...document.querySelectorAll(
    'link[rel="icon"], link[rel="apple-touch-icon"]',
  ),
].map((link) => ({
  link,
  href: link.getAttribute("href"),
  type: link.getAttribute("type"),
  sizes: link.getAttribute("sizes"),
}));

function setMeta(selector, attr, value) {
  let meta = document.head.querySelector(selector);
  if (!meta) {
    meta = document.createElement("meta");
    const [, name] = selector.match(/\[(?:name|property)="([^"]+)"\]/);
    meta.setAttribute(
      selector.includes("property=") ? "property" : "name",
      name,
    );
    document.head.append(meta);
  }
  meta.setAttribute(attr, value);
}

function syncStoreIdentity() {
  let storeSettings = {};
  try {
    storeSettings = JSON.parse(
      localStorage.getItem("restaurantSettings") || "{}",
    );
  } catch {
    // Storage indisponível: fica o padrão do HTML estático.
  }
  const name = (storeSettings.storeName || "").trim() || "Sabores da Canastra";
  const logo = storeSettings.storeIcon || "brand/favicon.svg";
  const page = location.pathname.split("/").pop() || "index.html";
  const [label, about] = STORE_PAGES[page] || [
    "Restaurante",
    "cardápio e pedidos de delivery",
  ];
  const title = `${name} — ${label}`;
  const description = `${title}: ${about}.`;

  const storeLogo = document.querySelector(".store-logo");
  if (storeLogo) {
    storeLogo.src = logo;
    storeLogo.alt = name;
  }
  const storeName = document.querySelector(".store-name");
  if (storeName) storeName.textContent = name;

  document.title = title;
  setMeta('meta[name="description"]', "content", description);
  setMeta('meta[property="og:site_name"]', "content", name);
  setMeta('meta[property="og:title"]', "content", title);
  setMeta('meta[property="og:description"]', "content", description);
  // og:image/twitter:image ficam no social-card absoluto do domínio fixo:
  // logo trocada no preview é data URL, que crawler não lê como imagem.
  setMeta('meta[property="og:image"]', "content", STORE_SOCIAL_IMAGE);
  setMeta('meta[property="og:image:alt"]', "content", name);
  setMeta('meta[name="twitter:title"]', "content", title);
  setMeta('meta[name="twitter:description"]', "content", description);
  setMeta('meta[name="twitter:image"]', "content", STORE_SOCIAL_IMAGE);
  setMeta('meta[name="twitter:image:alt"]', "content", name);

  for (const { link, href, type, sizes } of defaultIcons) {
    if (storeSettings.storeIcon) {
      link.href = logo;
      link.removeAttribute("type");
      link.removeAttribute("sizes");
    } else {
      link.setAttribute("href", href);
      if (type) link.setAttribute("type", type);
      if (sizes) link.setAttribute("sizes", sizes);
    }
  }

  let jsonld = document.querySelector("#store-jsonld");
  if (!jsonld) {
    jsonld = document.createElement("script");
    jsonld.type = "application/ld+json";
    jsonld.id = "store-jsonld";
    document.head.append(jsonld);
  }
  const data = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": `${STORE_BASE_URL}/#restaurant`,
    url: `${STORE_BASE_URL}/`,
    name,
    slogan: "Sabor caseiro, feito em família!",
    description: `${name}: pedidos recebidos, preparo, entrega e cardápio de delivery.`,
    inLanguage: "pt-BR",
    logo: storeSettings.storeIcon || STORE_DEFAULT_LOGO,
    image: STORE_SOCIAL_IMAGE,
    hasMenu: `${STORE_BASE_URL}/menu.html`,
  };
  if (storeSettings.storeAddress) data.address = storeSettings.storeAddress;
  if (storeSettings.storeEmail) data.email = storeSettings.storeEmail;
  if (storeSettings.storeWhatsapp) data.telephone = storeSettings.storeWhatsapp;
  jsonld.textContent = JSON.stringify(data);
}
syncStoreIdentity();
addEventListener("restaurant-settings", syncStoreIdentity);

const devices = {
  none: null,
  iphone: { name: "iPhone", width: 390, height: 844, radius: 48 },
  pixel: { name: "Pixel", width: 412, height: 915, radius: 36 },
  galaxy: { name: "Galaxy S21 FE", width: 360, height: 800, radius: 32 },
  ipad: { name: "iPad", width: 768, height: 1024, radius: 24 },
  galaxyTab: { name: "Galaxy Tab", width: 800, height: 1280, radius: 24 },
  laptop: { name: "Laptop", width: 1280, height: 800, radius: 16 },
  desktop: { name: "Desktop 1440", width: 1440, height: 900, radius: 12 },
};

function applyDevice(key) {
  const device = devices[key];
  document.body.classList.toggle("device-frame", Boolean(device));
  if (device) {
    document.body.style.setProperty("--device-width", `${device.width}px`);
    document.body.style.setProperty("--device-height", `${device.height}px`);
    document.body.style.setProperty("--device-radius", `${device.radius}px`);
  }
  localStorage.setItem("device", key);
}

if (matchMedia("(min-width: 768px)").matches) {
  const select = document.createElement("div");
  select.className =
    "device-select group fixed bottom-[76px] left-4 z-[80] flex flex-col motion-safe:transition-[width] motion-safe:duration-[280ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]";
  const button = document.createElement("button");
  button.type = "button";
  button.className =
    "flex items-center justify-between gap-3 w-full whitespace-nowrap h-9 px-3 border-0 rounded-md bg-black-1 text-paper font-josefin text-base font-medium cursor-pointer dark:bg-paper dark:text-black-1";
  const menu = document.createElement("div");
  menu.className =
    "device-menu flex flex-col -order-1 w-full mb-1 overflow-hidden rounded-md bg-paper text-black-1 opacity-0 translate-y-1 pointer-events-none max-h-0 group-[.open]:max-h-[320px] motion-safe:transition-[opacity,transform,max-height] motion-safe:duration-[220ms] motion-safe:ease-out group-[.open]:opacity-100 group-[.open]:translate-y-0 group-[.open]:pointer-events-auto [&_button]:py-2 [&_button]:px-3 [&_button]:border-0 [&_button]:bg-transparent [&_button]:text-text-primary dark:text-text-primary-dark [&_button]:font-josefin [&_button]:text-base [&_button]:text-left [&_button]:cursor-pointer [&_button:hover]:bg-accent-soft [&_button:hover]:text-text-primary-dark";
  let current = localStorage.getItem("device") || "galaxy";
  const label = () => devices[current]?.name || "Desktop";
  button.innerHTML = `<span>${label()}</span><span aria-hidden="true">▾</span>`;
  for (const [key, device] of Object.entries(devices)) {
    if (device && device.width >= innerWidth) continue;
    const option = document.createElement("button");
    option.type = "button";
    option.textContent = device ? device.name : "Desktop";
    option.addEventListener("click", () => {
      current = key;
      button.innerHTML = `<span>${label()}</span><span aria-hidden="true">▾</span>`;
      select.classList.remove("open");
      syncWidth();
      applyDevice(key);
    });
    menu.append(option);
  }
  const syncWidth = () => {
    if (select.classList.contains("open")) {
      select.style.width = "180px";
      return;
    }
    select.style.width = "auto";
    select.style.width = `${button.offsetWidth}px`;
  };
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    select.classList.toggle("open");
    syncWidth();
  });
  document.addEventListener("click", (event) => {
    if (!select.contains(event.target)) {
      select.classList.remove("open");
      syncWidth();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      select.classList.remove("open");
      syncWidth();
    }
  });
  select.append(menu, button);
  document.body.append(select);
  if (devices[current] && devices[current].width >= innerWidth)
    current = "none";
  button.innerHTML = `<span>${label()}</span><span aria-hidden="true">▾</span>`;
  applyDevice(current);
  syncWidth();
}

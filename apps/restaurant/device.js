// Logo e nome da loja no header: ícone trocado no Perfil vence; sem troca, o favicon.
// Reage na hora quando o Perfil salva, sem precisar recarregar a página.
function syncStoreHeader() {
  try {
    const storeSettings = JSON.parse(
      localStorage.getItem("restaurantSettings") || "{}",
    );
    const storeLogo = document.querySelector(".store-logo");
    if (storeLogo) storeLogo.src = storeSettings.storeIcon || "favicon.svg";
    const storeName = document.querySelector(".store-name");
    if (storeName && storeSettings.storeName)
      storeName.textContent = storeSettings.storeName;
  } catch {
    // Storage indisponível: header fica com favicon e nome padrão.
  }
}
syncStoreHeader();
addEventListener("restaurant-settings", syncStoreHeader);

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

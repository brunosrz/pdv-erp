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
  select.className = "device-select";
  const button = document.createElement("button");
  button.type = "button";
  const menu = document.createElement("div");
  menu.className = "device-menu";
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
      applyDevice(key);
    });
    menu.append(option);
  }
  button.addEventListener("click", () => select.classList.toggle("open"));
  select.append(menu, button);
  document.body.append(select);
  if (devices[current] && devices[current].width >= innerWidth)
    current = "none";
  button.innerHTML = `<span>${label()}</span><span aria-hidden="true">▾</span>`;
  applyDevice(current);
}

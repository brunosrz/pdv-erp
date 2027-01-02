// Roda de cores própria (sem depender do picker do sistema): disco
// matiz/saturação em gradientes CSS + slider de brilho, ponteiro com
// captura pra arrastar no mouse e no toque. Entrega e recebe hex, que
// é o formato guardado no modelo da sessão.
(() => {
  function hexToHsv(hex) {
    const value = parseInt(hex.slice(1), 16);
    const r = ((value >> 16) & 255) / 255;
    const g = ((value >> 8) & 255) / 255;
    const b = (value & 255) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;
    let h = 0;
    if (delta) {
      if (max === r) h = ((g - b) / delta) % 6;
      else if (max === g) h = (b - r) / delta + 2;
      else h = (r - g) / delta + 4;
      h *= 60;
      if (h < 0) h += 360;
    }
    return { h, s: max ? delta / max : 0, v: max };
  }

  function hsvToHex({ h, s, v }) {
    const c = v * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c;
    const [r, g, b] =
      h < 60
        ? [c, x, 0]
        : h < 120
          ? [x, c, 0]
          : h < 180
            ? [0, c, x]
            : h < 240
              ? [0, x, c]
              : h < 300
                ? [x, 0, c]
                : [c, 0, x];
    const channel = (part) =>
      Math.round((part + m) * 255)
        .toString(16)
        .padStart(2, "0");
    return `#${channel(r)}${channel(g)}${channel(b)}`;
  }

  function createColorWheel(
    root,
    { color, onChange, wheelLabel, brightnessLabel },
  ) {
    let hsv = hexToHsv(color);
    root.innerHTML = `
      <div class="flex flex-wrap items-center gap-4">
        <div data-wheel role="slider" tabindex="0" aria-label="${wheelLabel}"
          class="relative h-44 w-44 flex-none cursor-crosshair touch-none rounded-full border-2 border-solid border-gray-3 outline-none focus-visible:ring-2 focus-visible:ring-accent-soft dark:border-black-5"
          style="background:radial-gradient(circle closest-side,#fff,transparent),conic-gradient(#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)">
          <div data-wheel-shade class="pointer-events-none absolute inset-0 rounded-full bg-black"></div>
          <div data-wheel-marker class="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-solid border-paper shadow-[0_0_0_1px_rgba(0,0,0,0.45)]"></div>
        </div>
        <div class="flex min-w-40 flex-1 flex-col gap-2">
          <span class="font-mulish text-sm font-semibold text-text-primary dark:text-text-primary-dark">${brightnessLabel}</span>
          <input data-brightness type="range" min="0" max="100" step="1"
            aria-label="${brightnessLabel}" class="w-full" />
          <span data-brightness-value class="font-mulish text-sm text-inactive dark:text-gray-4"></span>
        </div>
      </div>`;
    const wheel = root.querySelector("[data-wheel]");
    const shade = root.querySelector("[data-wheel-shade]");
    const marker = root.querySelector("[data-wheel-marker]");
    const slider = root.querySelector("[data-brightness]");
    const sliderValue = root.querySelector("[data-brightness-value]");

    function paint() {
      const angle = ((hsv.h - 90) * Math.PI) / 180;
      const radius = hsv.s * 50;
      marker.style.left = `${50 + radius * Math.cos(angle)}%`;
      marker.style.top = `${50 + radius * Math.sin(angle)}%`;
      marker.style.backgroundColor = hsvToHex(hsv);
      shade.style.opacity = String(1 - hsv.v);
      slider.value = String(Math.round(hsv.v * 100));
      slider.style.accentColor = hsvToHex({ ...hsv, v: 1 });
      sliderValue.textContent = `${Math.round(hsv.v * 100)}%`;
      wheel.setAttribute("aria-valuetext", hsvToHex(hsv));
    }

    function emit() {
      paint();
      onChange(hsvToHex(hsv));
    }

    function pick(event) {
      const rect = wheel.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const distance = Math.hypot(dx, dy);
      hsv = {
        ...hsv,
        h: (Math.atan2(dy, dx) * 180) / Math.PI + 90,
        s: Math.min(1, distance / (rect.width / 2)),
      };
      if (hsv.h < 0) hsv.h += 360;
      emit();
    }

    let dragging = false;
    wheel.addEventListener("pointerdown", (event) => {
      dragging = true;
      wheel.setPointerCapture(event.pointerId);
      pick(event);
    });
    wheel.addEventListener("pointermove", (event) => {
      if (dragging) pick(event);
    });
    wheel.addEventListener("pointerup", () => {
      dragging = false;
    });
    wheel.addEventListener("pointercancel", () => {
      dragging = false;
    });
    wheel.addEventListener("keydown", (event) => {
      const step = event.shiftKey ? 10 : 2;
      if (event.key === "ArrowLeft") hsv.h = (hsv.h - step + 360) % 360;
      else if (event.key === "ArrowRight") hsv.h = (hsv.h + step) % 360;
      else if (event.key === "ArrowUp") hsv.s = Math.min(1, hsv.s + 0.02);
      else if (event.key === "ArrowDown") hsv.s = Math.max(0, hsv.s - 0.02);
      else return;
      event.preventDefault();
      emit();
    });
    slider.addEventListener("input", () => {
      hsv = { ...hsv, v: Number(slider.value) / 100 };
      emit();
    });

    paint();
    return {
      setColor(hex) {
        hsv = hexToHsv(hex);
        paint();
      },
    };
  }

  window.restaurantColorWheel = { createColorWheel, hexToHsv, hsvToHex };
})();

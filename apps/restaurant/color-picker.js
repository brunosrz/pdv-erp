// Picker de cor nível Godot: roda do iro.js (biblioteca pronta,
// modular, sem CSS) + sliders de canal RGBA e HSV com gradiente de
// preview no próprio slider e campo numérico ao lado, amostra da cor
// atual sobre xadrez (alpha visível). Entrega hex (#rrggbb, ou
// #rrggbbaa com alpha) pro modelo da sessão.
(() => {
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function createColorPicker(root, { color, onChange, labels }) {
    root.innerHTML = `
      <div class="flex flex-wrap items-start gap-5">
        <div class="flex flex-col items-center gap-3">
          <div data-iro-wheel></div>
          <div class="flex items-center gap-3">
            <span data-swatch class="h-10 w-16 flex-none overflow-hidden rounded-lg border-2 border-solid border-gray-3 dark:border-black-5" style="background:repeating-conic-gradient(var(--color-gray-3) 0% 25%,var(--color-paper) 0% 50%) 0 0/12px 12px"><span data-swatch-color class="block h-full w-full"></span></span>
            <span data-swatch-hex class="font-mulish font-bold uppercase text-text-primary dark:text-text-primary-dark"></span>
          </div>
        </div>
        <div data-channels class="flex min-w-64 flex-1 flex-col gap-2"></div>
      </div>`;
    const channelsEl = root.querySelector("[data-channels]");
    const swatchColor = root.querySelector("[data-swatch-color]");
    const swatchHex = root.querySelector("[data-swatch-hex]");

    const picker = new window.iro.ColorPicker(
      root.querySelector("[data-iro-wheel]"),
      {
        width: 200,
        color,
        borderWidth: 2,
        borderColor: "rgba(128,128,128,0.45)",
        handleRadius: 9,
        layout: [{ component: window.iro.ui.Wheel }],
      },
    );

    // Canais: letra, máximo, leitura e escrita no objeto de cor do iro.
    const channels = [
      [
        "R",
        labels.red,
        255,
        () => picker.color.red,
        (v) => (picker.color.red = v),
      ],
      [
        "G",
        labels.green,
        255,
        () => picker.color.green,
        (v) => (picker.color.green = v),
      ],
      [
        "B",
        labels.blue,
        255,
        () => picker.color.blue,
        (v) => (picker.color.blue = v),
      ],
      [
        "A",
        labels.alpha,
        100,
        () => Math.round(picker.color.alpha * 100),
        (v) => (picker.color.alpha = v / 100),
      ],
      [
        "H",
        labels.hue,
        360,
        () => Math.round(picker.color.hsv.h),
        (v) => (picker.color.hsv = { ...picker.color.hsv, h: v }),
      ],
      [
        "S",
        labels.saturation,
        100,
        () => Math.round(picker.color.hsv.s),
        (v) => (picker.color.hsv = { ...picker.color.hsv, s: v }),
      ],
      [
        "V",
        labels.value,
        100,
        () => Math.round(picker.color.hsv.v),
        (v) => (picker.color.hsv = { ...picker.color.hsv, v: v }),
      ],
    ];
    const rows = channels.map(([letter, label, max, read, write]) => {
      const row = document.createElement("div");
      row.className = "flex items-center gap-2";
      row.innerHTML = `
        <span class="w-4 flex-none text-center font-mulish text-sm font-bold text-text-primary dark:text-text-primary-dark" title="${label}">${letter}</span>
        <input type="range" min="0" max="${max}" step="1" aria-label="${label}" class="channel-slider min-w-0 flex-1" />
        <input type="number" min="0" max="${max}" step="1" aria-label="${label}" class="w-16 flex-none rounded-lg border-2 border-solid border-gray-3 bg-transparent px-2 py-1 text-right font-mulish font-semibold text-text-primary dark:border-black-5 dark:text-text-primary-dark" />`;
      const [slider, number] = row.querySelectorAll("input");
      slider.addEventListener("input", () => write(Number(slider.value)));
      number.addEventListener("change", () =>
        write(clamp(Number(number.value) || 0, 0, max)),
      );
      channelsEl.append(row);
      return { letter, slider, number, read };
    });

    // Gradiente de preview de cada slider: o que a posição faz na cor.
    function paintGradients() {
      const { r, g, b } = picker.color.rgb;
      const { h, s, v } = picker.color.hsv;
      const hex = picker.color.hexString;
      const gradients = {
        R: `linear-gradient(to right,rgb(0,${g},${b}),rgb(255,${g},${b}))`,
        G: `linear-gradient(to right,rgb(${r},0,${b}),rgb(${r},255,${b}))`,
        B: `linear-gradient(to right,rgb(${r},${g},0),rgb(${r},${g},255))`,
        A: `linear-gradient(to right,transparent,${hex}),repeating-conic-gradient(var(--color-gray-3) 0% 25%,var(--color-paper) 0% 50%) 0 0/10px 10px`,
        H: "linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)",
        S: `linear-gradient(to right,${new window.iro.Color({ h, s: 0, v }).hexString},${new window.iro.Color({ h, s: 100, v }).hexString})`,
        V: `linear-gradient(to right,#000,${new window.iro.Color({ h, s, v: 100 }).hexString})`,
      };
      for (const row of rows) {
        row.slider.style.background = gradients[row.letter];
        if (document.activeElement !== row.slider)
          row.slider.value = String(row.read());
        if (document.activeElement !== row.number)
          row.number.value = String(row.read());
      }
      const out =
        picker.color.alpha < 1
          ? picker.color.hex8String
          : picker.color.hexString;
      swatchColor.style.backgroundColor = picker.color.rgbaString;
      swatchHex.textContent = out;
      return out;
    }

    let syncing = false;
    picker.on("color:change", () => {
      const out = paintGradients();
      if (!syncing) onChange(out);
    });
    paintGradients();

    return {
      setColor(hex) {
        syncing = true;
        picker.color.set(hex);
        syncing = false;
        paintGradients();
      },
    };
  }

  window.restaurantColorPicker = { createColorPicker };
})();

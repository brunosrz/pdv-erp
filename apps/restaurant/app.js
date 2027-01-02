// Sensação de app: busca global (Ctrl+K), atalhos, badge de pedidos
// novos e notificação/som de pedido novo. Índice remonta a cada
// abertura da paleta a partir dos resolvedores, sem cache próprio.
(() => {
  const { t } = window.restaurantI18n;
  const esc = (value) =>
    String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  const normalize = (text) =>
    String(text)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const settings = () => {
    try {
      return JSON.parse(localStorage.getItem("restaurantSettings") || "{}");
    } catch {
      return {};
    }
  };

  // Badge: pedidos em Iniciar ainda não vistos; abrir a home zera.
  function unseenCount() {
    try {
      const orders = JSON.parse(localStorage.getItem("orders") || "[]");
      const seen = new Set(
        JSON.parse(localStorage.getItem("seenOrderIds") || "[]"),
      );
      return orders.filter(
        (order) =>
          !order.cancelled && order.status === "Iniciar" && !seen.has(order.id),
      ).length;
    } catch {
      return 0;
    }
  }
  function paintBadge() {
    if (/(^|\/)(index(\.html)?)?$/.test(location.pathname)) {
      try {
        const orders = JSON.parse(localStorage.getItem("orders") || "[]");
        localStorage.setItem(
          "seenOrderIds",
          JSON.stringify(orders.map((order) => order.id)),
        );
      } catch {}
    }
    const count = unseenCount();
    document.querySelectorAll(".app-bar a").forEach((link, index) => {
      if (index !== 0) return;
      link.querySelector(".new-orders-badge")?.remove();
      if (!count) return;
      const badge = document.createElement("span");
      badge.className =
        "new-orders-badge absolute -top-1 right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 font-mulish text-[11px] font-bold text-text-primary-dark";
      badge.textContent = count;
      badge.setAttribute("aria-label", t("restaurant_badge_new_orders", count));
      link.classList.add("relative");
      link.append(badge);
    });
    document.title = document.title.replace(/^\(\d+\) /, "");
    if (count) document.title = `(${count}) ${document.title}`;
  }
  if (/(^|\/)(index(\.html)?)?$/.test(location.pathname)) {
    try {
      const orders = JSON.parse(localStorage.getItem("orders") || "[]");
      localStorage.setItem(
        "seenOrderIds",
        JSON.stringify(orders.map((order) => order.id)),
      );
    } catch {}
  }

  function beep() {
    try {
      const context = new (window.AudioContext || window.webkitAudioContext)();
      context.resume?.();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.frequency.value = 880;
      gain.gain.setValueAtTime(0.12, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.35);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.36);
    } catch {}
  }
  window.restaurantNotifyNewOrder = (order) => {
    const current = settings();
    if (current.storeOpen === false) return;
    if (current.notifySound !== false) beep();
    if (
      current.notifyNewOrder !== false &&
      "Notification" in window &&
      Notification.permission === "granted"
    )
      new Notification(
        t("restaurant_new_order_notification", order.code, order.name),
      );
    paintBadge();
  };

  // Paleta de busca global.
  let palette = null;
  let results = [];
  let selected = 0;
  function closePalette() {
    palette?.remove();
    palette = null;
  }
  function highlight(text, term) {
    const index = normalize(text).indexOf(term);
    if (!term || index < 0) return esc(text);
    return `${esc(text.slice(0, index))}<mark class="bg-accent-soft text-text-primary-dark">${esc(text.slice(index, index + term.length))}</mark>${esc(text.slice(index + term.length))}`;
  }
  async function openPalette() {
    closePalette();
    const [catalog] = await Promise.all([
      window.restaurantMenu?.load().catch(() => ({ items: [], sections: [] })),
      window.restaurantI18n.ready,
    ]);
    const orders = window.restaurantOrders?.loadOrders() || [];
    const index = [
      ...orders.map((order) => ({
        group: t("restaurant_search_group_orders"),
        title: `${order.name} ${order.code}`,
        subtitle: order.item.title,
        href: `order.html?id=${encodeURIComponent(order.id)}`,
      })),
      ...(catalog.items || [])
        .filter((item) => item.kind !== "combo" && !item.deleted)
        .map((item) => ({
          group: t("restaurant_search_group_items"),
          title: item.title,
          subtitle: item.description || "",
          href: `editor.html?id=${item.id}`,
        })),
      ...(catalog.items || [])
        .filter((item) => item.kind === "combo" && !item.deleted)
        .map((item) => ({
          group: t("restaurant_search_group_combos"),
          title: item.title,
          subtitle: item.description || "",
          href: `editor.html?id=${item.id}`,
        })),
      ...(catalog.sections || []).map((section) => ({
        group: t("restaurant_search_group_sections"),
        title: section.labelKey ? t(section.labelKey) : section.title,
        subtitle: section.title,
        href: `menu.html?section=${encodeURIComponent(section.id)}`,
      })),
    ];
    palette = document.createElement("div");
    palette.className =
      "fixed inset-0 z-[90] flex items-start justify-center bg-text-primary/70 px-4 pt-[10vh]";
    palette.innerHTML = `<div class="w-full max-w-[560px] overflow-hidden rounded-xl bg-background-secondary shadow-xl dark:bg-background-secondary-dark" role="dialog" aria-modal="true">
      <input id="global-search" type="search" placeholder="${esc(t("restaurant_search_global_placeholder"))}" class="w-full box-border border-0 bg-transparent px-5 py-4 font-mulish text-lg font-semibold text-text-primary outline-none dark:text-text-primary-dark" />
      <div id="global-results" class="max-h-[55vh] overflow-y-auto px-2 pb-2"></div>
    </div>`;
    document.body.append(palette);
    const input = palette.querySelector("#global-search");
    const box = palette.querySelector("#global-results");
    const render = () => {
      const term = normalize(input.value.trim());
      const groupOrder = [
        t("restaurant_search_group_orders"),
        t("restaurant_search_group_items"),
        t("restaurant_search_group_combos"),
        t("restaurant_search_group_sections"),
      ];
      const score = (entry) =>
        normalize(entry.title) === term
          ? 0
          : normalize(entry.title).includes(term)
            ? 1
            : 2;
      results = index
        .filter(
          (entry) =>
            !term ||
            normalize(`${entry.title} ${entry.subtitle}`).includes(term),
        )
        .sort(
          (a, b) =>
            groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group) ||
            score(a) - score(b),
        )
        .slice(0, 30);
      selected = Math.min(selected, Math.max(0, results.length - 1));
      let lastGroup = "";
      box.innerHTML = results.length
        ? results
            .map((entry, entryIndex) => {
              const heading =
                entry.group !== lastGroup
                  ? `<p class="m-0 px-3 pt-3 pb-1 font-mulish text-xs font-bold uppercase text-inactive dark:text-gray-4">${esc(entry.group)}</p>`
                  : "";
              lastGroup = entry.group;
              return `${heading}<a href="${esc(entry.href)}" data-result="${entryIndex}" class="flex flex-col gap-0.5 rounded-lg px-3 py-2 font-mulish text-text-primary no-underline dark:text-text-primary-dark ${entryIndex === selected ? "bg-gray-2 dark:bg-black-4" : ""}"><span class="font-semibold">${highlight(entry.title, term)}</span><span class="truncate text-sm text-inactive dark:text-gray-4">${highlight(entry.subtitle, term)}</span></a>`;
            })
            .join("")
        : `<p class="px-3 py-4 font-mulish text-text-primary dark:text-text-primary-dark">${esc(t("restaurant_search_none"))}</p>`;
    };
    input.addEventListener("input", () => {
      selected = 0;
      render();
    });
    input.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        selected = Math.max(
          0,
          Math.min(
            results.length - 1,
            selected + (event.key === "ArrowDown" ? 1 : -1),
          ),
        );
        render();
      } else if (event.key === "Enter" && results[selected]) {
        location.href = results[selected].href;
      } else if (event.key === "Escape") closePalette();
    });
    palette.addEventListener("click", (event) => {
      if (event.target === palette) closePalette();
    });
    render();
    input.focus();
  }

  function showHelp() {
    closePalette();
    palette = document.createElement("div");
    palette.className =
      "fixed inset-0 z-[90] flex items-center justify-center bg-text-primary/70 px-4";
    palette.innerHTML = `<div class="w-full max-w-[420px] rounded-xl bg-background-secondary p-5 font-mulish text-text-primary dark:bg-background-secondary-dark dark:text-text-primary-dark" role="dialog" aria-modal="true">
      <h2 class="m-0 mb-3 font-josefin text-xl font-bold">${esc(t("restaurant_shortcuts_title"))}</h2>
      <p class="m-0 leading-[24px]">${esc(t("restaurant_shortcuts_hint"))}</p>
    </div>`;
    palette.addEventListener("click", (event) => {
      if (event.target === palette) closePalette();
    });
    document.body.append(palette);
  }

  document.addEventListener(
    "keydown",
    (event) => {
      const target = event.target;
      const typing =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        event.stopPropagation();
        openPalette();
        return;
      }
      if (typing) return;
      if (event.key === "/") {
        event.preventDefault();
        openPalette();
      } else if (event.key === "?") showHelp();
      else if (event.key === "Escape") closePalette();
      else if (["1", "2", "3", "4"].includes(event.key)) {
        location.href = [
          "index.html",
          "menu.html",
          "catalog.html",
          "profile.html",
        ][Number(event.key) - 1];
      } else if (event.key === "j" || event.key === "k") {
        const cards = [...document.querySelectorAll(".order")];
        if (!cards.length) return;
        const current = cards.indexOf(document.activeElement);
        const next =
          event.key === "j"
            ? Math.min(cards.length - 1, current + 1)
            : Math.max(0, current - 1);
        cards[next]?.focus();
      } else if (event.key === "a") {
        const card = document.activeElement?.closest?.(".order");
        card?.querySelector(".status-button")?.click();
      }
    },
    true,
  );

  window.restaurantI18n.ready.then(paintBadge);
  addEventListener("restaurant-locale", paintBadge);
})();

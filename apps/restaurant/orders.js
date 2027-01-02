// Home de pedidos: lista do storage local; clicar no card (fora dos
// botões) abre a tela cheia do pedido, como item do cardápio abre o
// editor. Modelo, total e fluxo vêm de order-store.js, compartilhados
// com a tela cheia.
const orderStore = window.restaurantOrders;
const { FLOW, STATUS_KEYS } = orderStore;
const { t } = window.restaurantI18n;

let menuCache = [];
let catalogGroups = [];
let orderQuery = "";
const normalizeText = (text) =>
  String(text)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const esc = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const money = (value) => window.restaurantI18n.formatMoney(value);

function openOrder(id) {
  location.href = `order.html?id=${encodeURIComponent(id)}`;
}

function renderOrders() {
  const list = document.querySelector(".home__orders");
  if (!list) return;
  const orders = (orderStore.loadOrders() || []).filter(
    (order) => !order.cancelled,
  );
  const visible = orders
    .filter(
      (order) =>
        !orderQuery ||
        normalizeText(
          `${order.name} ${order.code} ${order.item.title} ${order.phone} ${orderStore.addressLines(order).join(" ")}`,
        ).includes(orderQuery),
    )
    .sort((a, b) => FLOW.indexOf(a.status) - FLOW.indexOf(b.status));
  list.innerHTML = visible.length
    ? visible
        .map(
          (o) =>
            `<article class="order group box-border flex flex-col items-start w-full py-5 px-[12.5px] gap-[18px] bg-background-secondary border-2 border-solid border-status-start rounded-lg font-mulish text-text-primary cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft dark:bg-background-secondary-dark dark:text-text-primary-dark data-[status=Iniciar]:border-status-start data-[status=Pronto]:border-status-ready data-[status='Em_entrega']:border-status-delivering data-[status='Pedido_Finalizado']:border-status-finished" data-status="${esc(o.status)}" data-order-id="${esc(o.id)}" tabindex="0" aria-label="${esc(t("restaurant_order_open_label", o.code, o.name))}"><header class="order__header flex flex-row justify-between items-end self-stretch gap-[23px]"><span class="order__number font-medium text-lg leading-[23px]">${esc(o.name)}</span><span class="order__status font-semibold text-base leading-[14px] uppercase text-status-start group-data-[status=Iniciar]:text-status-start group-data-[status=Pronto]:text-status-ready group-data-[status='Em_entrega']:text-status-delivering group-data-[status='Pedido_Finalizado']:text-status-finished">${esc(o.code)}</span><span class="order__time font-medium text-lg leading-[23px]">${window.restaurantI18n.formatTime(new Date(o.time))}</span></header><ul class="order__items flex flex-col items-start self-stretch gap-3.5 list-none m-0 p-0"><li class="order__item flex flex-row items-start self-stretch gap-1.5 font-normal text-lg leading-[23px]"><span>${o.count || 1} -</span><span>${esc(o.item.title)}${o.extra ? `<br />${esc(o.extra)}` : ""}${o.item.title.includes("+ Bebida") && o.drink ? `<br />${esc(t("restaurant_orders_included_drink", o.drink))}` : ""}</span></li></ul><p class="order__total flex flex-col items-start self-stretch gap-2.5 font-normal text-lg leading-[23px] m-0">${t("common_total_label")}:<br /><span class="order__price flex flex-row items-center gap-[3px]"><span class="order__currency flex items-end font-medium text-base leading-[18px]">R$</span> <span class="order__value flex items-end font-medium text-xl leading-[18px]">${money(orderStore.totals(o).total)}</span></span></p><div class="order__actions flex flex-row justify-between items-center self-stretch"><button type="button" class="status-button flex flex-col justify-center items-center min-w-[120px] h-9 min-h-9 px-5 border-0 rounded-md font-mulish font-semibold text-[17px] leading-[21px] text-center text-text-primary-dark cursor-pointer data-[status=Iniciar]:bg-status-start data-[status=Pronto]:bg-status-ready data-[status='Em_entrega']:bg-status-delivering data-[status='Pedido_Finalizado']:bg-status-finished" data-status="${esc(o.status)}">${t(STATUS_KEYS[o.status] || o.status)}</button>${o.status !== "Pedido Finalizado" ? `<button type="button" class="cancel-button flex flex-row justify-center items-center min-w-[120px] h-9 min-h-9 px-5 bg-transparent border-2 border-solid border-text-primary rounded-md font-mulish font-semibold text-[17px] leading-[21px] text-center text-text-primary cursor-pointer dark:border-text-primary-dark dark:text-text-primary-dark">${t("common_cancel")}</button>` : ""}</div></article>`,
        )
        .join("")
    : `<p class="font-mulish text-text-primary dark:text-text-primary-dark">${t("restaurant_orders_none_found")}</p>`;

  list.querySelectorAll(".order").forEach((card) => {
    card.addEventListener("click", (event) => {
      if (event.target.closest("button, a, input, select, textarea, label"))
        return;
      openOrder(card.dataset.orderId);
    });
    card.addEventListener("keydown", (event) => {
      if (event.target !== card) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openOrder(card.dataset.orderId);
      }
    });
  });
  list.querySelectorAll(".status-button").forEach((button) =>
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      orderStore.advanceOrder(button.closest(".order").dataset.orderId);
      renderOrders();
    }),
  );
  list.querySelectorAll(".cancel-button").forEach((button) =>
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      orderStore.cancelOrder(button.closest(".order").dataset.orderId);
      renderOrders();
    }),
  );
}

async function generateOrders() {
  await window.restaurantI18n.ready;
  const catalog = await window.restaurantSections.loadMenu().catch(() => ({
    items: [],
    optionGroups: [],
  }));
  catalogGroups = catalog.optionGroups || [];
  menuCache = catalog.items.filter(
    (item) =>
      item.title !== "Item do cardápio" &&
      item.available !== false &&
      !item.deleted &&
      !(item.status || []).includes("Desativado"),
  );
  let orders = orderStore.loadOrders();
  if (!orders) {
    orders = orderStore.NAMES.slice(0, 2 + Math.floor(Math.random() * 4)).map(
      (name, index) =>
        orderStore.createOrder(
          index,
          menuCache[index % Math.max(menuCache.length, 1)],
          {
            name,
            status: FLOW[Math.floor(Math.random() * FLOW.length)],
            time: new Date(Date.now() - index * 60000).toISOString(),
            catalogGroups,
          },
        ),
    );
    orderStore.saveOrders(orders);
  } else {
    // Persiste a normalização: pedido antigo ganha id e os campos
    // novos uma vez, e a tela cheia lê exatamente o que a home viu.
    orderStore.saveOrders(orders);
  }
  renderOrders();
}

const searchInput = document.querySelector(".search input");
searchInput?.addEventListener("input", () => {
  orderQuery = normalizeText(searchInput.value.trim());
  renderOrders();
});
document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput?.focus();
    searchInput?.select();
  }
  if (event.key === "Escape" && document.activeElement === searchInput) {
    searchInput.value = "";
    orderQuery = "";
    renderOrders();
    searchInput.blur();
  }
});
generateOrders();
addEventListener("restaurant-locale", () => {
  if (orderStore.loadOrders()) renderOrders();
});
// Entrega finaliza pelo relógio salvo, sobrevivendo a re-renderizações.
setInterval(() => {
  if (orderStore.finalizeDelivered()) renderOrders();
}, 1000);
// Pedido novo a cada minuto, sem ressuscitar cancelado ou finalizado.
setInterval(() => {
  const orders = orderStore.loadOrders() || [];
  orders.push(
    orderStore.createOrder(
      orders.length,
      menuCache[orders.length % Math.max(menuCache.length, 1)],
      { catalogGroups },
    ),
  );
  orderStore.saveOrders(orders);
  renderOrders();
}, 60000);

const NAMES = [
  "Bruno Soares",
  "Julia Oliveira",
  "Lucas Martins",
  "Mariana Costa",
  "Ana Clara",
  "Pedro Henrique",
  "Beatriz Lima",
  "Rafael Santos",
  "Camila Rocha",
  "Felipe Almeida",
  "Larissa Mendes",
  "Gustavo Ferreira",
  "Amanda Costa",
  "Thiago Ribeiro",
  "Fernanda Alves",
  "Rodrigo Martins",
  "Patricia Gomes",
  "Bruno Carvalho",
  "Juliana Dias",
  "Marcelo Vieira",
  "Renata Barbosa",
  "Andre Luiz",
  "Carla Souza",
  "Diego Moreira",
  "Vanessa Freitas",
  "Leandro Cardoso",
  "Tatiane Ribeiro",
  "Vinicius Melo",
  "Priscila Duarte",
  "Eduardo Pires",
  "Aline Ferreira",
  "Caio Augusto",
  "Debora Lima",
  "Hugo Santana",
  "Isabela Rocha",
  "Joao Pedro",
  "Karina Alves",
  "Leonardo Cruz",
  "Monica Santos",
  "Otavio Reis",
  "Paula Mendes",
  "Ricardo Tavares",
  "Sabrina Lopes",
  "Tiago Fonseca",
  "Ursula Prado",
  "Victor Hugo",
  "Wesley Silva",
  "Yasmin Costa",
  "Zeca Almeida",
  "Alice Moraes",
];
const FLOW = ["Iniciar", "Pronto", "Em entrega", "Pedido Finalizado"];
const STATUS_KEYS = {
  Iniciar: "restaurant_orders_status_start",
  Pronto: "restaurant_orders_status_ready",
  "Em entrega": "restaurant_orders_status_delivering",
  "Pedido Finalizado": "restaurant_orders_status_finished",
};
const { t } = window.restaurantI18n;
function code() {
  return (
    "#" +
    Array.from(
      { length: 6 },
      () => "0123456789ABCDEF"[Math.floor(Math.random() * 16)],
    ).join("")
  );
}
function money(v) {
  return window.restaurantI18n.formatMoney(v);
}

let menuCache = [];
let orderQuery = "";
const normalizeText = (text) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
function loadOrders() {
  const orders = JSON.parse(localStorage.getItem("orders") || "null");
  if (Array.isArray(orders))
    orders.forEach((order) => {
      order.id = String(order.id);
    });
  return orders;
}
function saveOrders(orders) {
  localStorage.setItem("orders", JSON.stringify(orders));
}
function extraPrice(extra) {
  const match = String(extra || "").match(/R\$\s*([\d.,]+)/);
  return match ? parseFloat(match[1].replace(",", ".")) : 0;
}
function orderTotal(order) {
  const unit = parseFloat(
    String(order.item.variants?.[1]?.price || order.item.price || 48).replace(
      ",",
      ".",
    ),
  );
  return (unit + extraPrice(order.extra)) * (order.count || 1);
}
function newOrder(index) {
  const item = menuCache[index % Math.max(menuCache.length, 1)] || {
    title: "Frango c/ Catupiry + Bebida",
    price: 48,
  };
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: NAMES[Math.floor(Math.random() * NAMES.length)],
    code: code(),
    time: new Date().toISOString(),
    item,
    status: "Iniciar",
    drink: [
      "Coca Cola 2L",
      "Fanta Laranja 2L",
      "Suco Natural de Maracujá - 500ml",
    ][index % 3],
    extra: ["Bacon 100g + R$ 12,00", "Cheddar + R$ 10,00", ""][index % 3],
    count: 1 + Math.floor(Math.random() * 5),
  };
}
function renderOrders() {
  const list = document.querySelector(".home__orders");
  if (!list) return;
  const orders = (loadOrders() || []).filter((order) => !order.cancelled);
  const visible = orders
    .filter(
      (order) =>
        !orderQuery ||
        normalizeText(
          `${order.name} ${order.code} ${order.item.title}`,
        ).includes(orderQuery),
    )
    .sort((a, b) => FLOW.indexOf(a.status) - FLOW.indexOf(b.status));
  list.innerHTML = visible.length
    ? visible
        .map(
          (o) =>
            `<article class="order group box-border flex flex-col items-start w-full py-5 px-[12.5px] gap-[18px] bg-background-secondary border-2 border-solid border-status-start rounded-lg font-mulish text-text-primary dark:bg-background-secondary-dark dark:text-text-primary-dark data-[status=Iniciar]:border-status-start data-[status=Pronto]:border-status-ready data-[status='Em_entrega']:border-status-delivering data-[status='Pedido_Finalizado']:border-status-finished" data-status="${o.status}" data-order-id="${o.id}"><header class="order__header flex flex-row justify-between items-end self-stretch gap-[23px]"><span class="order__number font-medium text-lg leading-[23px]">${o.name}</span><span class="order__status font-semibold text-base leading-[14px] uppercase text-status-start group-data-[status=Iniciar]:text-status-start group-data-[status=Pronto]:text-status-ready group-data-[status='Em_entrega']:text-status-delivering group-data-[status='Pedido_Finalizado']:text-status-finished">${o.code}</span><span class="order__time font-medium text-lg leading-[23px]">${window.restaurantI18n.formatTime(new Date(o.time))}</span></header><ul class="order__items flex flex-col items-start self-stretch gap-3.5 list-none m-0 p-0"><li class="order__item flex flex-row items-start self-stretch gap-1.5 font-normal text-lg leading-[23px]"><span>${o.count || 1} -</span><span>${o.item.title}${o.extra ? `<br />${o.extra}` : ""}${o.item.title.includes("+ Bebida") && o.drink ? `<br />${t("restaurant_orders_included_drink", o.drink)}` : ""}</span></li></ul><p class="order__total flex flex-col items-start self-stretch gap-2.5 font-normal text-lg leading-[23px] m-0">${t("common_total_label")}:<br /><span class="order__price flex flex-row items-center gap-[3px]"><span class="order__currency flex items-end font-medium text-base leading-[18px]">R$</span> <span class="order__value flex items-end font-medium text-xl leading-[18px]">${money(orderTotal(o))}</span></span></p><div class="order__actions flex flex-row justify-between items-center self-stretch"><button class="status-button flex flex-col justify-center items-center min-w-[120px] h-9 min-h-9 px-5 border-0 rounded-md font-mulish font-semibold text-[17px] leading-[21px] text-center text-text-primary-dark cursor-pointer data-[status=Iniciar]:bg-status-start data-[status=Pronto]:bg-status-ready data-[status='Em_entrega']:bg-status-delivering data-[status='Pedido_Finalizado']:bg-status-finished" data-status="${o.status}">${t(STATUS_KEYS[o.status] || o.status)}</button>${o.status !== "Pedido Finalizado" ? `<button class="cancel-button flex flex-row justify-center items-center min-w-[120px] h-9 min-h-9 px-5 bg-transparent border-2 border-solid border-text-primary rounded-md font-mulish font-semibold text-[17px] leading-[21px] text-center text-text-primary cursor-pointer dark:border-text-primary-dark dark:text-text-primary-dark">${t("common_cancel")}</button>` : ""}</div></article>`,
        )
        .join("")
    : `<p class="font-mulish text-text-primary dark:text-text-primary-dark">${t("restaurant_orders_none_found")}</p>`;
  list.querySelectorAll(".status-button").forEach((button) =>
    button.addEventListener("click", () => {
      const id = button.closest(".order").dataset.orderId;
      const orders = loadOrders() || [];
      const order = orders.find((entry) => entry.id === id);
      if (!order) return;
      order.status = FLOW[Math.min(FLOW.indexOf(order.status) + 1, 3)];
      if (order.status === "Em entrega")
        order.deliverAt = Date.now() + 120000 + Math.random() * 480000;
      saveOrders(orders);
      renderOrders();
    }),
  );
  list.querySelectorAll(".cancel-button").forEach((button) =>
    button.addEventListener("click", () => {
      const id = button.closest(".order").dataset.orderId;
      const orders = loadOrders() || [];
      const order = orders.find((entry) => entry.id === id);
      if (order) order.cancelled = true;
      saveOrders(orders);
      renderOrders();
    }),
  );
}
async function generateOrders() {
  await window.restaurantI18n.ready;
  menuCache = (
    await window.restaurantSections
      .loadMenu()
      .then((menu) => menu.items)
      .catch(() => [])
  ).filter((i) => i.title !== "Item do cardápio");
  let orders = loadOrders();
  if (!orders) {
    orders = NAMES.slice(0, 2 + Math.floor(Math.random() * 4)).map(
      (name, i) => {
        const order = newOrder(i);
        order.name = name;
        order.status = FLOW[Math.floor(Math.random() * 4)];
        order.time = new Date(Date.now() - i * 60000).toISOString();
        if (order.status === "Em entrega")
          order.deliverAt = Date.now() + 120000 + Math.random() * 480000;
        return order;
      },
    );
    saveOrders(orders);
  } else if (orders.some((order) => !order.id)) {
    orders.forEach(
      (order, i) => (order.id = order.id || `legacy-${i}-${order.code}`),
    );
    saveOrders(orders);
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
  if (loadOrders()) renderOrders();
});
// Entrega finaliza pelo relógio salvo, sobrevivendo a re-renderizações.
setInterval(() => {
  const orders = loadOrders() || [];
  let changed = false;
  for (const order of orders) {
    if (
      order.status === "Em entrega" &&
      order.deliverAt &&
      Date.now() >= order.deliverAt
    ) {
      order.status = "Pedido Finalizado";
      changed = true;
    }
  }
  if (changed) {
    saveOrders(orders);
    renderOrders();
  }
}, 1000);
// Pedido novo a cada minuto, sem ressuscitar cancelado ou finalizado.
setInterval(() => {
  const orders = loadOrders() || [];
  orders.push(newOrder(orders.length));
  saveOrders(orders);
  renderOrders();
}, 60000);

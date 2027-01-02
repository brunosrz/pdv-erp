// Histórico: finalizados e cancelados, filtro por status/dia e busca;
// clicar reabre a tela cheia do pedido.
const orderStore = window.restaurantOrders;
const { t } = window.restaurantI18n;
const root = document.querySelector("#history-root");
let statusFilter = "all";
let dayFilter = "today";
let query = "";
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
const sameDay = (date, offset) => {
  const target = new Date();
  target.setDate(target.getDate() - offset);
  return date.toDateString() === target.toDateString();
};
function closedAt(order) {
  // Dia do histórico é o dia em que o pedido fechou (finalizou/cancelou),
  // não o dia em que foi criado.
  return new Date(
    order.cancelledAt ||
      order.statusHistory?.find((entry) => entry.status === "Pedido Finalizado")
        ?.at ||
      order.time,
  );
}
function inDay(order) {
  const date = closedAt(order);
  if (dayFilter === "today") return sameDay(date, 0);
  if (dayFilter === "yesterday") return sameDay(date, 1);
  if (dayFilter === "week")
    return Date.now() - date.getTime() <= 7 * 86400000 && date <= new Date();
  if (/^\d{4}-\d{2}-\d{2}$/.test(dayFilter)) {
    const [year, month, day] = dayFilter.split("-").map(Number);
    return (
      date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day
    );
  }
  return true;
}
const chip = (attr, value, label, active) =>
  `<button type="button" ${attr}="${value}" aria-pressed="${active}" class="flex-1 cursor-pointer rounded-lg border-0 px-3 py-2 font-mulish font-bold ${active ? "bg-accent-soft text-text-primary-dark" : "bg-gray-2 text-text-primary dark:bg-black-4 dark:text-text-primary-dark"}">${esc(label)}</button>`;

function renderHistory() {
  const orders = (orderStore.loadOrders() || [])
    .filter((order) => order.cancelled || order.status === "Pedido Finalizado")
    .filter(
      (order) =>
        statusFilter === "all" ||
        (statusFilter === "cancelled" ? order.cancelled : !order.cancelled),
    )
    .filter(inDay)
    .filter(
      (order) =>
        !query ||
        normalize(
          `${order.name} ${order.code} ${order.phone} ${order.item.title}`,
        ).includes(query),
    )
    .sort((a, b) => closedAt(b) - closedAt(a));
  root.innerHTML = `
    <div class="flex flex-col gap-1">
      <h1 class="m-0 font-josefin text-[28px] font-bold text-text-primary dark:text-text-primary-dark">${esc(t("restaurant_history_title"))}</h1>
      <p class="m-0 font-mulish text-sm text-inactive dark:text-gray-4">${esc(t("restaurant_history_hint"))}</p>
    </div>
    <input id="history-search" type="search" value="${esc(query)}" placeholder="${esc(t("restaurant_history_search_placeholder"))}" class="w-full box-border rounded-lg border-2 border-solid border-gray-3 bg-transparent px-3 py-2 font-mulish font-semibold text-text-primary dark:border-black-5 dark:text-text-primary-dark" />
    <div class="flex gap-2">${chip("data-status-filter", "all", t("restaurant_history_filter_all"), statusFilter === "all")}${chip("data-status-filter", "finished", t("restaurant_history_filter_finished"), statusFilter === "finished")}${chip("data-status-filter", "cancelled", t("restaurant_history_filter_cancelled"), statusFilter === "cancelled")}</div>
    <div class="flex flex-wrap gap-2">${chip("data-day-filter", "today", t("restaurant_history_day_today"), dayFilter === "today")}${chip("data-day-filter", "yesterday", t("restaurant_history_day_yesterday"), dayFilter === "yesterday")}${chip("data-day-filter", "week", t("restaurant_history_day_week"), dayFilter === "week")}${chip("data-day-filter", "all", t("restaurant_history_day_all"), dayFilter === "all")}<input id="history-date" type="date" value="${/^\d{4}-\d{2}-\d{2}$/.test(dayFilter) ? dayFilter : ""}" aria-label="${esc(t("restaurant_history_day_date_label"))}" class="min-w-0 flex-1 rounded-lg border-2 border-solid ${/^\d{4}-\d{2}-\d{2}$/.test(dayFilter) ? "border-accent-soft" : "border-gray-3 dark:border-black-5"} bg-transparent px-3 py-2 font-mulish font-bold text-text-primary [color-scheme:light] dark:text-text-primary-dark dark:[color-scheme:dark]" /></div>
    <div class="flex flex-col gap-3">
      ${
        orders.length
          ? orders
              .map(
                (
                  order,
                ) => `<a href="order.html?id=${esc(order.id)}" class="flex items-center justify-between gap-4 rounded-xl border-2 border-solid ${order.cancelled ? "border-danger" : "border-status-finished"} bg-background-secondary px-5 py-4 font-mulish text-text-primary no-underline dark:bg-background-secondary-dark dark:text-text-primary-dark">
        <span class="flex min-w-0 flex-col gap-0.5"><span class="truncate font-bold">${esc(order.name)} · ${esc(order.code)}</span><span class="truncate text-sm text-inactive dark:text-gray-4">${esc(order.count)} - ${esc(order.item.title)} · ${esc(window.restaurantI18n.formatTime(new Date(order.time)))}</span></span>
        <span class="flex flex-none flex-col items-end gap-0.5"><span class="font-bold">R$ ${esc(window.restaurantI18n.formatMoney(orderStore.totals(order).total))}</span><span class="text-sm font-bold ${order.cancelled ? "text-danger" : "text-status-finished"}">${esc(order.cancelled ? t("restaurant_order_cancelled_label") : t("restaurant_orders_status_finished"))}</span></span>
      </a>`,
              )
              .join("")
          : `<p class="font-mulish text-text-primary dark:text-text-primary-dark">${esc(t("restaurant_history_none"))}</p>`
      }
    </div>`;
  root.querySelector("#history-search").addEventListener("input", (event) => {
    query = normalize(event.target.value.trim());
    const position = event.target.selectionStart;
    renderHistory();
    const input = root.querySelector("#history-search");
    input.focus();
    input.setSelectionRange(position, position);
  });
  root.querySelectorAll("[data-status-filter]").forEach((button) =>
    button.addEventListener("click", () => {
      statusFilter = button.dataset.statusFilter;
      renderHistory();
    }),
  );
  root.querySelectorAll("[data-day-filter]").forEach((button) =>
    button.addEventListener("click", () => {
      dayFilter = button.dataset.dayFilter;
      renderHistory();
    }),
  );
  root.querySelector("#history-date")?.addEventListener("change", (event) => {
    if (event.target.value) {
      dayFilter = event.target.value;
      renderHistory();
    }
  });
}
window.restaurantI18n.ready.then(renderHistory);
addEventListener("restaurant-locale", renderHistory);

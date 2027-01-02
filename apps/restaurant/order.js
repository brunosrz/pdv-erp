// Tela cheia do pedido: cliente, entrega, itens, pagamento,
// observação e linha do tempo, lendo o mesmo storage local da home
// pelo modelo compartilhado (order-store.js). Avançar status e
// cancelar gravam no mesmo lugar, então a home reflete na volta.
const orderStore = window.restaurantOrders;
const { FLOW, STATUS_KEYS, PAYMENT_KEYS } = orderStore;
const { t } = window.restaurantI18n;
const orderId = new URLSearchParams(location.search).get("id");
const detailEl = document.querySelector("#order-detail");
const actionsEl = document.querySelector("#order-actions");
const cancelModal = document.querySelector(".order-cancel-modal");

const esc = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const money = (value) => `R$ ${window.restaurantI18n.formatMoney(value)}`;

const STATUS_TONES = {
  Iniciar: "bg-status-start border-status-start",
  Pronto: "bg-status-ready border-status-ready",
  "Em entrega": "bg-status-delivering border-status-delivering",
  "Pedido Finalizado": "bg-status-finished border-status-finished",
};

function section(title, body, cell = "") {
  return `<section class="flex h-full flex-col overflow-hidden rounded-xl border-2 border-solid border-gray-3 bg-background-secondary dark:border-black-5 dark:bg-background-secondary-dark ${cell}">
    <h2 class="m-0 px-5 pt-4 pb-1 font-josefin text-lg font-bold text-text-primary dark:text-text-primary-dark">${esc(title)}</h2>
    <div class="flex flex-1 flex-col gap-3 px-5 py-4 font-mulish text-text-primary dark:text-text-primary-dark">${body}</div>
  </section>`;
}

function row(label, value) {
  return `<div class="flex items-start justify-between gap-4">
    <span class="font-semibold text-inactive dark:text-gray-4">${esc(label)}</span>
    <span class="text-right font-semibold">${value}</span>
  </div>`;
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat(window.restaurantI18n.locale, {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function timeline(order) {
  const history = new Map(
    (order.statusHistory || []).map((entry) => [entry.status, entry.at]),
  );
  const current = FLOW.indexOf(order.status);
  const steps = FLOW.map((status, index) => {
    const done = index < current || order.status === "Pedido Finalizado";
    const active = index === current && !order.cancelled;
    const at = history.get(status);
    return `<li class="flex items-start gap-3">
      <span class="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full border-2 border-solid font-mulish text-xs font-bold ${done || active ? `${STATUS_TONES[status]} text-text-primary-dark` : "border-gray-3 text-inactive dark:border-black-5 dark:text-gray-4"}">${done ? "✓" : index + 1}</span>
      <span class="flex min-w-0 flex-col">
        <span class="font-semibold ${active ? "text-accent" : ""}">${esc(t(STATUS_KEYS[status]))}</span>
        ${at ? `<span class="text-sm text-inactive dark:text-gray-4">${esc(formatDateTime(at))}</span>` : ""}
      </span>
    </li>`;
  }).join("");
  const cancelled = order.cancelled
    ? `<li class="flex items-start gap-3">
        <span class="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full border-2 border-solid border-danger bg-danger font-mulish text-xs font-bold text-text-primary-dark">×</span>
        <span class="flex min-w-0 flex-col">
          <span class="font-semibold text-danger">${esc(t("restaurant_order_cancelled_label"))}</span>
          ${order.cancelledAt ? `<span class="text-sm text-inactive dark:text-gray-4">${esc(formatDateTime(order.cancelledAt))}</span>` : ""}
        </span>
      </li>`
    : "";
  return `<ol class="m-0 flex list-none flex-col gap-4 p-0">${steps}${cancelled}</ol>`;
}

function renderNotFound() {
  detailEl.innerHTML = `<div class="flex flex-col items-center gap-3 py-16 text-center font-mulish text-text-primary dark:text-text-primary-dark">
    <h1 class="m-0 font-josefin text-[28px] font-bold">${esc(t("restaurant_order_not_found_title"))}</h1>
    <p class="m-0 text-inactive dark:text-gray-4">${esc(t("restaurant_order_not_found_hint"))}</p>
  </div>`;
  actionsEl.innerHTML = `<a class="box-border flex h-9 min-h-9 w-[180px] min-w-[180px] flex-none items-center justify-center rounded border-2 border-solid border-text-primary p-0 text-center font-mulish text-[17px] leading-[21px] font-semibold text-text-primary no-underline dark:border-gray-4 dark:text-gray-4" href="index.html">${esc(t("restaurant_order_back_to_orders_button"))}</a>`;
}

function renderOrder() {
  const order = orderId ? orderStore.findOrder(orderId) : null;
  if (!order) {
    renderNotFound();
    return;
  }
  const totals = orderStore.totals(order);
  const address = order.address || {};
  const addressText = orderStore.addressLines(order).join(", ");
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressText)}`;
  const whatsappUrl = `https://wa.me/55${String(order.phone).replace(/\D/g, "")}`;
  const statusLabel = order.cancelled
    ? t("restaurant_order_cancelled_label")
    : t(STATUS_KEYS[order.status]);
  const statusTone = order.cancelled
    ? "bg-danger border-danger"
    : STATUS_TONES[order.status];

  detailEl.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex min-w-0 flex-col gap-1">
        <h1 class="m-0 font-josefin text-[28px] leading-[32px] font-bold text-text-primary dark:text-text-primary-dark">${esc(t("restaurant_order_title", order.code))}</h1>
        <p class="m-0 font-mulish text-sm text-inactive dark:text-gray-4">${esc(order.name)} · ${esc(formatDateTime(order.time))}</p>
      </div>
      <span class="rounded-md border-2 border-solid px-2.5 py-1 font-mulish text-sm font-bold text-text-primary-dark ${statusTone}">${esc(statusLabel)}</span>
    </div>
    <div class="grid gap-5 @min-[820px]:grid-cols-12">
      ${section(
        t("restaurant_order_customer_section"),
        `${row(t("restaurant_order_code_label"), esc(order.code))}
         ${row(t("restaurant_order_received_label"), esc(formatDateTime(order.time)))}
         ${row(
           t("restaurant_order_phone_label"),
           `<span class="whitespace-nowrap">${esc(order.phone)}</span>`,
         )}
         <a class="mt-auto inline-flex h-9 items-center justify-center rounded-md bg-success px-4 font-mulish font-bold text-text-primary-dark no-underline" href="${esc(whatsappUrl)}" target="_blank" rel="noopener noreferrer">${esc(t("restaurant_order_whatsapp_button"))}</a>`,
        "@min-[820px]:col-span-6",
      )}
      ${section(
        t("restaurant_order_delivery_section"),
        `<p class="m-0 text-lg leading-[24px] font-semibold">${esc([address.street, address.number].filter(Boolean).join(", "))}</p>
         <p class="m-0 text-inactive dark:text-gray-4">${esc(address.neighborhood || "")}</p>
         ${address.complement ? row(t("restaurant_order_address_complement_label"), esc(address.complement)) : ""}
         ${address.reference ? row(t("restaurant_order_address_reference_label"), esc(address.reference)) : ""}
         <a class="mt-auto inline-flex h-9 items-center justify-center rounded-md border-2 border-solid border-text-primary px-4 font-mulish font-bold text-text-primary no-underline dark:border-text-primary-dark dark:text-text-primary-dark" href="${esc(mapUrl)}" target="_blank" rel="noopener noreferrer">${esc(t("restaurant_order_map_button"))}</a>`,
        "@min-[820px]:col-span-6",
      )}
      ${section(
        t("restaurant_order_items_section"),
        `${(order.lines || [])
          .map(
            (line) => `<div class="flex items-start justify-between gap-4">
           <span class="flex min-w-0 flex-col gap-1">
             <span class="text-lg leading-[23px] font-semibold">${esc(line.quantity)} - ${esc(line.title)}${line.variant?.label ? ` (${esc(line.variant.label)})` : ""}</span>
             ${(line.options || []).map((option) => `<span class="text-inactive dark:text-gray-4">${esc(option.groupTitle)}: ${esc(option.title)}${option.price ? ` + R$ ${esc(window.restaurantI18n.formatMoney(option.price))}` : ""}</span>`).join("")}
             ${(line.components || []).map((component) => `<span class="text-inactive dark:text-gray-4">${esc(component.quantity || 1)}× ${esc(component.title || component.itemId)}${component.variantLabel ? ` (${esc(component.variantLabel)})` : ""}</span>`).join("")}
           </span>
           <span class="flex-none font-bold">${esc(money((line.unitPrice + (line.options || []).reduce((sum, option) => sum + Number(option.price || 0), 0)) * line.quantity))}</span>
         </div>`,
          )
          .join("")}
         ${row(t("restaurant_order_subtotal_label"), esc(money(totals.subtotal)))}`,
        "@min-[820px]:col-span-6",
      )}
      ${section(
        t("restaurant_order_payment_section"),
        `${row(t("restaurant_profile_payment_section"), esc(t(PAYMENT_KEYS[order.payment.method])))}
         ${order.payment.method === "cash" ? `${row(t("restaurant_order_change_for_label"), esc(money(totals.changeFor)))}${row(t("restaurant_order_change_due_label"), esc(money(totals.changeDue)))}` : ""}
         ${row(t("restaurant_order_subtotal_label"), esc(money(totals.subtotal)))}
         ${row(t("restaurant_profile_delivery_fee_label"), esc(money(totals.deliveryFee)))}
         <div class="mt-auto flex items-center justify-between gap-4 border-t-2 border-solid border-gray-3 pt-3 dark:border-black-5">
           <span class="font-bold">${esc(t("common_total_label"))}</span>
           <span class="text-xl font-bold text-accent-soft">${esc(money(totals.total))}</span>
         </div>`,
        "@min-[820px]:col-span-6",
      )}
      ${section(
        t("restaurant_order_note_section"),
        `<p class="m-0 leading-[23px]">${esc(order.note || t("restaurant_order_note_empty"))}</p>`,
        "@min-[820px]:col-span-6",
      )}
      ${section(
        t("restaurant_order_status_timeline_section"),
        timeline(order),
        "@min-[820px]:col-span-6",
      )}
    </div>`;

  const storeName = (() => {
    try {
      return (
        JSON.parse(localStorage.getItem("restaurantSettings") || "{}")
          .storeName || "Sabores da Canastra"
      );
    } catch {
      return "Sabores da Canastra";
    }
  })();
  detailEl.insertAdjacentHTML(
    "beforeend",
    `<section class="print-ticket" aria-hidden="true">
    <h1>${esc(storeName)}</h1><p>${esc(t("restaurant_order_ticket_title"))} ${esc(order.code)} · ${esc(formatDateTime(order.time))}</p>
    <p>${esc(order.name)} · ${esc(order.phone)}</p><p>${esc(addressText)}</p><hr />
    ${(order.lines || []).map((line) => `<p>${esc(line.quantity)} - ${esc(line.title)}${line.variant?.label ? ` (${esc(line.variant.label)})` : ""}${(line.components || []).map((component) => `<br />&nbsp;&nbsp;${esc(component.quantity || 1)}× ${esc(component.title || component.itemId)}${component.variantLabel ? ` (${esc(component.variantLabel)})` : ""}`).join("")}${(line.options || []).map((option) => `<br />&nbsp;&nbsp;${esc(option.title)}${option.price ? ` + ${esc(money(option.price))}` : ""}`).join("")}</p>`).join("")}
    ${order.note ? `<p>${esc(order.note)}</p>` : ""}<hr />
    <p>${esc(t(PAYMENT_KEYS[order.payment.method]))}${order.payment.method === "cash" ? ` · ${esc(t("restaurant_order_change_for_label"))} ${esc(money(totals.changeFor))} · ${esc(t("restaurant_order_change_due_label"))} ${esc(money(totals.changeDue))}` : ""}</p>
    <p>${esc(t("restaurant_order_subtotal_label"))}: ${esc(money(totals.subtotal))} · ${esc(t("restaurant_profile_delivery_fee_label"))}: ${esc(money(totals.deliveryFee))}</p>
    <p><strong>${esc(t("common_total_label"))}: ${esc(money(totals.total))}</strong></p>
  </section>`,
  );
  const finished = order.status === "Pedido Finalizado";
  actionsEl.innerHTML = `
    ${!order.cancelled && !finished ? `<button type="button" id="order-cancel" class="box-border flex h-9 min-h-9 min-w-0 max-w-[150px] flex-1 cursor-pointer items-center justify-center rounded border-2 border-solid border-text-primary bg-transparent p-0 text-center font-mulish text-[17px] leading-[21px] font-semibold text-text-primary dark:border-gray-4 dark:text-gray-4">${esc(t("common_cancel"))}</button>` : ""}
    <button type="button" id="order-print" class="box-border flex h-9 min-h-9 min-w-0 max-w-[180px] flex-1 cursor-pointer items-center justify-center rounded border-2 border-solid border-text-primary bg-transparent p-0 text-center font-mulish text-[17px] leading-[21px] font-semibold text-text-primary dark:border-gray-4 dark:text-gray-4">${esc(t("restaurant_order_print_button"))}</button>
    <button type="button" id="order-advance" ${order.cancelled || finished ? "disabled" : ""} class="box-border flex h-9 min-h-9 min-w-0 max-w-[210px] flex-[1.2] items-center justify-center rounded border-2 border-solid p-0 text-center font-mulish text-[17px] leading-[21px] font-semibold text-text-primary-dark ${statusTone} ${order.cancelled || finished ? "cursor-not-allowed opacity-70" : "cursor-pointer"}">${esc(statusLabel)}</button>`;

  actionsEl
    .querySelector("#order-print")
    ?.addEventListener("click", () => window.print());
  actionsEl.querySelector("#order-advance")?.addEventListener("click", () => {
    orderStore.advanceOrder(order.id);
    renderOrder();
  });
  actionsEl.querySelector("#order-cancel")?.addEventListener("click", () => {
    cancelModal.hidden = false;
    cancelModal.querySelector(".order-cancel-confirm")?.focus();
  });
  window.lucide?.createIcons();
}

function closeCancelModal() {
  cancelModal.hidden = true;
  actionsEl.querySelector("#order-cancel")?.focus();
}

cancelModal
  ?.querySelector(".order-cancel-dismiss")
  ?.addEventListener("click", closeCancelModal);
cancelModal
  ?.querySelector(".order-cancel-confirm")
  ?.addEventListener("click", () => {
    if (orderId) orderStore.cancelOrder(orderId);
    cancelModal.hidden = true;
    renderOrder();
  });
cancelModal?.addEventListener("click", (event) => {
  if (event.target === cancelModal) closeCancelModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cancelModal && !cancelModal.hidden)
    closeCancelModal();
});

window.restaurantI18n.ready.then(renderOrder);
addEventListener("restaurant-locale", renderOrder);
// Entrega finaliza pelo relógio salvo também com a tela aberta.
setInterval(() => {
  if (orderStore.finalizeDelivered()) renderOrder();
}, 1000);

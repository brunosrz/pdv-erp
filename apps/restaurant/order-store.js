// Modelo compartilhado dos pedidos do playground: a home e a tela
// cheia leem/escrevem o mesmo storage local, com o mesmo total e o
// mesmo fluxo de status. Sem backend nem vínculo real: pedido novo é
// simulado e pedido antigo sem os campos novos ganha padrão
// determinístico na leitura (endereço, pagamento, telefone, nota).
(() => {
  const FLOW = ["Iniciar", "Pronto", "Em entrega", "Pedido Finalizado"];
  const STATUS_KEYS = {
    Iniciar: "restaurant_orders_status_start",
    Pronto: "restaurant_orders_status_ready",
    "Em entrega": "restaurant_orders_status_delivering",
    "Pedido Finalizado": "restaurant_orders_status_finished",
  };
  const PAYMENT_KEYS = {
    pix: "payment_method_pix",
    card: "restaurant_profile_payment_card",
    cash: "payment_method_cash",
  };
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
  const STREETS = [
    "Rua das Flores",
    "Avenida Central",
    "Rua do Comércio",
    "Rua Santa Rita",
    "Avenida Brasil",
    "Rua dos Ipês",
    "Rua Professor Almeida",
    "Travessa da Serra",
    "Rua Marechal Deodoro",
    "Avenida das Palmeiras",
  ];
  const NEIGHBORHOODS = [
    "Centro",
    "Jardim das Acácias",
    "Vila Nova",
    "Santa Luzia",
    "Parque das Nações",
    "Alto da Serra",
    "São José",
    "Boa Vista",
  ];
  const COMPLEMENTS = [
    "",
    "Casa",
    "Casa dos fundos",
    "Apartamento 101",
    "Apartamento 204",
    "Bloco B, apartamento 32",
    "Portão azul",
  ];
  const REFERENCES = [
    "",
    "Perto da praça",
    "Em frente à padaria",
    "Ao lado do mercado",
    "Casa de esquina",
    "Perto da escola",
    "Depois da ponte",
  ];
  const NOTES = [
    "",
    "",
    "Sem cebola, por favor.",
    "Ponto da carne bem passado.",
    "Capricha no molho.",
    "Interfone não funciona; chamar no WhatsApp.",
    "Entregar na portaria.",
    "Sem pimenta.",
  ];

  const text = (value) => String(value ?? "").trim();
  const asCount = (value) => {
    const count = Number.parseInt(value, 10);
    return Number.isFinite(count) && count > 0 ? count : 1;
  };

  function parseMoney(value) {
    if (typeof value === "number") return Number.isFinite(value) ? value : 0;
    const clean = text(value).replace(/[^\d.,-]/g, "");
    if (!clean) return 0;
    const normalized = clean.includes(",")
      ? clean.replace(/\./g, "").replace(",", ".")
      : clean;
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function seedOf(value) {
    let hash = 2166136261;
    for (const char of String(value)) {
      hash ^= char.charCodeAt(0);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function seededRandom(seedText) {
    let state = seedOf(seedText) || 1;
    return () => {
      state += 0x6d2b79f5;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  const pick = (random, values) =>
    values[Math.floor(random() * values.length) % values.length];

  function code(random = Math.random) {
    return (
      "#" +
      Array.from(
        { length: 6 },
        () => "0123456789ABCDEF"[Math.floor(random() * 16)],
      ).join("")
    );
  }

  function phone(random) {
    const area = pick(random, ["35", "31", "37", "11", "19"]);
    const first = String(1000 + Math.floor(random() * 9000));
    const last = String(1000 + Math.floor(random() * 9000));
    return `(${area}) 9${first}-${last}`;
  }

  function address(random) {
    return {
      street: pick(random, STREETS),
      number: String(12 + Math.floor(random() * 1879)),
      neighborhood: pick(random, NEIGHBORHOODS),
      complement: pick(random, COMPLEMENTS),
      reference: pick(random, REFERENCES),
    };
  }

  function extraPrice(extra) {
    const match = String(extra || "").match(/R\$\s*([\d.,]+)/);
    return match ? parseMoney(match[1]) : 0;
  }

  function unitPrice(order) {
    return parseMoney(
      order?.item?.variants?.[1]?.price || order?.item?.price || 48,
    );
  }

  function lineOptionsTotal(line) {
    return (Array.isArray(line?.options) ? line.options : []).reduce(
      (sum, option) => sum + parseMoney(option.price),
      0,
    );
  }
  function itemsSubtotal(order) {
    if (Array.isArray(order?.lines) && order.lines.length)
      return order.lines.reduce(
        (sum, line) =>
          sum +
          (parseMoney(line.unitPrice) + lineOptionsTotal(line)) *
            asCount(line.quantity),
        0,
      );
    return (
      (unitPrice(order) + extraPrice(order?.extra)) * asCount(order?.count)
    );
  }
  function snapshotLines(order) {
    if (Array.isArray(order.lines) && order.lines.length) return order.lines;
    const options = [];
    if (order.extra)
      options.push({
        groupTitle: "Adicional",
        title: order.extra.replace(/\s*\+\s*R\$.*$/, ""),
        price: extraPrice(order.extra),
      });
    if (order.drink)
      options.push({
        groupTitle: "Bebida inclusa",
        title: order.drink,
        price: 0,
      });
    return [
      {
        itemId: order.item?.id ?? null,
        title: order.item?.title || "Item do cardápio",
        variant: order.item?.variants?.[1]
          ? {
              id: order.item.variants[1].id || "",
              label:
                order.item.variants[1].label ||
                order.item.variants[1].size ||
                "",
            }
          : null,
        quantity: asCount(order.count),
        unitPrice: unitPrice(order),
        options,
        components: snapshotComponents(order.item),
      },
    ];
  }

  function deliveryFee() {
    try {
      const settings = JSON.parse(
        localStorage.getItem("restaurantSettings") || "{}",
      );
      return settings.deliveryFee == null
        ? 5
        : Math.max(0, parseMoney(settings.deliveryFee));
    } catch {
      return 5;
    }
  }

  function changeDenomination(total) {
    return Math.max(20, Math.ceil(total / 10) * 10);
  }

  function payment(random, subtotal) {
    const roll = random();
    const method = roll < 0.45 ? "pix" : roll < 0.75 ? "card" : "cash";
    return {
      method,
      changeFor:
        method === "cash" ? changeDenomination(subtotal + deliveryFee()) : null,
    };
  }

  function historyFor(status, time) {
    const base = Date.parse(time);
    const start = Number.isFinite(base) ? base : Date.now();
    const current = Math.max(0, FLOW.indexOf(status));
    return FLOW.slice(0, current + 1).map((entry, index) => ({
      status: entry,
      at: new Date(start + index * 4 * 60000).toISOString(),
    }));
  }

  function normalizeHistory(order) {
    const entries = Array.isArray(order.statusHistory)
      ? order.statusHistory
          .filter((entry) => FLOW.includes(entry?.status) && entry?.at)
          .map((entry) => {
            const at = Date.parse(entry.at);
            return Number.isFinite(at)
              ? { status: entry.status, at: new Date(at).toISOString() }
              : null;
          })
          .filter(Boolean)
      : [];
    if (!entries.length) return historyFor(order.status, order.time);
    entries.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
    if (!entries.some((entry) => entry.status === "Iniciar"))
      entries.unshift({ status: "Iniciar", at: order.time });
    if (!entries.some((entry) => entry.status === order.status))
      entries.push({
        status: order.status,
        at: entries.at(-1)?.at || order.time,
      });
    return entries;
  }

  function normalizeOrder(raw, index = 0) {
    const order = raw && typeof raw === "object" ? { ...raw } : {};
    order.id = text(order.id) || `legacy-${index}-${text(order.code) || index}`;
    order.name = text(order.name) || NAMES[index % NAMES.length];
    order.code = text(order.code) || code(seededRandom(order.id));
    const parsedTime = Date.parse(order.time);
    order.time = Number.isFinite(parsedTime)
      ? new Date(parsedTime).toISOString()
      : new Date().toISOString();
    order.item =
      order.item && typeof order.item === "object"
        ? order.item
        : { title: "Frango c/ Catupiry + Bebida", price: 48 };
    order.item.title = text(order.item.title) || "Item do cardápio";
    order.status = FLOW.includes(order.status) ? order.status : "Iniciar";
    order.drink = text(order.drink);
    order.extra = text(order.extra);
    order.count = asCount(order.count);
    order.cancelled = Boolean(order.cancelled);

    // Pedido antigo não tinha estes campos: o padrão sai de uma
    // semente estável do id/código, então home e tela cheia enxergam
    // o mesmo endereço/pagamento mesmo antes de qualquer gravação.
    const random = seededRandom(`${order.id}:${order.code}:${order.name}`);
    const fallbackAddress = address(random);
    const rawAddress =
      order.address && typeof order.address === "object" ? order.address : {};
    order.address = {
      street: text(rawAddress.street) || fallbackAddress.street,
      number: text(rawAddress.number) || fallbackAddress.number,
      neighborhood:
        text(rawAddress.neighborhood) || fallbackAddress.neighborhood,
      complement:
        rawAddress.complement == null
          ? fallbackAddress.complement
          : text(rawAddress.complement),
      reference:
        rawAddress.reference == null
          ? fallbackAddress.reference
          : text(rawAddress.reference),
    };
    order.phone = text(order.phone) || phone(random);
    order.note = order.note == null ? pick(random, NOTES) : text(order.note);

    const fallbackPayment = payment(random, itemsSubtotal(order));
    const rawPayment =
      order.payment && typeof order.payment === "object" ? order.payment : {};
    const method = PAYMENT_KEYS[rawPayment.method]
      ? rawPayment.method
      : fallbackPayment.method;
    order.payment = {
      method,
      changeFor:
        method === "cash"
          ? parseMoney(rawPayment.changeFor) || fallbackPayment.changeFor
          : null,
    };
    order.lines = snapshotLines(order);
    order.statusHistory = normalizeHistory(order);
    return order;
  }

  function loadOrders() {
    let stored = null;
    try {
      stored = JSON.parse(localStorage.getItem("orders") || "null");
    } catch {
      stored = null;
    }
    return Array.isArray(stored)
      ? stored.map((order, index) => normalizeOrder(order, index))
      : null;
  }

  function saveOrders(orders) {
    localStorage.setItem(
      "orders",
      JSON.stringify(
        orders.map((order, index) => normalizeOrder(order, index)),
      ),
    );
  }

  function findOrder(id) {
    return (loadOrders() || []).find((order) => order.id === String(id));
  }

  function snapshotComponents(item, catalogItems = []) {
    return (Array.isArray(item?.components) ? item.components : []).map(
      (component) => {
        const componentItem = catalogItems.find(
          (entry) => String(entry.id) === String(component.itemId),
        );
        const variant = componentItem?.variants?.find(
          (entry) => entry.id === component.variantId,
        );
        return {
          itemId: component.itemId,
          variantId: component.variantId || "",
          quantity: asCount(component.quantity),
          title: component.title || componentItem?.title || "",
          variantLabel:
            component.variantLabel || variant?.label || variant?.size || "",
        };
      },
    );
  }

  function buildLines(item, groups = [], catalogItems = [], variantId = "") {
    const variants = Array.isArray(item?.variants) ? item.variants : [];
    const variant =
      variants.find((entry) => entry.id === variantId) ||
      variants[1] ||
      variants[0] ||
      null;
    const chosen = [];
    for (const entry of item?.optionGroups || []) {
      const group = groups.find((candidate) => candidate.id === entry.groupId);
      if (!group) continue;
      const allowed = group.options.filter(
        (option) =>
          option.available !== false &&
          (!entry.optionIds || entry.optionIds.includes(option.id)),
      );
      if (!allowed.length) continue;
      let count = group.required
        ? Math.max(group.min || 1, 1)
        : Math.random() < 0.5
          ? 1
          : 0;
      if (group.max) count = Math.min(count, group.max);
      const shuffled = [...allowed].sort(() => Math.random() - 0.5);
      for (const option of shuffled.slice(0, count))
        chosen.push({
          groupId: group.id,
          groupTitle: group.title,
          optionId: option.id,
          title: option.title,
          price: parseMoney(option.price),
        });
    }
    return [
      {
        itemId: item?.id ?? null,
        title: item?.title || "Item do cardápio",
        variant: variant
          ? { id: variant.id || "", label: variant.label || variant.size || "" }
          : null,
        quantity: 1 + Math.floor(Math.random() * 5),
        unitPrice: parseMoney(variant?.price || item?.price || 48),
        options: chosen,
        components: snapshotComponents(item, catalogItems),
      },
    ];
  }
  function createOrder(index, item, options = {}) {
    const time = options.time || new Date().toISOString();
    const status = FLOW.includes(options.status) ? options.status : "Iniciar";
    const order = normalizeOrder(
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: options.name || pick(Math.random, NAMES),
        code: code(),
        time,
        item: item || { title: "Frango c/ Catupiry + Bebida", price: 48 },
        status,
        drink: "",
        extra: "",
        count: 1,
        lines: buildLines(
          item,
          options.catalogGroups || [],
          options.catalogItems || [],
          options.variantId || "",
        ),
        address: address(Math.random),
        phone: phone(Math.random),
        note: pick(Math.random, NOTES),
      },
      index,
    );
    order.count = order.lines[0]?.quantity || order.count;
    const firstExtra = order.lines[0]?.options?.find(
      (option) => option.price > 0,
    );
    order.extra = firstExtra
      ? `${firstExtra.title} + R$ ${firstExtra.price.toFixed(2).replace(".", ",")}`
      : "";
    order.drink =
      order.lines[0]?.options?.find((option) => option.groupId === "bebidas")
        ?.title || "";
    // Pagamento sorteado depois do subtotal, pra troco fechar a conta
    // com a taxa configurada no Perfil.
    order.payment = payment(Math.random, itemsSubtotal(order));
    order.statusHistory = historyFor(status, time);
    if (status === "Em entrega")
      order.deliverAt = Date.now() + 120000 + Math.random() * 480000;
    return order;
  }

  function totals(order) {
    const subtotal = itemsSubtotal(order);
    const fee = deliveryFee();
    const total = subtotal + fee;
    const storedChangeFor = parseMoney(order?.payment?.changeFor);
    const changeFor =
      order?.payment?.method === "cash"
        ? storedChangeFor >= total
          ? storedChangeFor
          : changeDenomination(total)
        : null;
    return {
      unit: order?.lines?.[0]
        ? parseMoney(order.lines[0].unitPrice)
        : unitPrice(order),
      extra: order?.lines?.[0]
        ? lineOptionsTotal(order.lines[0])
        : extraPrice(order?.extra),
      subtotal,
      deliveryFee: fee,
      total,
      changeFor,
      changeDue: changeFor == null ? null : Math.max(0, changeFor - total),
    };
  }

  function updateOrder(id, update) {
    const orders = loadOrders() || [];
    const order = orders.find((entry) => entry.id === String(id));
    if (!order) return null;
    update(order);
    saveOrders(orders);
    return findOrder(id);
  }

  function advanceOrder(id) {
    return updateOrder(id, (order) => {
      if (order.cancelled || order.status === "Pedido Finalizado") return;
      order.status = FLOW[Math.min(FLOW.indexOf(order.status) + 1, 3)];
      order.statusHistory = [
        ...normalizeHistory(order).filter(
          (entry) => entry.status !== order.status,
        ),
        { status: order.status, at: new Date().toISOString() },
      ];
      if (order.status === "Em entrega")
        order.deliverAt = Date.now() + 120000 + Math.random() * 480000;
      if (order.status === "Pedido Finalizado") delete order.deliverAt;
    });
  }

  function cancelOrder(id) {
    return updateOrder(id, (order) => {
      order.cancelled = true;
      order.cancelledAt = new Date().toISOString();
      delete order.deliverAt;
    });
  }

  function finalizeDelivered() {
    const orders = loadOrders() || [];
    let changed = false;
    for (const order of orders) {
      if (
        !order.cancelled &&
        order.status === "Em entrega" &&
        order.deliverAt &&
        Date.now() >= order.deliverAt
      ) {
        order.status = "Pedido Finalizado";
        order.statusHistory = [
          ...normalizeHistory(order).filter(
            (entry) => entry.status !== order.status,
          ),
          { status: order.status, at: new Date().toISOString() },
        ];
        delete order.deliverAt;
        changed = true;
      }
    }
    if (changed) saveOrders(orders);
    return changed;
  }

  function addressLines(order) {
    const data = order.address || {};
    return [
      [data.street, data.number].filter(Boolean).join(", "),
      data.neighborhood,
      data.complement,
      data.reference,
    ].filter(Boolean);
  }

  window.restaurantOrders = {
    FLOW,
    STATUS_KEYS,
    PAYMENT_KEYS,
    NAMES,
    loadOrders,
    saveOrders,
    findOrder,
    createOrder,
    normalizeOrder,
    totals,
    advanceOrder,
    cancelOrder,
    finalizeDelivered,
    addressLines,
    parseMoney,
  };
})();

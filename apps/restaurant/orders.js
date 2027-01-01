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
  return v.toFixed(2).replace(".", ",");
}
async function generateOrders() {
  const menu = (
    await fetch("menu.json")
      .then((r) => r.json())
      .catch(() => [])
  ).filter((i) => i.title !== "Item do cardápio");
  const list = document.querySelector(".home__orders");
  if (!list) return;
  const now = Date.now();
  const saved = JSON.parse(localStorage.getItem("orders") || "null");
  const orders =
    saved ||
    NAMES.slice(0, 2 + Math.floor(Math.random() * 4)).map((name, i) => {
      const item = menu[i % Math.max(menu.length, 1)] || {
        title: "Frango c/ Catupiry + Bebida",
        price: 48,
      };
      const status = FLOW[Math.floor(Math.random() * 4)];
      const count = 1 + Math.floor(Math.random() * 5);
      const drink = [
        "Coca Cola 2L",
        "Fanta Laranja 2L",
        "Suco Natural de Maracujá - 500ml",
      ][i % 3];
      const extra = ["Bacon 100g + R$ 12,00", "Cheddar + R$ 10,00", ""][i % 3];
      return {
        name,
        code: code(),
        time: new Date(now - i * 60000),
        item,
        status,
        drink,
        extra,
        count,
      };
    });
  orders.sort((a, b) => FLOW.indexOf(a.status) - FLOW.indexOf(b.status));
  localStorage.setItem("orders", JSON.stringify(orders));
  list.innerHTML = orders
    .map(
      (o) =>
        `<article class="order" data-status="${o.status}"><header class="order__header"><span class="order__number">${o.name}</span><span class="order__status">${o.code}</span><span class="order__time">${new Date(o.time).toTimeString().slice(0, 5)}</span></header><ul class="order__items"><li class="order__item"><span>1 -</span><span>${o.item.title}${o.extra ? `<br />${o.extra}` : ""}${o.item.title.includes("+ Bebida") ? `<br />Bebida inclusa: ${o.drink}` : ""}</span></li></ul><p class="order__total">Total:<br /><span class="order__price"><span class="order__currency">R$</span> <span class="order__value">${money(parseFloat(String(o.item.price || 48).replace(",", ".")))}</span></span></p><div class="order__actions"><button class="status-button" data-status="${o.status}">${o.status}</button>${o.status !== "Pedido Finalizado" ? '<button class="cancel-button">Cancelar</button>' : ""}</div></article>`,
    )
    .join("");
  list.querySelectorAll(".status-button").forEach((b) =>
    b.addEventListener("click", () => {
      const card = b.closest(".order");
      const next = FLOW[Math.min(FLOW.indexOf(card.dataset.status) + 1, 3)];
      card.dataset.status = next;
      const savedOrders = JSON.parse(localStorage.getItem("orders") || "[]");
      const idx = [...list.children].indexOf(card);
      if (savedOrders[idx]) {
        savedOrders[idx].status = next;
        localStorage.setItem("orders", JSON.stringify(savedOrders));
      }
      b.dataset.status = next;
      b.textContent = next;
      if (next === "Pedido Finalizado")
        card.querySelector(".cancel-button")?.remove();
      [...list.children]
        .sort(
          (a, c) =>
            FLOW.indexOf(a.dataset.status) - FLOW.indexOf(c.dataset.status),
        )
        .forEach((el) => list.append(el));
      if (next === "Em entrega")
        setTimeout(
          () => {
            card.dataset.status = "Pedido Finalizado";
            b.dataset.status = "Pedido Finalizado";
            b.textContent = "Pedido Finalizado";
            card.querySelector(".cancel-button")?.remove();
          },
          120000 + Math.random() * 480000,
        );
    }),
  );
  list
    .querySelectorAll(".cancel-button")
    .forEach((b) =>
      b.addEventListener("click", () => b.closest(".order").remove()),
    );
}
generateOrders();
setInterval(generateOrders, 60000);

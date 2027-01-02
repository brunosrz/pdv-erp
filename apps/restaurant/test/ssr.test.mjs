// Testes do build estatico + SSR Nitro do restaurante: sobe o
// .output/ ja buildado (pnpm build:ssr antes) numa porta livre e
// confere rotas limpas, redirect .html, injecao de tema/idioma/nome/
// logo, cardapio no servidor, 404, headers e SEO servido.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const port = 3400 + Math.floor(Math.random() * 400);
const base = `http://127.0.0.1:${port}`;
let server;

before(async () => {
  server = spawn("node", [path.join(root, ".output/server/index.mjs")], {
    env: { ...process.env, PORT: String(port), HOST: "127.0.0.1" },
    stdio: "ignore",
  });
  for (let attempt = 0; attempt < 50; attempt++) {
    try {
      const response = await fetch(`${base}/menu`);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error("servidor Nitro nao subiu (rode pnpm build:ssr antes)");
});

after(() => server?.kill());

const get = (url, headers = {}) =>
  fetch(`${base}${url}`, { headers, redirect: "manual" });

test("build estatico sem Tailwind de navegador e com CSS compilado", async () => {
  for (const page of ["index", "menu", "profile", "editor", "new-item", "order", "history", "catalog"]) {
    const html = await readFile(path.join(root, "dist", `${page}.html`), "utf8");
    assert.ok(!html.includes("tailwind-browser"), page);
    assert.ok(html.includes('href="css/app.css"'), page);
  }
  const css = await readFile(path.join(root, "dist/css/app.css"), "utf8");
  assert.ok(css.length > 10_000);
});

test("rota limpa do cardapio com itens e canonical no servidor", async () => {
  const response = await get("/menu");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.ok(html.includes("Queridinho"));
  assert.ok(html.includes("Destaques"));
  assert.ok(html.includes('data-section-id="destaques"'));
  assert.ok(!html.includes("box-shadow:inset 0 -4px"));
  assert.ok(html.includes("--veil-alpha:0.26"));
  assert.ok(
    html.includes(
      'rel="canonical" href="https://restaurant.brunosrz.com/menu"',
    ),
  );
  assert.ok(html.includes('class="dark device-frame"'));
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.ok(html.includes('src="pwa.js"'));
  assert.ok(!html.includes("skeleton-card"));
  // Seletor de tamanho so onde ha grupo de medidas: Pizzas sim,
  // Destaques nunca. Combo real aparece com componentes.
  const destaques = html.split('data-section-id="destaques"')[1].split('data-section-id="pizzas"')[0];
  const pizzas = html.split('data-section-id="pizzas"')[1].split('data-section-id="lanches"')[0];
  assert.ok(!destaques.includes("size-selector"));
  assert.ok(pizzas.includes('data-variant-group="tamanhos-pizzas"'));
  assert.ok(html.includes("Combo Pizza Grande + Batata Frita"));
  assert.ok(html.includes("Frango c/ Catupiry (Grande)"));
});

test("rota .html redireciona 301 pra limpa preservando query", async () => {
  const menu = await get("/menu.html");
  assert.equal(menu.status, 301);
  assert.equal(menu.headers.get("location"), "/menu");
  const editor = await get("/editor.html?id=3");
  assert.equal(editor.status, 301);
  assert.equal(editor.headers.get("location"), "/editor?id=3");
  const order = await get("/order.html?id=pedido-1");
  assert.equal(order.status, 301);
  assert.equal(order.headers.get("location"), "/order?id=pedido-1");
  const history = await get("/history.html");
  assert.equal(history.status, 301);
  assert.equal(history.headers.get("location"), "/history");
});

test("rota limpa do pedido e gestao noindex no servidor", async () => {
  const response = await get("/order?id=pedido-1");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.ok(html.includes('content="noindex, nofollow"'));
  assert.ok(
    html.includes(
      'rel="canonical" href="https://restaurant.brunosrz.com/order"',
    ),
  );
  assert.ok(html.includes('src="order-store.js"'));
  assert.ok(html.includes('src="order.js"'));
  const historyResponse = await get("/history");
  assert.equal(historyResponse.status, 200);
  const historyHtml = await historyResponse.text();
  assert.ok(historyHtml.includes("noindex"));
  assert.ok(
    historyHtml.includes(
      'rel="canonical" href="https://restaurant.brunosrz.com/history"',
    ),
  );
  assert.ok(historyHtml.includes('src="history.js"'));
  assert.ok(html.includes("Voltar para os pedidos"));
});

test("cookie de idioma entrega ingles ja no HTML", async () => {
  const response = await get("/menu", { cookie: "restaurant-locale=en" });
  const html = await response.text();
  assert.ok(html.includes('<html lang="en"'));
  assert.ok(html.includes("Highlights"));
  assert.ok(html.includes("Sabores da Canastra — Menu"));
  const order = await get("/order?id=pedido-1", {
    cookie: "restaurant-locale=en",
  });
  const orderHtml = await order.text();
  assert.ok(orderHtml.includes("Sabores da Canastra — Order"));
  assert.ok(orderHtml.includes("Back to orders"));
});

test("cookie de nome e logo pequena entram no HTML", async () => {
  const icon = "data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=";
  const response = await get("/profile", {
    cookie: `restaurant-store-name=${encodeURIComponent("Cantina Teste")}; restaurant-store-icon=${encodeURIComponent(icon)}`,
  });
  const html = await response.text();
  assert.ok(html.includes("Cantina Teste — Perfil"));
  assert.ok(html.includes(`src="${icon}"`));
});

test("404 da loja e SEO servido com URL limpa", async () => {
  const missing = await get("/nao-existe");
  assert.equal(missing.status, 404);
  assert.ok((await missing.text()).includes("Página não encontrada"));
  const sitemap = await (await get("/sitemap.xml")).text();
  assert.ok(sitemap.includes("https://restaurant.brunosrz.com/menu<"));
  assert.ok(!sitemap.includes("menu.html"));
  const robots = await (await get("/robots.txt")).text();
  assert.ok(robots.includes("Sitemap: https://restaurant.brunosrz.com/sitemap.xml"));
});

test("cache por tipo de asset", async () => {
  const css = await get("/css/app.css");
  assert.match(css.headers.get("cache-control") || "", /max-age=3600/);
  const font = await get("/fonts/JosefinSans-500.ttf");
  assert.match(font.headers.get("cache-control") || "", /immutable/);
});

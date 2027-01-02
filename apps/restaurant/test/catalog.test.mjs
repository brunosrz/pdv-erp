import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

async function loadStore(storage) {
  const code = await readFile(path.join(root, "menu-store.js"), "utf8");
  const sandbox = {
    window: {},
    localStorage: {
      getItem: (key) => storage[key] ?? null,
      setItem: (key, value) => {
        storage[key] = value;
      },
    },
    dispatchEvent: () => {},
    Event,
    fetch: async () => ({ json: async () => JSON.parse(await readFile(path.join(root, "menu.json"), "utf8")) }),
  };
  vm.runInNewContext(code, sandbox);
  return sandbox.window.restaurantMenu;
}

test("menu.json v2 tem grupos e variantes cadastráveis", async () => {
  const menu = JSON.parse(await readFile(path.join(root, "menu.json"), "utf8"));
  assert.equal(menu.version, 2);
  assert.ok(menu.optionGroups.length >= 4);
  assert.ok(menu.items.every((item) => item.variants.length >= 1));
  assert.ok(menu.items.every((item) => !("extras" in item) && !("sizes" in item)));
});

test("migração de override antigo por nome de adicional", async () => {
  const storage = {
    menuOverrides: JSON.stringify({
      2: {
        extras: { lanches: true, bebidas: false },
        extraDetails: { lanches: ["Cheddar"] },
        price: "9,90",
        variants: [],
      },
    }),
  };
  const store = await loadStore(storage);
  const catalog = await store.load();
  const item = catalog.items.find((entry) => entry.id === 2);
  assert.deepEqual(JSON.parse(JSON.stringify(item.optionGroups)), [
    { groupId: "adicionais-lanches", optionIds: ["cheddar"] },
  ]);
  assert.equal(item.variants[0].id, "unico");
  assert.equal(item.variants[0].price, "9,90");
});

test("patchItem em loop persiste todos (ordenar/duplicar sessão)", async () => {
  const storage = {};
  const store = await loadStore(storage);
  const catalog = await store.load();
  const pizzas = catalog.items.filter((item) =>
    item.section.includes("pizzas"),
  );
  pizzas.forEach((item, index) =>
    store.patchItem(item.id, { sectionOrder: { pizzas: index } }),
  );
  const overrides = JSON.parse(storage.menuOverrides);
  assert.equal(
    pizzas.filter(
      (item) => overrides[item.id]?.sectionOrder?.pizzas !== undefined,
    ).length,
    pizzas.length,
  );
  const again = await store.load();
  assert.equal(
    again.items.find((item) => item.id === pizzas[1].id).sectionOrder.pizzas,
    1,
  );
});

test("variante livre chamada Grande não ganha detalhe inventado", async () => {
  const store = await loadStore({});
  const item = store.migrateItem(
    {
      id: 99,
      title: "Lanche",
      variants: [
        { id: "grande-lanche", label: "Grande", price: "30,00" },
        { size: "Grande", price: "60,00" },
      ],
    },
    [],
  );
  assert.equal(item.variants[0].detail, "");
  assert.equal(item.variants[0].labelKey, "");
  assert.equal(item.variants[1].detail, "12 fatias");
});

test("definições de tamanho são donas de nome, detalhe e cor", async () => {
  const storage = {};
  const store = await loadStore(storage);
  const catalog = await store.load();
  assert.deepEqual(
    JSON.parse(JSON.stringify(catalog.variantDefinitions.map((d) => d.id))),
    ["unico", "broto", "media", "grande"],
  );
  store.saveDefinitions([
    ...catalog.variantDefinitions,
    { id: "300g", label: "300g", labelKey: "", detail: "", color: "#123456" },
  ]);
  const reloaded = await store.load();
  assert.ok(reloaded.variantDefinitions.some((d) => d.id === "300g"));
  const pizza = reloaded.items.find((item) =>
    item.variants.some((variant) => variant.id === "grande"),
  );
  const grande = pizza.variants.find((variant) => variant.id === "grande");
  assert.equal(grande.detail, "12 fatias");
  assert.equal(grande.color, "#00a589");
});

test("grupo divisao legado vira campo division e Desativado vira Indisponível", async () => {
  const storage = {
    menuOverrides: JSON.stringify({
      2: {
        status: ["Desativado"],
        available: true,
        optionGroups: [{ groupId: "divisao", optionIds: ["grande"] }],
      },
      3: { available: false, status: [] },
    }),
  };
  const store = await loadStore(storage);
  const catalog = await store.load();
  const item2 = catalog.items.find((entry) => entry.id === 2);
  assert.deepEqual(JSON.parse(JSON.stringify(item2.division)), ["Grande"]);
  assert.ok(item2.status.includes("Indisponível"));
  assert.equal(item2.available, false);
  assert.ok(!item2.optionGroups.some((g) => g.groupId === "divisao"));
  const item3 = catalog.items.find((entry) => entry.id === 3);
  assert.ok(item3.status.includes("Indisponível"));
  assert.equal(item3.available, false);
  assert.ok(!catalog.optionGroups.some((g) => g.id === "divisao"));
});

test("combo de verdade no catalogo, sem os quatro fake legados", async () => {
  const menu = JSON.parse(await readFile(path.join(root, "menu.json"), "utf8"));
  const fakeTitles = [
    "Pizza Grande + Broto Doce",
    "Pizza Media + Broto Doce",
    "Bebida Inclusa",
    "Pizza Grande + Broto Doce + Bebida",
  ];
  assert.ok(!menu.optionGroups.some((group) => group.id === "combos-legado"));
  assert.ok(
    !menu.optionGroups.some((group) =>
      group.options.some((option) => fakeTitles.includes(option.title)),
    ),
  );
  const combos = menu.items.filter((item) => item.kind === "combo");
  assert.equal(combos.length, 1);
  const [combo] = combos;
  assert.ok(combo.components.length >= 2);
  let componentsTotal = 0;
  for (const component of combo.components) {
    const item = menu.items.find((entry) => entry.id === component.itemId);
    assert.ok(item && item.kind === "item", `componente ${component.itemId}`);
    const variant = item.variants.find(
      (entry) => entry.id === component.variantId,
    );
    assert.ok(variant, `variante ${component.variantId}`);
    componentsTotal +=
      Number(variant.price.replace(",", ".")) * component.quantity;
  }
  const comboPrice = Number(combo.variants[0].price.replace(",", "."));
  assert.ok(comboPrice > 0 && comboPrice < componentsTotal);
  assert.equal(
    Number(combo.variants[0].oldPrice.replace(",", ".")),
    componentsTotal,
  );
});

test("storage antigo com combo fake migra sem quebrar", async () => {
  const storage = {
    menuOptionGroups: JSON.stringify([
      {
        id: "combos-legado",
        title: "Combos",
        kind: "choice",
        max: 1,
        options: [
          { id: "bebida-inclusa", title: "Bebida Inclusa", price: "0,00" },
        ],
      },
      {
        id: "bebidas",
        title: "Bebidas",
        kind: "choice",
        options: [
          { id: "coca-cola-2l", title: "Coca Cola 2L", price: "15,00" },
        ],
      },
    ]),
    menuOverrides: JSON.stringify({
      1: {
        optionGroups: [
          { groupId: "bebidas" },
          { groupId: "combos-legado", optionIds: ["bebida-inclusa"] },
        ],
      },
      2: { extras: { combos: true, lanches: true } },
    }),
  };
  const store = await loadStore(storage);
  const catalog = await store.load();
  assert.ok(!catalog.optionGroups.some((g) => g.id === "combos-legado"));
  for (const item of catalog.items)
    assert.ok(
      !(item.optionGroups || []).some((g) => g.groupId === "combos-legado"),
      `item ${item.id}`,
    );
  assert.equal(
    catalog.items.filter((item) => item.kind === "combo").length,
    1,
  );
});

test("pedido do combo guarda componentes com titulo e preco do combo", async () => {
  const menu = JSON.parse(await readFile(path.join(root, "menu.json"), "utf8"));
  const combo = menu.items.find((item) => item.kind === "combo");
  const code = await readFile(path.join(root, "order-store.js"), "utf8");
  const storage = {};
  const sandbox = {
    window: {},
    localStorage: {
      getItem: (key) => storage[key] ?? null,
      setItem: (key, value) => {
        storage[key] = value;
      },
    },
  };
  vm.runInNewContext(code, sandbox);
  const orders = sandbox.window.restaurantOrders;
  const order = orders.createOrder(0, combo, {
    catalogGroups: [],
    catalogItems: menu.items,
  });
  const [line] = order.lines;
  assert.equal(line.title, combo.title);
  assert.equal(line.unitPrice, 79.9);
  assert.deepEqual(
    JSON.parse(JSON.stringify(line.components.map((c) => c.title))),
    ["Frango c/ Catupiry", "Batata Frita"],
  );
  assert.deepEqual(
    JSON.parse(JSON.stringify(line.components.map((c) => c.variantLabel))),
    ["Grande", "Único"],
  );
  assert.equal(
    Math.round(orders.totals(order).subtotal * 100),
    Math.round(79.9 * line.quantity * 100),
  );
});

test("grupo de medidas das pizzas, destaques sem seletor", async () => {
  const menu = JSON.parse(await readFile(path.join(root, "menu.json"), "utf8"));
  assert.equal(menu.variantGroups.length, 1);
  const [group] = menu.variantGroups;
  assert.deepEqual(group.sectionIds, ["pizzas"]);
  assert.deepEqual(group.definitionIds, ["broto", "media", "grande"]);
  assert.equal(group.defaultDefinitionId, "media");
  assert.ok(
    !menu.variantGroups.some((entry) =>
      entry.sectionIds.includes("destaques"),
    ),
  );
  const store = await loadStore({});
  const catalog = await store.load();
  assert.equal(catalog.variantGroups[0].id, "tamanhos-pizzas");
  // Grupo salvo incluindo destaques: destaques sai na leitura.
  const saved = store.saveVariantGroups([
    {
      id: "medidas-porcoes",
      title: "Medidas das Porções",
      sectionIds: ["porcoes", "destaques"],
      definitionIds: ["300g", "500g"],
      defaultDefinitionId: "500g",
    },
  ]);
  assert.deepEqual(JSON.parse(JSON.stringify(saved[0].sectionIds)), [
    "porcoes",
  ]);
  assert.equal(saved[0].defaultDefinitionId, "500g");
});

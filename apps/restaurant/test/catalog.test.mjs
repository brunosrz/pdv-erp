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
  assert.ok(menu.optionGroups.length >= 5);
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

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

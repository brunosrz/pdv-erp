// Service worker do playground: app shell em cache pra abrir offline,
// atualização sem ficar preso em versão velha (skipWaiting +
// clients.claim; navegação é network-first, então a próxima abertura
// já pega o deploy novo). Sem backend: só cache do frontend.
const VERSION = "v6";
const SHELL_CACHE = `sabores-shell-${VERSION}`;
const RUNTIME_CACHE = `sabores-runtime-${VERSION}`;
const SHELL = [
  "./",
  "./index.html",
  "./menu.html",
  "./profile.html",
  "./editor.html",
  "./new-item.html",
  "./order.html",
  "./history.html",
  "./catalog.html",
  "./menu",
  "./profile",
  "./editor",
  "./new-item",
  "./order",
  "./history",
  "./catalog",
  "./css/app.css",
  "./css/fonts.css",
  "./device.js",
  "./editor.js",
  "./i18n.js",
  "./menu.js",
  "./menu-store.js",
  "./order-store.js",
  "./orders.js",
  "./order.js",
  "./history.js",
  "./catalog.js",
  "./app.js",
  "./profile.js",
  "./sections.js",
  "./pwa.js",
  "./menu.json",
  "./messages/pt-BR.json",
  "./messages/en.json",
  "./site.webmanifest",
  "./brand/favicon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./vendor/lucide.js",
  "./vendor/fancybox.css",
  "./vendor/fancybox.umd.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      // Um por um: rota limpa não existe no modo estático e .html
      // redireciona no Nitro — falha de um não derruba a instalação.
      .then((cache) => Promise.allSettled(SHELL.map((url) => cache.add(url))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== SHELL_CACHE && key !== RUNTIME_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    const cache = await caches.open(SHELL_CACHE);
    cache.put(request, response.clone());
    return response;
  } catch {
    return (
      (await caches.match(request, { ignoreSearch: true })) ||
      (await caches.match("./index.html")) ||
      (await caches.match("./"))
    );
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached);
  return cached || network;
}

async function cacheFirst(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("/sw.js")) return;
  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request));
  } else if (
    /\.(?:png|jpe?g|gif|webp|svg|avif|ttf|woff2?)$/.test(url.pathname)
  ) {
    event.respondWith(cacheFirst(request));
  } else {
    event.respondWith(staleWhileRevalidate(request));
  }
});

// Registro do service worker: depois do load, sem flash nem bloqueio
// da primeira pintura. Playground local: só cache do frontend.
if ("serviceWorker" in navigator) {
  addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {
      // Sem SW (contexto inseguro, navegador antigo) o playground
      // continua funcionando online, como antes.
    });
  });
}

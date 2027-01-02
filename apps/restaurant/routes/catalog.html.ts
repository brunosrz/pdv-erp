// Rota antiga com .html: redireciona permanente pra rota limpa,
// preservando a query. O HTML estatico continua linkando .html pra
// funcionar sem servidor; no Nitro a URL final e a limpa.
export default defineEventHandler((event) => {
  const url = event.node.req.url || "/catalog.html";
  const query = url.includes("?") ? url.slice(url.indexOf("?")) : "";
  return sendRedirect(event, "/catalog" + query, 301);
});

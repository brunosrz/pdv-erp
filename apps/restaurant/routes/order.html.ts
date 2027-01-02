// Rota antiga com .html: redireciona permanente pra rota limpa,
// preservando a query (order?id=...). O HTML estatico continua
// linkando .html pra funcionar sem servidor; no Nitro a URL final
// e a limpa, que e a canonical do SEO.
export default defineEventHandler((event) => {
  const url = event.node.req.url || "/order.html";
  const query = url.includes("?") ? url.slice(url.indexOf("?")) : "";
  return sendRedirect(event, "/order" + query, 301);
});

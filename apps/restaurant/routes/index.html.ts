// Rota antiga com .html: redireciona permanente pra raiz limpa.
export default defineEventHandler((event) => {
  const url = event.node.req.url || "/index.html";
  const query = url.includes("?") ? url.slice(url.indexOf("?")) : "";
  return sendRedirect(event, "/" + query, 301);
});

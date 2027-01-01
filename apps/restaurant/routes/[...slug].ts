// 404 com a cara da loja em vez do JSON padrao do Nitro: pagina
// simples, noindex, com caminho de volta pros pedidos.
export default defineEventHandler((event) => {
  event.node.res.statusCode = 404;
  event.node.res.setHeader("content-type", "text/html; charset=utf-8");
  event.node.res.setHeader("cache-control", "private, no-cache");
  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, nofollow" />
    <title>Sabores da Canastra — Página não encontrada</title>
    <style>
      body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #1d1d1d; color: #fff; font-family: system-ui, sans-serif; text-align: center; padding: 24px; box-sizing: border-box; }
      a { color: #fca336; font-weight: 700; }
    </style>
  </head>
  <body>
    <main>
      <h1>Página não encontrada</h1>
      <p>Essa página não existe no Sabores da Canastra.</p>
      <p><a href="/">Voltar para os pedidos</a></p>
    </main>
  </body>
</html>`;
});

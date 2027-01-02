// Build estático do restaurante: compila o Tailwind uma vez, copia as
// páginas e os assets para dist/ e falha se voltar o compilador de
// navegador ou o tema inline gigante.
import { spawnSync } from "node:child_process";
import { cp, mkdir, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(root, "dist");
const pages = [
  "index.html",
  "menu.html",
  "editor.html",
  "new-item.html",
  "profile.html",
  "order.html",
  "history.html",
  "catalog.html",
];
const files = [
  ...pages,
  "device.js",
  "editor.js",
  "i18n.js",
  "menu.js",
  "menu-store.js",
  "order-store.js",
  "orders.js",
  "order.js",
  "history.js",
  "catalog.js",
  "app.js",
  "profile.js",
  "sections.js",
  "pwa.js",
  "sw.js",
  "menu.json",
  "robots.txt",
  "sitemap.xml",
  "site.webmanifest",
  "social-card.png",
  "social-card.svg",
];
const directories = ["brand", "fonts", "icons", "messages", "public"];

await rm(dist, { recursive: true, force: true });
await mkdir(path.join(dist, "css"), { recursive: true });

for (const file of files) {
  await cp(path.join(root, file), path.join(dist, file));
}
for (const directory of directories) {
  await cp(path.join(root, directory), path.join(dist, directory), {
    recursive: true,
    dereference: true,
  });
}
await cp(path.join(root, "css/fonts.css"), path.join(dist, "css/fonts.css"));
await cp(path.join(root, "vendor"), path.join(dist, "vendor"), {
  recursive: true,
  filter: (source) => path.basename(source) !== "tailwind-browser.js",
});

const tailwind = spawnSync(
  path.join(root, "node_modules/.bin/tailwindcss"),
  [
    "--input",
    path.join(root, "css/theme.css"),
    "--output",
    path.join(dist, "css/app.css"),
    "--minify",
  ],
  { cwd: root, stdio: "inherit" },
);
if (tailwind.status !== 0) process.exit(tailwind.status ?? 1);

for (const page of pages) {
  const html = await readFile(path.join(dist, page), "utf8");
  if (
    html.includes("tailwind-browser") ||
    html.includes('type="text/tailwindcss"') ||
    !html.includes('href="css/app.css"')
  ) {
    throw new Error(`${page}: build sem CSS compilado ou com Tailwind de navegador`);
  }
}

// O Nitro serve assets públicos antes dos handlers: as páginas HTML
// ficam fora de dist-public/ para a rota SSR injetar tema, idioma e
// identidade no servidor. dist/ continua completo pro modo estático.
const distPublic = path.join(root, "dist-public");
await rm(distPublic, { recursive: true, force: true });
await cp(dist, distPublic, {
  recursive: true,
  filter: (source) =>
    path.dirname(source) !== dist || !source.endsWith(".html"),
});

console.log(`Restaurante gerado em ${path.relative(process.cwd(), dist)}/`);

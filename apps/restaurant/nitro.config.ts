import { defineNitroConfig } from "nitropack/config";

// SSR leve do restaurante: assets estáticos de dist-public/ (sem HTML,
// porque asset público vence handler no Nitro) e páginas de dist/
// como server assets, injetadas pela rota com tema, idioma, identidade
// e frame vindos de cookie. Sem framework de UI: template sobre o
// HTML gerado pelo build estático.
export default defineNitroConfig({
  publicAssets: [{ dir: "dist-public", maxAge: 60 * 60 }],
  serverAssets: [
    { baseName: "pages", dir: "dist", pattern: "**/*.html" },
    { baseName: "messages", dir: "dist/messages", pattern: "*.json" },
    { baseName: "data", dir: "dist", pattern: "menu.json" },
  ],
  compressPublicAssets: { gzip: true, brotli: true },
  routeRules: {
    // Assets com nome estavel (sem hash): cache curto com revalidacao
    // pro CSS/JS/JSON nao ficarem presos depois de um deploy; fontes
    // e imagens da brand mudam pouco e ficam mais tempo.
    "/css/**": {
      headers: {
        "cache-control": "public, max-age=3600, stale-while-revalidate=86400",
      },
    },
    "/fonts/**": {
      headers: { "cache-control": "public, max-age=2592000, immutable" },
    },
    "/brand/**": {
      headers: {
        "cache-control": "public, max-age=604800, stale-while-revalidate=86400",
      },
    },
    "/public/**": {
      headers: {
        "cache-control": "public, max-age=604800, stale-while-revalidate=86400",
      },
    },
    "/sw.js": {
      headers: { "cache-control": "no-cache" },
    },
    "/**": {
      headers: {
        "x-content-type-options": "nosniff",
        "referrer-policy": "strict-origin-when-cross-origin",
        "x-frame-options": "SAMEORIGIN",
      },
    },
  },
});

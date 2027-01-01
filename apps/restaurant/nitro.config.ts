import { defineNitroConfig } from "nitropack/config";

// SSR leve do restaurante: assets estáticos de dist-public/ (sem HTML,
// porque asset público vence handler no Nitro) e páginas de dist/
// como server assets, injetadas pela rota com tema, idioma, identidade
// e frame vindos de cookie. Sem framework de UI: template sobre o
// HTML gerado pelo build estático.
export default defineNitroConfig({
  publicAssets: [{ dir: "dist-public", maxAge: 60 * 60 * 24 * 365 }],
  serverAssets: [
    { baseName: "pages", dir: "dist", pattern: "**/*.html" },
    { baseName: "messages", dir: "dist/messages", pattern: "*.json" },
  ],
  compressPublicAssets: { gzip: true, brotli: true },
});

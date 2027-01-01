import { renderPage } from "../server/render-page";

export default defineEventHandler((event) => renderPage(event, "menu.html"));

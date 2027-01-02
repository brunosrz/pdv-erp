import { renderPage } from "../server/render-page";

export default defineEventHandler((event) => renderPage(event, "history.html"));

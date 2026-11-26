import { injectChrome } from "../main.js";
import { initReveals, headlineReveal } from "../motion/scroll.js";

injectChrome({ active: "" });

document.addEventListener("DOMContentLoaded", () => {
  headlineReveal("[data-section-headline]");
  initReveals(document);
});
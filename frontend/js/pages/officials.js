// js/pages/officials.js
import API_CONFIG from "../config.js";
import { initReveals, staggerCards } from "../motion/scroll.js";
import { skeletonGrid, toast } from "../ui/toast.js";
import { injectChrome } from "../main.js";

injectChrome({ active: "" });

document.addEventListener("DOMContentLoaded", async () => {
  const grid = document.getElementById("officials-grid");
  skeletonGrid(grid);
  try {
    const r = await fetch(`${API_CONFIG.base}/officials?page_size=40`);
    const { items = [] } = await r.json();
    grid.innerHTML = items.length
      ? items.map(o => `
        <article class="card reveal" style="padding:1.2rem">
          <h3 style="font-size:1rem">${o.full_name || o.name}</h3>
          <p class="muted" style="font-size:.85rem">${o.role || "Referee"}</p>
          <p class="muted" style="font-size:.8rem">${o.region || ""}</p>
          <p class="muted" style="font-size:.8rem">${o.qualification || ""}</p>
        </article>`).join("")
      : `<p class="muted" style="grid-column:1/-1;text-align:center;padding:2rem 0">No officials registered yet.</p>`;
    initReveals(grid); staggerCards("#officials-grid");
  } catch {
    grid.innerHTML = ""; toast("Could not load officials.", "error");
  }
});
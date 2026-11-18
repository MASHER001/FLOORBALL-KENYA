// js/pages/players.js
import API_CONFIG from "../config.js";
import { buildFilters } from "../ui/filters.js";
import { renderPagination } from "../ui/pagination.js";
import { initReveals, staggerCards } from "../motion/scroll.js";
import { skeletonGrid, toast } from "../ui/toast.js";
import { injectChrome } from "../main.js";

injectChrome({ active: "players" });
const state = { page: 1, pageSize: 12, filters: {}, total: 0 };
const grid = () => document.getElementById("players-grid");

function card(p) {
  return `
    <article class="card reveal" style="padding:1.2rem;display:flex;gap:1rem;align-items:center">
      <img src="${p.photo_url || '/assets/placeholder-player.jpg'}" alt=""
           style="width:64px;height:64px;border-radius:50%;object-fit:cover">
      <div style="flex:1;min-width:0">
        <h3 style="font-size:1rem">${p.full_name || p.name || "Player"}</h3>
        <p class="muted" style="font-size:.8rem">
          ${p.position || ""} ${p.jersey_number ? "#" + p.jersey_number : ""}
        </p>
        <a class="nav-link" href="player-details.html?id=${p.id}"
           style="color:var(--accent);font-size:.8rem">Profile →</a>
      </div>
    </article>`;
}

async function load() {
  skeletonGrid(grid());
  const qs = new URLSearchParams({ page: state.page, page_size: state.pageSize, ...state.filters });
  try {
    const r = await fetch(`${API_CONFIG.base}/players?${qs}`);
    const { items = [], total = 0 } = await r.json();
    state.total = total;
    grid().innerHTML = items.length
      ? items.map(card).join("")
      : `<p class="muted" style="grid-column:1/-1;text-align:center;padding:2rem 0">No players match.</p>`;
    initReveals(grid()); staggerCards("#players-grid");
    renderPagination(document.getElementById("pagination-host"), {
      page: state.page, pageSize: state.pageSize, total: state.total,
      onPage: (p) => { state.page = p; load(); }
    });
  } catch {
    grid().innerHTML = ""; toast("Could not load players.", "error");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  buildFilters(document.getElementById("filters-host"), [
    { name: "position", label: "Position", options: [
      { value: "goalkeeper", label: "Goalkeeper" },
      { value: "defender", label: "Defender" },
      { value: "forward", label: "Forward" }
    ]},
    { name: "category", label: "Category", options: [
      { value: "men", label: "Men" },
      { value: "women", label: "Women" }
    ]}
  ], (filters) => { state.filters = filters; state.page = 1; load(); });
  load();
});
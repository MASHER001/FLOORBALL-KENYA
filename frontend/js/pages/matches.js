// js/pages/matches.js
import API_CONFIG from "../config.js";
import { buildFilters } from "../ui/filters.js";
import { renderPagination } from "../ui/pagination.js";
import { initReveals, staggerCards } from "../motion/scroll.js";
import { skeletonGrid, toast } from "../ui/toast.js";
import { injectChrome } from "../main.js";

injectChrome({ active: "matches" });
const state = { page: 1, pageSize: 12, filters: {}, total: 0 };
const grid = () => document.getElementById("matches-grid");

function card(m) {
  const done = m.status === "completed";
  return `
    <article class="card reveal" style="padding:1.2rem">
      <p class="muted" style="font-size:.75rem;text-transform:uppercase;letter-spacing:.1em">
        ${m.date ? new Date(m.date).toLocaleDateString("en-KE") : ""} · ${m.competition_name || ""}
      </p>
      <div style="display:flex;align-items:center;justify-content:space-between;margin:.8rem 0">
        <strong style="flex:1">${m.home_team || "TBD"}</strong>
        <span style="padding:.2rem .8rem;background:var(--bg);border-radius:6px;font-family:var(--font-display)">
          ${done ? `${m.home_score ?? 0} – ${m.away_score ?? 0}` : "vs"}
        </span>
        <strong style="flex:1;text-align:right">${m.away_team || "TBD"}</strong>
      </div>
      <a class="nav-link" href="match-details.html?id=${m.id}"
         style="color:var(--accent);font-size:.85rem">Match details →</a>
    </article>`;
}

async function load() {
  skeletonGrid(grid());
  const qs = new URLSearchParams({ page: state.page, page_size: state.pageSize, ...state.filters });
  try {
    const r = await fetch(`${API_CONFIG.base}/matches?${qs}`);
    if (!r.ok) throw new Error();
    const { items = [], total = 0 } = await r.json();
    state.total = total;
    grid().innerHTML = items.length
      ? items.map(card).join("")
      : `<p class="muted" style="grid-column:1/-1;text-align:center;padding:2rem 0">No matches found.</p>`;
    initReveals(grid()); staggerCards("#matches-grid");
    renderPagination(document.getElementById("pagination-host"), {
      page: state.page, pageSize: state.pageSize, total: state.total,
      onPage: (p) => { state.page = p; load(); }
    });
  } catch {
    grid().innerHTML = "";
    toast("Could not load matches.", "error");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  buildFilters(document.getElementById("filters-host"), [
    { name: "status", label: "Status", options: [
      { value: "upcoming", label: "Upcoming" },
      { value: "completed", label: "Completed" }
    ]}
  ], (filters) => { state.filters = filters; state.page = 1; load(); });
  load();
});
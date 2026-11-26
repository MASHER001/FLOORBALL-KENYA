import API_CONFIG from "../config.js";
import { buildFilters } from "../ui/filters.js";
import { renderPagination } from "../ui/pagination.js";
import { initReveals, staggerCards } from "../motion/scroll.js";
import { skeletonGrid, toast } from "../ui/toast.js";
import { injectChrome } from "../main.js";

injectChrome({ active: "clubs" });

const state = { page: 1, pageSize: 12, filters: {}, total: 0 };
const grid = () => document.getElementById("clubs-grid");

function card(club) {
  const name = club.name || "Club";
  return `
    <article class="card reveal" style="overflow:hidden">
      <div class="zoom-wrap">
        <img src="${club.logo_url || club.image_url || "/assets/img/placeholder/pitch.png"}"
             alt="${name}" style="width:100%;height:180px;object-fit:cover">
      </div>
      <div style="padding:1rem 1.2rem 1.3rem">
        <h3 style="font-size:1.1rem">${name}</h3>
        <p class="muted" style="font-size:.85rem">${club.county || club.location || ""}</p>
        <a class="nav-link" href="club-detail.html?id=${encodeURIComponent(club.id)}"
           style="color:var(--accent);font-size:.85rem;display:inline-block;margin-top:.8rem">View club →</a>
      </div>
    </article>`;
}

async function load() {
  const host = grid();
  if (!host) return;
  skeletonGrid(host);
  const qs = new URLSearchParams({ page: state.page, page_size: state.pageSize, ...state.filters });
  try {
    const response = await fetch(`${API_CONFIG.base}/teams?${qs}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    state.total = data.total || data.items?.length || 0;
    const items = data.items || [];
    host.innerHTML = items.length
      ? items.map(card).join("")
      : `<p class="muted" style="grid-column:1/-1;text-align:center;padding:2rem 0">No clubs found.</p>`;
    initReveals(host);
    staggerCards("#clubs-grid");
    renderPagination(document.getElementById("pagination-host"), {
      page: state.page,
      pageSize: state.pageSize,
      total: state.total,
      onPage(page) { state.page = page; load(); }
    });
  } catch (error) {
    host.innerHTML = "";
    toast("Could not load clubs.", "error");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  buildFilters(document.getElementById("filters-host"), [
    { name: "county", label: "County" }
  ], (filters) => {
    state.filters = filters;
    state.page = 1;
    load();
  });
  load();
});

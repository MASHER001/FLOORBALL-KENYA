// js/pages/competitions.js
import API_CONFIG from "../config.js";
import { buildFilters } from "../ui/filters.js";
import { renderPagination } from "../ui/pagination.js";
import { initReveals, staggerCards } from "../motion/scroll.js";
import { skeletonGrid, toast } from "../ui/toast.js";
import { injectChrome } from "../main.js";

injectChrome({ active: "competitions" });

const state = { page: 1, pageSize: 9, filters: {}, total: 0 };
const grid = () => document.getElementById("competitions-grid");

function card(c) {
  const status = c.status || "upcoming";
  const colour = { upcoming: "#00e5a0", ongoing: "#ffb703", completed: "#8a93a6" }[status];
  return `
    <article class="card reveal" style="overflow:hidden">
      <div class="zoom-wrap"><img src="${c.image_url || '/assets/placeholder.jpg'}"
        alt="" style="aspect-ratio:16/9;object-fit:cover"></div>
      <div style="padding:1rem 1.2rem 1.3rem">
        <span style="font-size:.7rem;text-transform:uppercase;letter-spacing:.15em;color:${colour}">
          ${status}</span>
        <h3 style="margin:.4rem 0 .5rem;font-size:1.1rem">${c.name}</h3>
        <p class="muted" style="font-size:.85rem">${c.season || ""} ${c.category ? "· " + c.category : ""}</p>
        <a class="nav-link" href="competition-details.html?id=${c.id}"
           style="color:var(--accent);font-size:.85rem;display:inline-block;margin-top:.8rem">Details →</a>
      </div>
    </article>`;
}

async function load() {
  skeletonGrid(grid());
  const qs = new URLSearchParams({ page: state.page, page_size: state.pageSize, ...state.filters });
  try {
    const r = await fetch(`${API_CONFIG.base}/competitions?${qs}`);
    if (!r.ok) throw new Error();
    const data = await r.json();
    state.total = data.total || data.items?.length || 0;
    const items = data.items || [];
    grid().innerHTML = items.length
      ? items.map(card).join("")
      : `<p class="muted" style="grid-column:1/-1;text-align:center;padding:2rem 0">No competitions match your filters.</p>`;
    initReveals(grid()); staggerCards("#competitions-grid");
    renderPagination(document.getElementById("pagination-host"), {
      page: state.page, pageSize: state.pageSize, total: state.total,
      onPage: (p) => { state.page = p; load(); }
    });
  } catch (e) {
    grid().innerHTML = "";
    toast("Could not load competitions.", "error");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  buildFilters(document.getElementById("filters-host"), [
    { name: "status", label: "Status", options: [
      { value: "upcoming", label: "Upcoming" },
      { value: "ongoing", label: "Ongoing" },
      { value: "completed", label: "Completed" }
    ]},
    { name: "category", label: "Category", options: [
      { value: "men", label: "Men" },
      { value: "women", label: "Women" },
      { value: "mixed", label: "Mixed" }
    ]}
  ], (filters) => { state.filters = filters; state.page = 1; load(); });
  load();
});
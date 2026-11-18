// js/pages/competition-details.js
import API_CONFIG from "../config.js";
import { renderBreadcrumbs } from "../ui/breadcrumbs.js";
import { initReveals, staggerCards } from "../motion/scroll.js";
import { toast } from "../ui/toast.js";
import { injectChrome } from "../main.js";

injectChrome({ active: "competitions" });

const id = new URLSearchParams(location.search).get("id");
let competition = null;

const tabBody = () => document.getElementById("tab-body");

function drawHero(c) {
  document.getElementById("hero-skeleton")?.remove();
  document.getElementById("banner").insertAdjacentHTML("beforeend", `
    <p class="eyebrow">${c.season || ""}</p>
    <h1 data-section-headline>${c.name}</h1>
    <p>${c.description || ""}</p>
  `);
  renderBreadcrumbs(document.getElementById("breadcrumbs"), [
    { label: "Home", href: "index.html" },
    { label: "Competitions", href: "competitions.html" },
    { label: c.name }
  ]);
}

async function loadTab(tab) {
  tabBody().innerHTML = `<div class="skeleton" style="height:240px"></div>`;
  try {
    const r = await fetch(`${API_CONFIG.base}/competitions/${id}/${tab}`);
    if (!r.ok) throw new Error();
    const data = await r.json();
    const items = data.items || data || [];

    if (tab === "standings") {
      tabBody().innerHTML = `
        <div class="admin-list"><table style="width:100%;border-collapse:collapse">
          <thead><tr style="text-align:left;border-bottom:1px solid var(--line)">
            <th style="padding:.6rem">#</th><th style="padding:.6rem">Team</th>
            <th style="padding:.6rem">P</th><th style="padding:.6rem">W</th>
            <th style="padding:.6rem">D</th><th style="padding:.6rem">L</th>
            <th style="padding:.6rem">GF</th><th style="padding:.6rem">GA</th>
            <th style="padding:.6rem">Pts</th>
          </tr></thead>
          <tbody>${items.map((s, i) => `
            <tr style="border-bottom:1px solid var(--line)">
              <td style="padding:.6rem">${i + 1}</td>
              <td style="padding:.6rem">${s.team_name || s.team}</td>
              <td style="padding:.6rem">${s.played ?? "—"}</td>
              <td style="padding:.6rem">${s.won ?? "—"}</td>
              <td style="padding:.6rem">${s.drawn ?? "—"}</td>
              <td style="padding:.6rem">${s.lost ?? "—"}</td>
              <td style="padding:.6rem">${s.goals_for ?? "—"}</td>
              <td style="padding:.6rem">${s.goals_against ?? "—"}</td>
              <td style="padding:.6rem"><strong>${s.points ?? "—"}</strong></td>
            </tr>`).join("")}
          </tbody></table></div>`;
      return;
    }

    tabBody().innerHTML = items.length
      ? `<div class="grid-cards">${items.map(it => `
          <article class="card reveal" style="padding:1.2rem">
            <h4 style="font-size:1rem">${it.name || it.title || it.team_name || "—"}</h4>
            <p class="muted" style="font-size:.85rem">${it.status || it.date || it.team || ""}</p>
          </article>`).join("")}</div>`
      : `<p class="muted" style="padding:2rem 0;text-align:center">No ${tab} yet.</p>`;
    initReveals(tabBody()); staggerCards(".grid-cards");
  } catch {
    tabBody().innerHTML = `<p class="muted">Could not load ${tab}.</p>`;
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  try {
    const r = await fetch(`${API_CONFIG.base}/competitions/${id}`);
    if (!r.ok) throw new Error();
    competition = await r.json();
    drawHero(competition);
  } catch {
    toast("Competition not found.", "error");
    return;
  }
  document.querySelectorAll("[data-tab]").forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll("#tabs .btn").forEach(b => {
        b.classList.remove("btn-primary"); b.classList.add("btn-ghost");
      });
      btn.classList.remove("btn-ghost"); btn.classList.add("btn-primary");
      loadTab(btn.dataset.tab);
    };
  });
  loadTab("teams");
});
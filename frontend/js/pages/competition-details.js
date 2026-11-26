import { api } from "../api.js";
import { escapeHtml, qs, showLoading, showError, showEmpty } from "../ui.js";
import { renderBreadcrumbs } from "../ui/breadcrumbs.js";

const ID = qs("id");
const TAB_ENDPOINTS = {
  teams:    (id) => api.get(`/leagues/${id}/teams`),
  fixtures: (id) => api.get(`/leagues/${id}/fixtures`),
  results:  (id) => api.get(`/leagues/${id}/results`),
  standings:(id) => api.get(`/leagues/${id}/standings`),
  scorers:  (id) => api.get(`/tournaments/${id}/statistics/players`).catch(() => ({ items: [] })),
  officials:(id) => api.get(`/tournaments/${id}/registrations`).catch(() => ({ items: [] }))
};

export async function initCompetitionDetail() {
  const body = document.getElementById("tab-body");
  if (!body) return;
  if (!ID) return showError(body, "No competition specified.");
  showLoading(body, "Loading competition…");
  try {
    const c = await api.get(`/leagues/${ID}`);
    document.title = `${c.name} — FloorballKenya`;
    document.getElementById("hero-skeleton")?.remove();
    document.getElementById("banner").insertAdjacentHTML("beforeend", `
      <p class="eyebrow">${escapeHtml(c.season || "")}</p>
      <h1>${escapeHtml(c.name)}</h1>
      <p>${escapeHtml(c.description || "")}</p>`);
    renderBreadcrumbs(document.getElementById("breadcrumbs"), [
      { label: "Home", href: "/index.html" },
      { label: "Competitions", href: "/pages/sports/competitions.html" },
      { label: c.name }
    ]);
    document.querySelectorAll("[data-tab]").forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll("#tabs .btn").forEach(b => {
          b.classList.remove("btn-primary"); b.classList.add("btn-ghost");
        });
        btn.classList.remove("btn-ghost"); btn.classList.add("btn-primary");
        loadTab(btn.dataset.tab);
      };
    });
    await loadTab("teams");
  } catch (err) { showError(body, "Unable to load competition. " + err.message); }
}

async function loadTab(tab) {
  const host = document.getElementById("tab-body");
  showLoading(host, `Loading ${tab}…`);
  try {
    const data = await TAB_ENDPOINTS[tab](ID);
    const items = data?.items || (Array.isArray(data) ? data : []);
    if (tab === "standings") {
      if (!items.length) return showEmpty(host, { title: "No standings yet" });
      host.innerHTML = `<div class="admin-list"><table style="width:100%;border-collapse:collapse">
        <thead><tr style="text-align:left;border-bottom:1px solid var(--line)">
          <th style="padding:.6rem">#</th><th style="padding:.6rem">Team</th>
          <th style="padding:.6rem">P</th><th style="padding:.6rem">W</th>
          <th style="padding:.6rem">D</th><th style="padding:.6rem">L</th>
          <th style="padding:.6rem">GF</th><th style="padding:.6rem">GA</th>
          <th style="padding:.6rem">Pts</th></tr></thead>
        <tbody>${items.map((s, i) => `<tr style="border-bottom:1px solid var(--line)">
          <td style="padding:.6rem">${i + 1}</td>
          <td style="padding:.6rem">${escapeHtml(s.team_name || s.team || "—")}</td>
          <td style="padding:.6rem">${s.played ?? "—"}</td>
          <td style="padding:.6rem">${s.won ?? "—"}</td>
          <td style="padding:.6rem">${s.drawn ?? "—"}</td>
          <td style="padding:.6rem">${s.lost ?? "—"}</td>
          <td style="padding:.6rem">${s.goals_for ?? "—"}</td>
          <td style="padding:.6rem">${s.goals_against ?? "—"}</td>
          <td style="padding:.6rem"><strong>${s.points ?? "—"}</strong></td>
        </tr>`).join("")}</tbody></table></div>`;
      return;
    }
    if (!items.length) return showEmpty(host, { title: `No ${tab} yet` });
    host.innerHTML = `<div class="grid-cards">${items.map(it => `
      <article class="card" style="padding:1.2rem">
        <h4 style="font-size:1rem">${escapeHtml(it.name || it.title || it.team_name || it.full_name || "—")}</h4>
        <p class="muted" style="font-size:.85rem">${escapeHtml(it.status || it.date || it.role || "")}</p>
      </article>`).join("")}</div>`;
  } catch (err) { showError(host, `Unable to load ${tab}. ` + err.message); }
}

document.addEventListener("DOMContentLoaded", initCompetitionDetail);

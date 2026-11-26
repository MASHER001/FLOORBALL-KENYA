import { api } from "../api.js";
import { escapeHtml, qs, showLoading, showError } from "../ui.js";
import { renderBreadcrumbs } from "../ui/breadcrumbs.js";

export async function initClubDetail() {
  const banner = document.getElementById("banner");
  const body   = document.getElementById("body");
  if (!banner || !body) return;
  const id = qs("id");
  if (!id) return showError(body, "No club specified.");

  showLoading(body, "Loading club…");
  try {
    const [c, teams, players, stats, matches] = await Promise.all([
      api.get(`/teams/${id}`),
      api.get(`/teams/${id}/players`).catch(() => ({ items: [] })),
      api.get(`/teams/${id}/players`).catch(() => ({ items: [] })),
      api.get(`/teams/${id}/statistics`).catch(() => ({})),
      api.get(`/teams/${id}/matches`).catch(() => ({ items: [] }))
    ]);
    document.title = `${c.name} — FloorballKenya`;
    banner.innerHTML = `
      <div id="bc"></div>
      <div style="display:flex;gap:2rem;align-items:center;flex-wrap:wrap">
        <img src="${escapeHtml(c.logo_url || '/assets/placeholder-team.jpg')}" alt=""
             style="width:120px;height:120px;border-radius:16px;object-fit:cover">
        <div><p class="eyebrow">${escapeHtml(c.region || c.county || "")}</p>
          <h1>${escapeHtml(c.name)}</h1></div>
      </div>`;
    renderBreadcrumbs(document.getElementById("bc"), [
      { label: "Home", href: "/index.html" },
      { label: "Clubs", href: "/pages/sports/clubs.html" },
      { label: c.name }
    ]);
    const ti = teams?.items || (Array.isArray(teams) ? teams : []);
    const pi = players?.items || (Array.isArray(players) ? players : []);
    body.innerHTML = `
      <h2 style="margin-bottom:1rem">About</h2>
      <p class="muted">${escapeHtml(c.description || "No description.")}</p>
      <h2 style="margin:2rem 0 1rem">Teams</h2>
      <div class="grid-cards">${ti.length ? ti.map(t => `<div class="card" style="padding:1rem"><h4>${escapeHtml(t.name)}</h4></div>`).join("") : `<p class="muted">None.</p>`}</div>
      <h2 style="margin:2rem 0 1rem">Players</h2>
      <div class="grid-cards">${pi.length ? pi.map(p => `<div class="card" style="padding:1rem"><h4>${escapeHtml(p.full_name || p.name)}</h4></div>`).join("") : `<p class="muted">None.</p>`}</div>`;
  } catch (err) { showError(body, "Club not found. " + err.message); }
}

document.addEventListener("DOMContentLoaded", initClubDetail);

import { api } from "../api.js";
import { escapeHtml, qs, showLoading, showError, showEmpty, formatDate } from "../ui.js";
import { initials } from "../utils.js";
import { matchCard } from "../components/match-card.js";

let TEAM = null;

export async function initTeamDetail() {
  const host = document.getElementById("team-detail");
  if (!host) return;
  const id = qs("id");
  if (!id) return showError(host, "No team specified.");
  showLoading(host, "Loading team…");
  try {
    TEAM = await api.get(`/teams/${encodeURIComponent(id)}`);
    document.title = `${TEAM.name} — FloorballKenya`;
    renderShell();
    switchTab("roster");
  } catch (err) { showError(host, "Unable to load team. " + err.message); }
}

function renderShell() {
  const host = document.getElementById("team-detail");
  const initial = (TEAM.name || "?").charAt(0).toUpperCase();
  host.innerHTML = `
    <div class="page-header"><div class="container">
      <div class="breadcrumbs"><a href="/index.html">Home</a> / <a href="/pages/sports/teams.html">Teams</a> / <span>${escapeHtml(TEAM.name)}</span></div>
      <div style="display:flex;gap:1.5rem;align-items:center;flex-wrap:wrap;margin-top:1rem">
        <div class="entity-logo">${escapeHtml(initial)}</div>
        <div><h1>${escapeHtml(TEAM.name)}</h1><p class="muted">${escapeHtml(TEAM.county || "Kenya")}</p></div>
      </div>
    </div></div>
    <div class="container" style="padding:2rem 0">
      <div class="tabs" id="team-tabs">
        <button class="tab" data-tab="overview">Overview</button>
        <button class="tab" data-tab="roster">Roster</button>
        <button class="tab" data-tab="fixtures">Fixtures</button>
        <button class="tab" data-tab="results">Results</button>
        <button class="tab" data-tab="stats">Statistics</button>
      </div>
      <div id="team-content"></div>
    </div>`;
  document.querySelectorAll("#team-tabs .tab").forEach(btn =>
    btn.addEventListener("click", () => switchTab(btn.dataset.tab)));
}

async function switchTab(tab) {
  document.querySelectorAll("#team-tabs .tab").forEach(btn =>
    btn.classList.toggle("active", btn.dataset.tab === tab));
  const content = document.getElementById("team-content");
  showLoading(content, "Loading…");
  try {
    if (tab === "overview") {
      content.innerHTML = `<div class="card"><div class="card-body">
        <h3 class="card-title">About ${escapeHtml(TEAM.name)}</h3>
        <p>${escapeHtml(TEAM.description || "No description.")}</p></div></div>`;
    } else if (tab === "roster") {
      const roster = await api.get(`/teams/${encodeURIComponent(TEAM.id)}/players`);
      if (!roster.length) return showEmpty(content, { title: "No players yet" });
      content.innerHTML = `<div class="grid-cards">${roster.map(r => {
        const p = r.player || r;
        return `<a class="card" href="/pages/sports/player-detail.html?id=${encodeURIComponent(p.id || r.player_id)}" style="padding:1rem;display:block;text-decoration:none;color:inherit">
          <h4>${escapeHtml(p.full_name || p.name || "Player")}</h4>
          <p class="muted" style="font-size:.85rem">${escapeHtml(p.position || "")}</p></a>`;
      }).join("")}</div>`;
    } else if (tab === "fixtures" || tab === "results") {
      const matches = await api.get(`/teams/${encodeURIComponent(TEAM.id)}/matches`);
      const filter = (m) => m.status === (tab === "fixtures" ? "scheduled" : "completed");
      const list = (matches || []).filter(filter);
      content.innerHTML = list.length
        ? `<div class="grid-cards">${list.map(matchCard).join("")}</div>`
        : `<div class="card" style="padding:2rem;text-align:center"><p class="muted">None yet.</p></div>`;
    } else if (tab === "stats") {
      const stats = await api.get(`/teams/${encodeURIComponent(TEAM.id)}/statistics`);
      content.innerHTML = (stats && stats.length)
        ? `<div class="grid-cards">${stats.map(s => `<div class="card" style="padding:1.2rem">
            <h4>Season ${escapeHtml((s.season_id || "—").slice(0, 8))}</h4>
            <p class="muted">Played ${s.played ?? 0} · Pts ${s.points ?? 0} · GD ${s.goal_difference ?? 0}</p>
          </div>`).join("")}</div>`
        : `<div class="card" style="padding:2rem;text-align:center"><p class="muted">No stats.</p></div>`;
    }
  } catch (err) { showError(content, err.message); }
}

document.addEventListener("DOMContentLoaded", initTeamDetail);

import { api } from "../api.js";
import { escapeHtml, qs, showLoading, showError } from "../ui.js";
import { renderBreadcrumbs } from "../ui/breadcrumbs.js";
import { matchCard } from "../components/match-card.js";

export async function initPlayerDetail() {
  const banner = document.getElementById("banner");
  const body   = document.getElementById("body");
  if (!banner || !body) return;
  const id = qs("id");
  if (!id) return showError(body, "No player specified.");
  showLoading(body, "Loading player…");
  try {
    const [p, stats, matches, comps] = await Promise.all([
      api.player(id),
      api.playerStatistics(id).catch(() => ({})),
      api.playerMatches(id).catch(() => ({ items: [] })),
      api.playerCompetitions(id).catch(() => ({ items: [] }))
    ]);
    document.title = `${p.full_name || p.name} — FloorballKenya`;
    banner.innerHTML = `
      <div id="bc"></div>
      <div style="display:flex;gap:2rem;align-items:center;flex-wrap:wrap">
        <img src="${escapeHtml(p.photo_url || '/assets/placeholder-player.jpg')}" alt=""
             style="width:140px;height:140px;border-radius:50%;object-fit:cover">
        <div><p class="eyebrow">${escapeHtml(p.position || "")} ${p.jersey_number ? "#" + p.jersey_number : ""}</p>
          <h1>${escapeHtml(p.full_name || p.name)}</h1>
          <p class="muted">${escapeHtml(p.club_name || "")}</p></div>
      </div>`;
    renderBreadcrumbs(document.getElementById("bc"), [
      { label: "Home", href: "/index.html" },
      { label: "Players", href: "/pages/sports/players.html" },
      { label: p.full_name || p.name }
    ]);
    const s = stats || {};
    const mi = matches?.items || (Array.isArray(matches) ? matches : []);
    const ci = comps?.items || (Array.isArray(comps) ? comps : []);
    body.innerHTML = `
      <div class="stats-band" style="margin-bottom:3rem">
        <div class="stat"><div class="stat-value">${s.goals ?? p.goals ?? 0}</div><div class="stat-label">Goals</div></div>
        <div class="stat"><div class="stat-value">${s.assists ?? p.assists ?? 0}</div><div class="stat-label">Assists</div></div>
        <div class="stat"><div class="stat-value">${s.matches ?? p.matches ?? 0}</div><div class="stat-label">Matches</div></div>
        <div class="stat"><div class="stat-value">${s.penalties ?? p.penalties ?? 0}</div><div class="stat-label">Penalties</div></div>
      </div>
      <h2 style="margin-bottom:1rem">Biography</h2>
      <p class="muted">${escapeHtml(p.biography || "No biography yet.")}</p>
      <h2 style="margin:2.5rem 0 1rem">Recent matches</h2>
      <div class="grid-cards">${mi.length ? mi.slice(0, 6).map(matchCard).join("") : `<p class="muted">No matches.</p>`}</div>
      <h2 style="margin:2.5rem 0 1rem">Competitions</h2>
      <div class="grid-cards">${ci.length ? ci.map(c => `<div class="card" style="padding:1rem"><strong>${escapeHtml(c.name)}</strong></div>`).join("") : `<p class="muted">None.</p>`}</div>`;
  } catch (err) { showError(body, "Player not found. " + err.message); }
}

document.addEventListener("DOMContentLoaded", initPlayerDetail);

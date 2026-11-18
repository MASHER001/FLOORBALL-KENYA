import { api } from "../api.js";
import { escapeHtml, qs, showLoading, showError, formatDate } from "../ui.js";
import { renderBreadcrumbs } from "../ui/breadcrumbs.js";

export async function initMatchDetail() {
  const wrap = document.getElementById("match-wrap");
  if (!wrap) return;
  const id = qs("id");
  if (!id) return showError(wrap, "No match specified.");
  showLoading(wrap, "Loading match…");
  try {
    const [m, events, statistics, officials] = await Promise.all([
      api.match(id),
      api.matchEvents(id).catch(() => ({ items: [] })),
      api.matchStatistics(id).catch(() => ({})),
      api.matchOfficials(id).catch(() => ({ items: [] }))
    ]);
    document.title = `${m.home_team} vs ${m.away_team} — FloorballKenya`;
    renderBreadcrumbs(document.getElementById("breadcrumbs"), [
      { label: "Home", href: "/index.html" },
      { label: "Matches", href: "/pages/sports/matches.html" },
      { label: `${m.home_team} vs ${m.away_team}` }
    ]);
    const evs = events?.items || (Array.isArray(events) ? events : []);
    const offs = officials?.items || (Array.isArray(officials) ? officials : []);
    wrap.innerHTML = `
      <div class="card" style="padding:2rem;text-align:center">
        <p class="eyebrow">${escapeHtml(m.competition_name || "")} · ${formatDate(m.date)}</p>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;margin:2rem 0;font-size:clamp(1.2rem,3vw,2rem);font-family:var(--font-display)">
          <div style="flex:1;text-align:right">${escapeHtml(m.home_team || "TBD")}</div>
          <div style="padding:.5rem 1.4rem;background:var(--bg);border-radius:12px">${m.home_score ?? 0} – ${m.away_score ?? 0}</div>
          <div style="flex:1;text-align:left">${escapeHtml(m.away_team || "TBD")}</div>
        </div>
        <p class="muted" style="font-size:.9rem">${escapeHtml(m.venue || "Venue TBD")} · ${escapeHtml(m.status || "")}</p>
      </div>
      <div style="display:grid;gap:2rem;grid-template-columns:1fr 1fr;margin-top:2rem" class="desktop-only">
        <div class="card" style="padding:1.5rem"><h3 style="font-size:1.1rem;margin-bottom:.8rem">Match events</h3>
          ${evs.length ? `<ul style="list-style:none;display:grid;gap:.5rem">${evs.map(e => `<li><span class="muted" style="font-size:.85rem">${e.minute}'</span> ${escapeHtml(e.description)}</li>`).join("")}</ul>` : `<p class="muted">No events.</p>`}
        </div>
        <div class="card" style="padding:1.5rem"><h3 style="font-size:1.1rem;margin-bottom:.8rem">Officials</h3>
          ${offs.length ? `<ul style="list-style:none;display:grid;gap:.5rem">${offs.map(o => `<li>${escapeHtml(o.name || o.full_name)} — <span class="muted">${escapeHtml(o.role)}</span></li>`).join("")}</ul>` : `<p class="muted">No officials.</p>`}
        </div>
      </div>`;
  } catch (err) { showError(wrap, "Match not found. " + err.message); }
}

document.addEventListener("DOMContentLoaded", initMatchDetail);

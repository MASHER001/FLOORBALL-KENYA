// js/pages/match-details.js
import API_CONFIG from "../config.js";
import { renderBreadcrumbs } from "../ui/breadcrumbs.js";
import { toast } from "../ui/toast.js";
import { injectChrome } from "../main.js";

injectChrome({ active: "matches" });
const id = new URLSearchParams(location.search).get("id");
const wrap = () => document.getElementById("match-wrap");

document.addEventListener("DOMContentLoaded", async () => {
  try {
    const r = await fetch(`${API_CONFIG.base}/matches/${id}`);
    if (!r.ok) throw new Error();
    const m = await r.json();

    renderBreadcrumbs(document.getElementById("breadcrumbs"), [
      { label: "Home", href: "index.html" },
      { label: "Matches", href: "matches.html" },
      { label: `${m.home_team} vs ${m.away_team}` }
    ]);

    wrap().innerHTML = `
      <div class="card" style="padding:2rem;text-align:center">
        <p class="eyebrow">${m.competition_name || ""} · ${m.date ? new Date(m.date).toLocaleString("en-KE") : ""}</p>
        <div style="display:flex;align-items:center;justify-content:space-between;
                    gap:1rem;margin:2rem 0;font-size:clamp(1.2rem,3vw,2rem);font-family:var(--font-display)">
          <div style="flex:1;text-align:right">${m.home_team || "TBD"}</div>
          <div style="padding:.5rem 1.4rem;background:var(--bg);border-radius:12px">
            ${m.home_score ?? 0} – ${m.away_score ?? 0}
          </div>
          <div style="flex:1;text-align:left">${m.away_team || "TBD"}</div>
        </div>
        <p class="muted" style="font-size:.9rem">${m.venue || "Venue TBD"} · ${m.status || ""}</p>
      </div>
      <div style="display:grid;gap:2rem;grid-template-columns:1fr 1fr;margin-top:2rem" class="desktop-only">
        <div class="card" style="padding:1.5rem">
          <h3 style="font-size:1.1rem;margin-bottom:.8rem">Match events</h3>
          ${(m.events || []).length
            ? `<ul style="list-style:none;display:grid;gap:.5rem">${m.events.map(e =>
              `<li><span class="muted" style="font-size:.85rem">${e.minute}'</span> ${e.description}</li>`).join("")}</ul>`
            : `<p class="muted">No events recorded.</p>`}
        </div>
        <div class="card" style="padding:1.5rem">
          <h3 style="font-size:1.1rem;margin-bottom:.8rem">Officials</h3>
          ${(m.officials || []).length
            ? `<ul style="list-style:none;display:grid;gap:.5rem">${m.officials.map(o =>
              `<li>${o.name} — <span class="muted">${o.role}</span></li>`).join("")}</ul>`
            : `<p class="muted">No officials assigned.</p>`}
        </div>
      </div>`;
  } catch {
    toast("Match not found.", "error");
    wrap().innerHTML = `<p class="muted">Match not found.</p>`;
  }
});
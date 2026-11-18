// js/pages/player-details.js
import API_CONFIG from "../config.js";
import { renderBreadcrumbs } from "../ui/breadcrumbs.js";
import { toast } from "../ui/toast.js";
import { injectChrome } from "../main.js";

injectChrome({ active: "players" });
const id = new URLSearchParams(location.search).get("id");

document.addEventListener("DOMContentLoaded", async () => {
  try {
    const r = await fetch(`${API_CONFIG.base}/players/${id}`);
    if (!r.ok) throw new Error();
    const p = await r.json();

    document.getElementById("banner").innerHTML = `
      <div id="bc"></div>
      <div style="display:flex;gap:2rem;align-items:center;flex-wrap:wrap">
        <img src="${p.photo_url || '/assets/placeholder-player.jpg'}" alt=""
             style="width:140px;height:140px;border-radius:50%;object-fit:cover">
        <div>
          <p class="eyebrow">${p.position || ""} ${p.jersey_number ? "#" + p.jersey_number : ""}</p>
          <h1>${p.full_name || p.name}</h1>
          <p class="muted">${p.club_name || ""}</p>
        </div>
      </div>`;
    renderBreadcrumbs(document.getElementById("bc"), [
      { label: "Home", href: "index.html" },
      { label: "Players", href: "players.html" },
      { label: p.full_name || p.name }
    ]);

    document.getElementById("body").innerHTML = `
      <div class="stats-band" style="margin-bottom:3rem">
        <div class="stat"><div class="stat-value">${p.goals ?? 0}</div><div class="stat-label">Goals</div></div>
        <div class="stat"><div class="stat-value">${p.assists ?? 0}</div><div class="stat-label">Assists</div></div>
        <div class="stat"><div class="stat-value">${p.matches ?? 0}</div><div class="stat-label">Matches</div></div>
        <div class="stat"><div class="stat-value">${p.penalties ?? 0}</div><div class="stat-label">Penalties</div></div>
      </div>
      <h2 style="margin-bottom:1rem">Biography</h2>
      <p class="muted">${p.biography || "No biography yet."}</p>`;
  } catch {
    toast("Player not found.", "error");
  }
});
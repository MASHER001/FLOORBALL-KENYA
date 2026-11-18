// js/pages/standings.js
import API_CONFIG from "../config.js";
import { toast } from "../ui/toast.js";
import { injectChrome } from "../main.js";

injectChrome({ active: "competitions" });

async function loadCompetitions() {
  try {
    const r = await fetch(`${API_CONFIG.base}/competitions?page_size=100`);
    const { items = [] } = await r.json();
    const picker = document.getElementById("competition-picker");
    picker.innerHTML = `
      <select id="comp-select" style="padding:.7rem 1rem;border-radius:10px;
        border:1px solid var(--line);background:var(--bg-2);color:var(--fg);min-width:280px">
        ${items.map(c => `<option value="${c.id}">${c.name}</option>`).join("")}
      </select>`;
    picker.querySelector("#comp-select").addEventListener("change", (e) => loadTable(e.target.value));
    if (items[0]) loadTable(items[0].id);
  } catch {
    toast("Could not load competitions.", "error");
  }
}

async function loadTable(competitionId) {
  const host = document.getElementById("standings-host");
  host.innerHTML = `<div class="skeleton" style="height:300px"></div>`;
  try {
    const r = await fetch(`${API_CONFIG.base}/competitions/${competitionId}/standings`);
    const data = await r.json();
    const rows = data.items || data || [];
    host.innerHTML = rows.length
      ? `<table style="width:100%;border-collapse:collapse">
          <thead><tr style="text-align:left;border-bottom:1px solid var(--line)">
            <th style="padding:.6rem">#</th><th style="padding:.6rem">Team</th>
            <th style="padding:.6rem">P</th><th style="padding:.6rem">W</th>
            <th style="padding:.6rem">D</th><th style="padding:.6rem">L</th>
            <th style="padding:.6rem">GF</th><th style="padding:.6rem">GA</th>
            <th style="padding:.6rem">Pts</th>
          </tr></thead>
          <tbody>${rows.map((s, i) => `
            <tr style="border-bottom:1px solid var(--line)">
              <td style="padding:.6rem">${i + 1}</td>
              <td style="padding:.6rem">${s.team_name}</td>
              <td style="padding:.6rem">${s.played ?? 0}</td>
              <td style="padding:.6rem">${s.won ?? 0}</td>
              <td style="padding:.6rem">${s.drawn ?? 0}</td>
              <td style="padding:.6rem">${s.lost ?? 0}</td>
              <td style="padding:.6rem">${s.goals_for ?? 0}</td>
              <td style="padding:.6rem">${s.goals_against ?? 0}</td>
              <td style="padding:.6rem"><strong>${s.points ?? 0}</strong></td>
            </tr>`).join("")}</tbody></table>`
      : `<p class="muted">No standings yet.</p>`;
  } catch {
    host.innerHTML = `<p class="muted">Failed to load standings.</p>`;
  }
}

document.addEventListener("DOMContentLoaded", loadCompetitions);
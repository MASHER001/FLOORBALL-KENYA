// js/pages/player-dashboard.js
import API_CONFIG from "../config.js";
import { requireAuth, authHeaders, getUser } from "../ui/auth.js";
import { toast } from "../ui/toast.js";
import { injectChrome } from "../main.js";

injectChrome({ active: "" });

const tabs = [
  { key: "profile", label: "Profile" },
  { key: "matches", label: "Matches" },
  { key: "stats", label: "Statistics" },
  { key: "notifications", label: "Notifications" }
];

async function renderProfile(body, me) {
  body.innerHTML = `
    <form id="profile-form" class="card" style="padding:2rem;max-width:600px;display:grid;gap:1rem">
      <h2 style="font-size:1.3rem">Profile</h2>
      <label><span class="muted">Full name</span>
        <input name="full_name" value="${me.full_name || ""}" style="padding:.75rem;border-radius:8px;border:1px solid var(--line);background:var(--bg-2);color:var(--fg)">
      </label>
      <label><span class="muted">Position</span>
        <select name="position" style="padding:.75rem;border-radius:8px;border:1px solid var(--line);background:var(--bg-2);color:var(--fg)">
          ${["goalkeeper","defender","forward"].map(p =>
            `<option value="${p}" ${me.position === p ? "selected" : ""}>${p}</option>`).join("")}
        </select>
      </label>
      <label><span class="muted">Jersey number</span>
        <input name="jersey_number" type="number" value="${me.jersey_number ?? ""}" style="padding:.75rem;border-radius:8px;border:1px solid var(--line);background:var(--bg-2);color:var(--fg)">
      </label>
      <label><span class="muted">Biography</span>
        <textarea name="biography" rows="4" style="padding:.75rem;border-radius:8px;border:1px solid var(--line);background:var(--bg-2);color:var(--fg)">${me.biography || ""}</textarea>
      </label>
      <button class="btn btn-primary magnetic" type="submit">Save changes</button>
    </form>`;

  body.querySelector("#profile-form").onsubmit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    try {
      const r = await fetch(`${API_CONFIG.base}/players/me`, {
        method: "PUT", headers: authHeaders(), body: JSON.stringify(data)
      });
      if (!r.ok) throw new Error();
      toast("Profile saved.");
    } catch { toast("Save failed.", "error"); }
  };
}

async function renderMatches(body) {
  body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
  try {
    const r = await fetch(`${API_CONFIG.base}/players/me/matches`, { headers: authHeaders() });
    const { items = [] } = await r.json();
    body.innerHTML = items.length
      ? `<div class="grid-cards">${items.map(m => `
          <div class="card" style="padding:1.2rem">
            <p class="muted" style="font-size:.8rem">${m.date || ""}</p>
            <h4>${m.home_team} vs ${m.away_team}</h4>
            <p class="muted" style="font-size:.85rem">${m.status || ""}</p>
          </div>`).join("")}</div>`
      : `<p class="muted">No upcoming matches.</p>`;
  } catch { body.innerHTML = `<p class="muted">Could not load matches.</p>`; }
}

async function renderStats(body) {
  body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
  try {
    const r = await fetch(`${API_CONFIG.base}/players/me/stats`, { headers: authHeaders() });
    const s = await r.json();
    body.innerHTML = `
      <div class="stats-band">
        <div class="stat"><div class="stat-value">${s.matches ?? 0}</div><div class="stat-label">Matches</div></div>
        <div class="stat"><div class="stat-value">${s.goals ?? 0}</div><div class="stat-label">Goals</div></div>
        <div class="stat"><div class="stat-value">${s.assists ?? 0}</div><div class="stat-label">Assists</div></div>
        <div class="stat"><div class="stat-value">${s.penalties ?? 0}</div><div class="stat-label">Penalties</div></div>
      </div>`;
  } catch { body.innerHTML = `<p class="muted">Could not load stats.</p>`; }
}

async function renderNotifications(body) {
  body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
  try {
    const r = await fetch(`${API_CONFIG.base}/notifications`, { headers: authHeaders() });
    const { items = [] } = await r.json();
    body.innerHTML = items.length
      ? `<ul style="list-style:none;display:grid;gap:.8rem">${items.map(n =>
          `<li class="card" style="padding:1rem">
            <strong>${n.title}</strong>
            <p class="muted" style="font-size:.85rem">${n.body || ""}</p>
          </li>`).join("")}</ul>`
      : `<p class="muted">No notifications.</p>`;
  } catch { body.innerHTML = `<p class="muted">Could not load notifications.</p>`; }
}

const renderers = { profile: renderProfile, matches: renderMatches, stats: renderStats, notifications: renderNotifications };

document.addEventListener("DOMContentLoaded", async () => {
  const me = await requireAuth();
  if (!me) return;
  document.getElementById("dash-sub").textContent = me.email;

  const tabsHost = document.getElementById("dash-tabs");
  const body = document.getElementById("dash-body");

  tabs.forEach(t => {
    const b = document.createElement("button");
    b.className = "btn btn-ghost"; b.textContent = t.label; b.dataset.k = t.key;
    b.onclick = () => {
      tabsHost.querySelectorAll("button").forEach(x => x.classList.toggle("btn-primary", x === b));
      renderers[t.key](body, me);
    };
    tabsHost.appendChild(b);
  });
  tabsHost.firstChild.classList.add("btn-primary");
  renderProfile(body, me);
});
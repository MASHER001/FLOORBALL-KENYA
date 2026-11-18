// js/pages/club-dashboard.js
import API_CONFIG from "../config.js";
import { requireRole, authHeaders } from "../ui/auth.js";
import { toast } from "../ui/toast.js";
import { injectChrome } from "../main.js";

injectChrome({ active: "" });

const tabs = [
  { key: "club", label: "Club info" },
  { key: "players", label: "Players" },
  { key: "teams", label: "Teams" },
  { key: "competitions", label: "Competitions" },
  { key: "fixtures", label: "Fixtures" },
  { key: "complaints", label: "Complaints" }
];

async function get(path) {
  const r = await fetch(`${API_CONFIG.base}${path}`, { headers: authHeaders() });
  if (!r.ok) throw new Error();
  return r.json();
}

const renderers = {
  async club(body) {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const c = await get("/clubs/me");
      body.innerHTML = `
        <form id="club-form" class="card" style="padding:2rem;max-width:600px;display:grid;gap:1rem">
          <h2 style="font-size:1.3rem">Club info</h2>
          <label><span class="muted">Name</span>
            <input name="name" value="${c.name || ""}" style="padding:.75rem;border-radius:8px;border:1px solid var(--line);background:var(--bg-2);color:var(--fg)"></label>
          <label><span class="muted">Region</span>
            <input name="region" value="${c.region || ""}" style="padding:.75rem;border-radius:8px;border:1px solid var(--line);background:var(--bg-2);color:var(--fg)"></label>
          <label><span class="muted">Description</span>
            <textarea name="description" rows="4" style="padding:.75rem;border-radius:8px;border:1px solid var(--line);background:var(--bg-2);color:var(--fg)">${c.description || ""}</textarea></label>
          <button class="btn btn-primary magnetic" type="submit">Save</button>
        </form>`;
      body.querySelector("#club-form").onsubmit = async (e) => {
        e.preventDefault();
        try {
          await fetch(`${API_CONFIG.base}/clubs/me`, { method: "PUT", headers: authHeaders(),
            body: JSON.stringify(Object.fromEntries(new FormData(e.target))) });
          toast("Club updated.");
        } catch { toast("Save failed.", "error"); }
      };
    } catch { body.innerHTML = `<p class="muted">Could not load club.</p>`; }
  },
  async players(body) {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const { items = [] } = await get("/clubs/me/players");
      body.innerHTML = `<div class="grid-cards">${items.map(p => `
        <div class="card" style="padding:1rem">
          <h4>${p.full_name}</h4>
          <p class="muted" style="font-size:.85rem">${p.position || ""} ${p.jersey_number ? "#" + p.jersey_number : ""}</p>
        </div>`).join("")}</div>
        <button class="btn btn-primary magnetic" id="add-player" style="margin-top:1rem">+ Add player</button>`;
      body.querySelector("#add-player").onclick = () =>
        toast("Player registration form coming soon.", "info");
    } catch { body.innerHTML = `<p class="muted">Could not load players.</p>`; }
  },
  async teams(body) {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const { items = [] } = await get("/clubs/me/teams");
      body.innerHTML = items.length
        ? `<div class="grid-cards">${items.map(t => `
            <div class="card" style="padding:1.2rem">
              <h4>${t.name}</h4>
              <p class="muted" style="font-size:.85rem">${t.category || ""}</p>
            </div>`).join("")}</div>`
        : `<p class="muted">No teams yet.</p>`;
    } catch { body.innerHTML = `<p class="muted">Could not load teams.</p>`; }
  },
  async competitions(body) {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const { items = [] } = await get("/clubs/me/competitions");
      body.innerHTML = items.length
        ? `<div class="grid-cards">${items.map(c => `
            <div class="card" style="padding:1.2rem"><h4>${c.name}</h4>
              <p class="muted" style="font-size:.85rem">${c.status || ""}</p></div>`).join("")}</div>`
        : `<p class="muted">Not registered for any competitions.</p>
           <button class="btn btn-primary magnetic" style="margin-top:1rem">Register interest</button>`;
    } catch { body.innerHTML = `<p class="muted">Could not load competitions.</p>`; }
  },
  async fixtures(body) {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const { items = [] } = await get("/clubs/me/fixtures");
      body.innerHTML = items.length
        ? `<div class="grid-cards">${items.map(m => `
            <div class="card" style="padding:1.2rem">
              <p class="muted" style="font-size:.8rem">${m.date || ""}</p>
              <h4>${m.home_team} vs ${m.away_team}</h4>
              <p class="muted" style="font-size:.85rem">${m.status || ""}</p>
            </div>`).join("")}</div>`
        : `<p class="muted">No fixtures yet.</p>`;
    } catch { body.innerHTML = `<p class="muted">Could not load fixtures.</p>`; }
  },
  async complaints(body) {
    body.innerHTML = `
      <form id="complaint-form" class="card" style="padding:2rem;max-width:600px;display:grid;gap:1rem">
        <h2 style="font-size:1.3rem">Submit a complaint</h2>
        <label><span class="muted">Subject</span>
          <input name="subject" required style="padding:.75rem;border-radius:8px;border:1px solid var(--line);background:var(--bg-2);color:var(--fg)"></label>
        <label><span class="muted">Details</span>
          <textarea name="details" rows="5" required style="padding:.75rem;border-radius:8px;border:1px solid var(--line);background:var(--bg-2);color:var(--fg)"></textarea></label>
        <button class="btn btn-primary magnetic" type="submit">Send</button>
      </form>`;
    body.querySelector("#complaint-form").onsubmit = async (e) => {
      e.preventDefault();
      try {
        await fetch(`${API_CONFIG.base}/complaints`, { method: "POST", headers: authHeaders(),
          body: JSON.stringify(Object.fromEntries(new FormData(e.target))) });
        toast("Complaint submitted."); e.target.reset();
      } catch { toast("Could not submit.", "error"); }
    };
  }
};

document.addEventListener("DOMContentLoaded", async () => {
  const me = await requireRole(["club_manager", "admin", "super_admin"], "club-dashboard.html");
  if (!me) return;
  document.getElementById("dash-sub").textContent = me.email;

  const tabsHost = document.getElementById("dash-tabs");
  const body = document.getElementById("dash-body");
  tabs.forEach(t => {
    const b = document.createElement("button");
    b.className = "btn btn-ghost"; b.textContent = t.label;
    b.onclick = () => {
      tabsHost.querySelectorAll("button").forEach(x => x.classList.toggle("btn-primary", x === b));
      renderers[t.key](body);
    };
    tabsHost.appendChild(b);
  });
  tabsHost.firstChild.classList.add("btn-primary");
  renderers.club(body);
});
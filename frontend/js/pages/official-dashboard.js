// js/pages/official-dashboard.js
import API_CONFIG from "../config.js";
import { requireRole, authHeaders } from "../ui/auth.js";
import { toast } from "../ui/toast.js";
import { injectChrome } from "../main.js";

injectChrome({ active: "" });

const tabs = [
  { key: "profile", label: "Profile" },
  { key: "upcoming", label: "Upcoming matches" },
  { key: "previous", label: "Previous assignments" },
  { key: "reports", label: "Match reports" },
  { key: "availability", label: "Availability" }
];

async function get(path) {
  const r = await fetch(`${API_CONFIG.base}${path}`, { headers: authHeaders() });
  if (!r.ok) throw new Error();
  return r.json();
}

const renderers = {
  async profile(body) {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const o = await get("/officials/me");
      body.innerHTML = `
        <form class="card" style="padding:2rem;max-width:600px;display:grid;gap:1rem" id="official-form">
          <h2 style="font-size:1.3rem">Profile</h2>
          <label><span class="muted">Full name</span>
            <input name="full_name" value="${o.full_name || ""}" style="padding:.75rem;border-radius:8px;border:1px solid var(--line);background:var(--bg-2);color:var(--fg)"></label>
          <label><span class="muted">Qualification</span>
            <input name="qualification" value="${o.qualification || ""}" style="padding:.75rem;border-radius:8px;border:1px solid var(--line);background:var(--bg-2);color:var(--fg)"></label>
          <button class="btn btn-primary magnetic" type="submit">Save</button>
        </form>`;
      body.querySelector("#official-form").onsubmit = async (e) => {
        e.preventDefault();
        try {
          await fetch(`${API_CONFIG.base}/officials/me`, { method: "PUT", headers: authHeaders(),
            body: JSON.stringify(Object.fromEntries(new FormData(e.target))) });
          toast("Profile updated.");
        } catch { toast("Save failed.", "error"); }
      };
    } catch { body.innerHTML = `<p class="muted">Could not load profile.</p>`; }
  },
  async upcoming(body) {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const { items = [] } = await get("/officials/me/matches?status=upcoming");
      body.innerHTML = items.length
        ? `<div class="grid-cards">${items.map(m => `
            <div class="card" style="padding:1.2rem">
              <p class="muted" style="font-size:.8rem">${m.date || ""} · ${m.venue || ""}</p>
              <h4>${m.home_team} vs ${m.away_team}</h4>
              <p class="muted" style="font-size:.85rem">${m.role || "Referee"}</p>
            </div>`).join("")}</div>`
        : `<p class="muted">No upcoming assignments.</p>`;
    } catch { body.innerHTML = `<p class="muted">Could not load assignments.</p>`; }
  },
  async previous(body) {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const { items = [] } = await get("/officials/me/matches?status=completed");
      body.innerHTML = items.length
        ? `<div class="grid-cards">${items.map(m => `
            <div class="card" style="padding:1.2rem">
              <p class="muted" style="font-size:.8rem">${m.date || ""}</p>
              <h4>${m.home_team} ${m.home_score ?? 0} – ${m.away_score ?? 0} ${m.away_team}</h4>
              <p class="muted" style="font-size:.85rem">${m.role || "Referee"}</p>
            </div>`).join("")}</div>`
        : `<p class="muted">No previous assignments.</p>`;
    } catch { body.innerHTML = `<p class="muted">Could not load history.</p>`; }
  },
  async reports(body) {
    body.innerHTML = `
      <form class="card" style="padding:2rem;max-width:600px;display:grid;gap:1rem" id="report-form">
        <h2 style="font-size:1.3rem">Submit match report</h2>
        <label><span class="muted">Match ID</span>
          <input name="match_id" required style="padding:.75rem;border-radius:8px;border:1px solid var(--line);background:var(--bg-2);color:var(--fg)"></label>
        <label><span class="muted">Report</span>
          <textarea name="report" rows="6" required style="padding:.75rem;border-radius:8px;border:1px solid var(--line);background:var(--bg-2);color:var(--fg)"></textarea></label>
        <button class="btn btn-primary magnetic" type="submit">Submit report</button>
      </form>`;
    body.querySelector("#report-form").onsubmit = async (e) => {
      e.preventDefault();
      try {
        await fetch(`${API_CONFIG.base}/match-reports`, { method: "POST", headers: authHeaders(),
          body: JSON.stringify(Object.fromEntries(new FormData(e.target))) });
        toast("Report submitted."); e.target.reset();
      } catch { toast("Submit failed.", "error"); }
    };
  },
  async availability(body) {
    body.innerHTML = `
      <div class="card" style="padding:2rem;max-width:600px">
        <h2 style="font-size:1.3rem;margin-bottom:1rem">Availability</h2>
        <p class="muted">Let competition organisers know when you're available.</p>
        <div style="display:flex;gap:.6rem;margin-top:1.2rem;flex-wrap:wrap">
          <button class="btn btn-primary magnetic" data-avail="available">Available</button>
          <button class="btn btn-ghost magnetic" data-avail="unavailable">Unavailable</button>
        </div>
      </div>`;
    body.querySelectorAll("[data-avail]").forEach(btn => {
      btn.onclick = async () => {
        try {
          await fetch(`${API_CONFIG.base}/officials/me/availability`, {
            method: "PUT", headers: authHeaders(),
            body: JSON.stringify({ status: btn.dataset.avail })
          });
          toast(`Marked as ${btn.dataset.avail}.`);
        } catch { toast("Update failed.", "error"); }
      };
    });
  }
};

document.addEventListener("DOMContentLoaded", async () => {
  const me = await requireRole(["official", "admin", "super_admin"], "official-dashboard.html");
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
  renderers.profile(body);
});
// js/pages/admin-dashboard.js
import API_CONFIG from "../config.js";
import { requireRole, authHeaders } from "../ui/auth.js";
import { toast, openModal } from "../ui/toast.js";
import { injectChrome } from "../main.js";

injectChrome({ active: "" });

const tabs = [
  { key: "overview", label: "Overview" },
  { key: "users", label: "Users" },
  { key: "clubs", label: "Clubs" },
  { key: "players", label: "Players" },
  { key: "competitions", label: "Competitions" },
  { key: "fixtures", label: "Fixtures" },
  { key: "standings", label: "Standings" },
  { key: "officials", label: "Officials" },
  { key: "vendors", label: "Vendors" },
  { key: "orders", label: "Orders" },
  { key: "sponsors", label: "Sponsors" },
  { key: "complaints", label: "Complaints" },
  { key: "settings", label: "Settings" }
];

async function get(path) {
  const r = await fetch(`${API_CONFIG.base}${path}`, { headers: authHeaders() });
  if (!r.ok) throw new Error();
  return r.json();
}

function table(rows, cols, editSection) {
  if (!rows.length) return `<p class="muted" style="padding:1rem">No records yet.</p>`;
  return `
    <div class="admin-list"><table style="width:100%;border-collapse:collapse">
      <thead><tr style="text-align:left;border-bottom:1px solid var(--line)">
        ${cols.map(c => `<th style="padding:.6rem">${c.label}</th>`).join("")}
        <th style="padding:.6rem">actions</th>
      </tr></thead>
      <tbody>${rows.map(r => `
        <tr style="border-bottom:1px solid var(--line)">
          ${cols.map(c => `<td style="padding:.6rem">${r[c.key] ?? "—"}</td>`).join("")}
          <td style="padding:.6rem;display:flex;gap:.4rem">
            ${editSection ? `<button class="btn btn-ghost" data-edit="${editSection}" data-id="${r.id}"
              style="padding:.3rem .7rem;font-size:.75rem">Edit</button>` : ""}
            ${editSection ? `<button class="btn btn-ghost" data-del="${editSection}" data-id="${r.id}"
              style="padding:.3rem .7rem;font-size:.75rem;color:var(--accent-2)">Delete</button>` : ""}
          </td>
        </tr>`).join("")}</tbody>
    </table></div>
    ${editSection ? `<button class="btn btn-primary magnetic" data-new="${editSection}"
      style="margin-top:1rem">+ New</button>` : ""}`;
}

async function bindActions(body, section) {
  body.querySelectorAll("[data-edit]").forEach(b => {
    b.onclick = async () => {
      try {
        const r = await get(`/${section}/${b.dataset.id}`);
        showEditor(section, r);
      } catch { toast("Could not load record.", "error"); }
    };
  });
  body.querySelectorAll("[data-del]").forEach(b => {
    b.onclick = async () => {
      if (!confirm("Delete this record?")) return;
      try {
        await fetch(`${API_CONFIG.base}/${section}/${b.dataset.id}`, {
          method: "DELETE", headers: authHeaders()
        });
        toast("Deleted."); renderers[tabs.find(t => t.key === section)?.key]?.(body);
      } catch { toast("Delete failed.", "error"); }
    };
  });
  body.querySelectorAll("[data-new]").forEach(b => {
    b.onclick = () => showEditor(section, {});
  });
}

function showEditor(section, row) {
  const keys = Object.keys(row).filter(k => k !== "id" && k !== "created_at" && k !== "updated_at");
  const close = openModal(`
    <h3 style="margin-bottom:1rem">${row.id ? "Edit" : "New"} ${section}</h3>
    <form id="admin-editor" style="display:grid;gap:.8rem">
      ${keys.map(k => `
        <label style="display:grid;gap:.3rem;font-size:.85rem">
          <span class="muted">${k}</span>
          <input name="${k}" value="${row[k] ?? ""}"
                 style="padding:.6rem;border-radius:8px;background:var(--bg);border:1px solid var(--line);color:var(--fg)">
        </label>`).join("")}
      <div style="display:flex;justify-content:flex-end;gap:.6rem;margin-top:1rem">
        <button type="button" class="btn btn-ghost" id="cancel-edit">Cancel</button>
        <button type="submit" class="btn btn-primary">Save</button>
      </div>
    </form>`);
  document.getElementById("cancel-edit").onclick = close;
  document.getElementById("admin-editor").onsubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch(`${API_CONFIG.base}/${section}${row.id ? "/" + row.id : ""}`, {
        method: row.id ? "PUT" : "POST",
        headers: authHeaders(),
        body: JSON.stringify(Object.fromEntries(new FormData(e.target)))
      });
      toast("Saved."); close();
    } catch { toast("Save failed.", "error"); }
  };
}

const renderers = {
  async overview(body) {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const s = await get("/admin/stats");
      body.innerHTML = `
        <div class="stats-band">
          <div class="stat"><div class="stat-value">${s.users ?? 0}</div><div class="stat-label">Users</div></div>
          <div class="stat"><div class="stat-value">${s.clubs ?? 0}</div><div class="stat-label">Clubs</div></div>
          <div class="stat"><div class="stat-value">${s.players ?? 0}</div><div class="stat-label">Players</div></div>
          <div class="stat"><div class="stat-value">${s.competitions ?? 0}</div><div class="stat-label">Competitions</div></div>
          <div class="stat"><div class="stat-value">${s.matches ?? 0}</div><div class="stat-label">Matches</div></div>
          <div class="stat"><div class="stat-value">${s.products ?? 0}</div><div class="stat-label">Products</div></div>
        </div>`;
    } catch { body.innerHTML = `<p class="muted">Could not load stats.</p>`; }
  },
  users: async (body) => {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const { items = [] } = await get("/admin/users");
      body.innerHTML = table(items, [
        { key: "full_name", label: "Name" },
        { key: "email", label: "Email" },
        { key: "role", label: "Role" }
      ], "users");
      bindActions(body, "users");
    } catch { body.innerHTML = `<p class="muted">Could not load users.</p>`; }
  },
  clubs: async (body) => {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const { items = [] } = await get("/admin/clubs");
      body.innerHTML = table(items, [
        { key: "name", label: "Name" },
        { key: "region", label: "Region" }
      ], "clubs");
      bindActions(body, "clubs");
    } catch { body.innerHTML = `<p class="muted">Could not load clubs.</p>`; }
  },
  players: async (body) => {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const { items = [] } = await get("/admin/players");
      body.innerHTML = table(items, [
        { key: "full_name", label: "Name" },
        { key: "position", label: "Position" },
        { key: "club_name", label: "Club" }
      ], "players");
      bindActions(body, "players");
    } catch { body.innerHTML = `<p class="muted">Could not load players.</p>`; }
  },
  competitions: async (body) => {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const { items = [] } = await get("/admin/competitions");
      body.innerHTML = table(items, [
        { key: "name", label: "Name" },
        { key: "season", label: "Season" },
        { key: "status", label: "Status" }
      ], "competitions");
      bindActions(body, "competitions");
    } catch { body.innerHTML = `<p class="muted">Could not load competitions.</p>`; }
  },
  fixtures: async (body) => {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const { items = [] } = await get("/admin/matches");
      body.innerHTML = table(items, [
        { key: "home_team", label: "Home" },
        { key: "away_team", label: "Away" },
        { key: "date", label: "Date" },
        { key: "status", label: "Status" }
      ], "matches");
      bindActions(body, "matches");
    } catch { body.innerHTML = `<p class="muted">Could not load fixtures.</p>`; }
  },
  standings: async (body) => {
    body.innerHTML = `<p class="muted">Select a competition from the Standings page to view tables.</p>
      <a class="btn btn-primary magnetic" href="standings.html" style="margin-top:1rem">Open standings</a>`;
  },
  officials: async (body) => {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const { items = [] } = await get("/admin/officials");
      body.innerHTML = table(items, [
        { key: "full_name", label: "Name" },
        { key: "role", label: "Role" },
        { key: "region", label: "Region" }
      ], "officials");
      bindActions(body, "officials");
    } catch { body.innerHTML = `<p class="muted">Could not load officials.</p>`; }
  },
  vendors: async (body) => {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const { items = [] } = await get("/admin/vendors");
      body.innerHTML = table(items, [
        { key: "name", label: "Store" },
        { key: "email", label: "Email" },
        { key: "status", label: "Status" }
      ], "vendors");
      bindActions(body, "vendors");
    } catch { body.innerHTML = `<p class="muted">Could not load vendors.</p>`; }
  },
  orders: async (body) => {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const { items = [] } = await get("/admin/orders");
      body.innerHTML = table(items, [
        { key: "id", label: "Order" },
        { key: "customer_name", label: "Customer" },
        { key: "total", label: "Total" },
        { key: "status", label: "Status" }
      ], null);
    } catch { body.innerHTML = `<p class="muted">Could not load orders.</p>`; }
  },
  sponsors: async (body) => {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const { items = [] } = await get("/admin/sponsors");
      body.innerHTML = table(items, [
        { key: "name", label: "Sponsor" },
        { key: "tier", label: "Tier" },
        { key: "status", label: "Status" }
      ], "sponsors");
      bindActions(body, "sponsors");
    } catch { body.innerHTML = `<p class="muted">Could not load sponsors.</p>`; }
  },
  complaints: async (body) => {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const { items = [] } = await get("/admin/complaints");
      body.innerHTML = table(items, [
        { key: "subject", label: "Subject" },
        { key: "status", label: "Status" },
        { key: "created_at", label: "Date" }
      ], null);
    } catch { body.innerHTML = `<p class="muted">Could not load complaints.</p>`; }
  },
  settings: async (body) => {
    body.innerHTML = `
      <form class="card" style="padding:2rem;max-width:600px;display:grid;gap:1rem" id="settings-form">
        <h2 style="font-size:1.3rem">Platform settings</h2>
        <label><span class="muted">Site name</span>
          <input name="site_name" value="FloorballKenya" style="padding:.75rem;border-radius:8px;border:1px solid var(--line);background:var(--bg-2);color:var(--fg)"></label>
        <label><span class="muted">Contact email</span>
          <input name="contact_email" type="email" value="hello@floorballkenya.com" style="padding:.75rem;border-radius:8px;border:1px solid var(--line);background:var(--bg-2);color:var(--fg)"></label>
        <label><span class="muted">Commission rate (%)</span>
          <input name="commission_rate" type="number" value="10" style="padding:.75rem;border-radius:8px;border:1px solid var(--line);background:var(--bg-2);color:var(--fg)"></label>
        <button class="btn btn-primary magnetic" type="submit">Save settings</button>
      </form>`;
    body.querySelector("#settings-form").onsubmit = async (e) => {
      e.preventDefault();
      try {
        await fetch(`${API_CONFIG.base}/admin/settings`, {
          method: "PUT", headers: authHeaders(),
          body: JSON.stringify(Object.fromEntries(new FormData(e.target)))
        });
        toast("Settings saved.");
      } catch { toast("Save failed.", "error"); }
    };
  }
};

document.addEventListener("DOMContentLoaded", async () => {
  const me = await requireRole(["admin", "super_admin"], "admin-dashboard.html");
  if (!me) return;
  document.getElementById("dash-sub").textContent = me.email;

  const tabsHost = document.getElementById("dash-tabs");
  const body = document.getElementById("dash-body");
  tabs.forEach(t => {
    const b = document.createElement("button");
    b.className = "btn btn-ghost"; b.textContent = t.label;
    b.onclick = () => {
      tabsHost.querySelectorAll("button").forEach(x => x.classList.toggle("btn-primary", x === b));
      renderers[t.key]?.(body);
    };
    tabsHost.appendChild(b);
  });
  tabsHost.firstChild.classList.add("btn-primary");
  renderers.overview(body);
});
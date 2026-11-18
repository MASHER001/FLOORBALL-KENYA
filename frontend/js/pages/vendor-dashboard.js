// js/pages/vendor-dashboard.js
import API_CONFIG from "../config.js";
import { requireRole, authHeaders } from "../ui/auth.js";
import { toast } from "../ui/toast.js";
import { injectChrome } from "../main.js";

injectChrome({ active: "" });

const tabs = [
  { key: "store", label: "Store profile" },
  { key: "products", label: "Products" },
  { key: "orders", label: "Orders" },
  { key: "revenue", label: "Revenue" }
];

async function get(path) {
  const r = await fetch(`${API_CONFIG.base}${path}`, { headers: authHeaders() });
  if (!r.ok) throw new Error();
  return r.json();
}

const renderers = {
  async store(body) {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const v = await get("/vendors/me");
      body.innerHTML = `
        <form class="card" style="padding:2rem;max-width:600px;display:grid;gap:1rem" id="store-form">
          <h2 style="font-size:1.3rem">Store profile</h2>
          <label><span class="muted">Store name</span>
            <input name="name" value="${v.name || ""}" style="padding:.75rem;border-radius:8px;border:1px solid var(--line);background:var(--bg-2);color:var(--fg)"></label>
          <label><span class="muted">Description</span>
            <textarea name="description" rows="4" style="padding:.75rem;border-radius:8px;border:1px solid var(--line);background:var(--bg-2);color:var(--fg)">${v.description || ""}</textarea></label>
          <button class="btn btn-primary magnetic" type="submit">Save</button>
        </form>`;
      body.querySelector("#store-form").onsubmit = async (e) => {
        e.preventDefault();
        try {
          await fetch(`${API_CONFIG.base}/vendors/me`, { method: "PUT", headers: authHeaders(),
            body: JSON.stringify(Object.fromEntries(new FormData(e.target))) });
          toast("Store updated.");
        } catch { toast("Save failed.", "error"); }
      };
    } catch { body.innerHTML = `<p class="muted">Could not load store.</p>`; }
  },
  async products(body) {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const { items = [] } = await get("/vendors/me/products");
      body.innerHTML = `
        <div class="admin-list"><table style="width:100%;border-collapse:collapse">
          <thead><tr style="text-align:left;border-bottom:1px solid var(--line)">
            <th style="padding:.6rem">Name</th><th style="padding:.6rem">Price</th>
            <th style="padding:.6rem">Stock</th><th style="padding:.6rem">Actions</th>
          </tr></thead>
          <tbody>${items.map(p => `
            <tr style="border-bottom:1px solid var(--line)">
              <td style="padding:.6rem">${p.name}</td>
              <td style="padding:.6rem">${p.currency || "KES"} ${p.price}</td>
              <td style="padding:.6rem">${p.stock ?? "—"}</td>
              <td style="padding:.6rem"><button class="btn btn-ghost" style="padding:.3rem .7rem;font-size:.75rem">Edit</button></td>
            </tr>`).join("")}</tbody></table></div>
        <button class="btn btn-primary magnetic" style="margin-top:1rem">+ Add product</button>`;
    } catch { body.innerHTML = `<p class="muted">Could not load products.</p>`; }
  },
  async orders(body) {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const { items = [] } = await get("/vendors/me/orders");
      body.innerHTML = items.length
        ? `<div class="grid-cards">${items.map(o => `
            <div class="card" style="padding:1.2rem">
              <p class="muted" style="font-size:.8rem">#${o.id}</p>
              <h4>${o.customer_name || "Customer"}</h4>
              <p class="muted" style="font-size:.85rem">${o.status || ""} · ${o.total || ""}</p>
            </div>`).join("")}</div>`
        : `<p class="muted">No orders yet.</p>`;
    } catch { body.innerHTML = `<p class="muted">Could not load orders.</p>`; }
  },
  async revenue(body) {
    body.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
    try {
      const s = await get("/vendors/me/revenue");
      body.innerHTML = `
        <div class="stats-band">
          <div class="stat"><div class="stat-value">${s.total_sales ?? 0}</div><div class="stat-label">Total sales</div></div>
          <div class="stat"><div class="stat-value">${s.orders ?? 0}</div><div class="stat-label">Orders</div></div>
          <div class="stat"><div class="stat-value">${s.commission ?? 0}</div><div class="stat-label">Commission</div></div>
          <div class="stat"><div class="stat-value">${s.net ?? 0}</div><div class="stat-label">Net</div></div>
        </div>`;
    } catch { body.innerHTML = `<p class="muted">Could not load revenue.</p>`; }
  }
};

document.addEventListener("DOMContentLoaded", async () => {
  const me = await requireRole(["vendor", "admin", "super_admin"], "vendor-dashboard.html");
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
  renderers.store(body);
});
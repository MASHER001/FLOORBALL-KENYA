import API_CONFIG from "../config.js";
import { toast, openModal } from "../ui/toast.js";
import { initReveals } from "../motion/scroll.js";

const tokenKey = "fk_token";
const getToken = () => localStorage.getItem(tokenKey);
const authHeaders = () => ({
  "Content-Type": "application/json",
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {})
});

const sections = ["leagues", "teams", "news", "products"];

/* ---------- Auth gate ---------- */
async function checkAuth() {
  const gate = document.getElementById("auth-gate");
  const panel = document.getElementById("admin-panel");
  if (!getToken()) {
    gate?.removeAttribute("hidden");
    panel?.setAttribute("hidden", "");
    return false;
  }
  try {
    const r = await fetch(`${API_CONFIG.base}/auth/me`, { headers: authHeaders() });
    if (!r.ok) throw new Error("auth");
    const me = await r.json();
    const isAdmin = ["admin", "super_admin"].includes(me.role);
    if (!isAdmin) {
      toast("You need admin access.", "error");
      gate?.removeAttribute("hidden");
      panel?.setAttribute("hidden", "");
      return false;
    }
    gate?.setAttribute("hidden", "");
    panel?.removeAttribute("hidden");
    return true;
  } catch {
    gate?.removeAttribute("hidden");
    panel?.setAttribute("hidden", "");
    return false;
  }
}

/* ---------- Login form ---------- */
function wireLogin() {
  const form = document.getElementById("login-form");
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    try {
      const r = await fetch(`${API_CONFIG.base}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: fd.get("email"), password: fd.get("password")
        })
      });
      if (!r.ok) throw new Error("bad creds");
      const { access_token } = await r.json();
      localStorage.setItem(tokenKey, access_token);
      toast("Logged in.", "info");
      if (await checkAuth()) loadAll();
    } catch {
      toast("Login failed. Check credentials.", "error");
    }
  });
}

/* ---------- Generic CRUD table ---------- */
async function loadList(section) {
  const host = document.getElementById(`list-${section}`);
  if (!host) return;
  host.innerHTML = `<div class="skeleton" style="height:48px"></div>`;
  try {
    const r = await fetch(`${API_CONFIG.base}/${section}?page_size=50`, { headers: authHeaders() });
    if (!r.ok) throw new Error(r.status);
    const { items = [] } = await r.json();

    if (!items.length) {
      host.innerHTML = `<p class="muted" style="padding:1rem">No ${section} yet.</p>`;
      return;
    }

    const cols = Object.keys(items[0]).filter(k =>
      ["id", "name", "title", "email", "role", "price", "city"].includes(k)
    );

    host.innerHTML = `
      <table style="width:100%;border-collapse:collapse;font-size:.9rem">
        <thead>
          <tr style="text-align:left;border-bottom:1px solid var(--line)">
            ${cols.map(c => `<th style="padding:.6rem">${c}</th>`).join("")}
            <th style="padding:.6rem">actions</th>
          </tr>
        </thead>
        <tbody>
          ${items.map(row => `
            <tr style="border-bottom:1px solid var(--line)">
              ${cols.map(c => `<td style="padding:.6rem">${row[c] ?? "—"}</td>`).join("")}
              <td style="padding:.6rem;display:flex;gap:.4rem">
                <button class="btn btn-ghost edit-btn" data-section="${section}"
                        data-id="${row.id}" style="padding:.3rem .7rem;font-size:.75rem">Edit</button>
                <button class="btn btn-ghost del-btn" data-section="${section}"
                        data-id="${row.id}" style="padding:.3rem .7rem;font-size:.75rem;color:var(--accent-2)">
                  Delete
                </button>
              </td>
            </tr>`).join("")}
        </tbody>
      </table>`;
    bindRowActions();
  } catch (err) {
    host.innerHTML = `<p class="muted">Failed to load ${section}.</p>`;
    console.error(err);
  }
}

function bindRowActions() {
  document.querySelectorAll(".del-btn").forEach(btn => {
    btn.onclick = async () => {
      if (!confirm("Delete this item?")) return;
      try {
        const r = await fetch(`${API_CONFIG.base}/${btn.dataset.section}/${btn.dataset.id}`, {
          method: "DELETE", headers: authHeaders()
        });
        if (!r.ok) throw new Error();
        toast("Deleted.", "info");
        loadList(btn.dataset.section);
      } catch { toast("Delete failed.", "error"); }
    };
  });

  document.querySelectorAll(".edit-btn").forEach(btn => {
    btn.onclick = async () => {
      try {
        const r = await fetch(`${API_CONFIG.base}/${btn.dataset.section}/${btn.dataset.id}`, {
          headers: authHeaders()
        });
        const row = await r.json();
        showEditor(btn.dataset.section, row);
      } catch { toast("Could not load item.", "error"); }
    };
  });
}

function showEditor(section, row = {}) {
  const keys = Object.keys(row).filter(k => k !== "id" && k !== "created_at");
  const close = openModal(`
    <h3 style="margin-bottom:1rem">${row.id ? "Edit" : "New"} ${section}</h3>
    <form id="editor-form" style="display:grid;gap:.8rem">
      ${keys.map(k => `
        <label style="display:grid;gap:.3rem;font-size:.85rem">
          <span class="muted">${k}</span>
          <input name="${k}" value="${row[k] ?? ""}"
                 style="padding:.6rem;border-radius:8px;background:#0a0e1a;
                        border:1px solid var(--line);color:var(--fg)">
        </label>`).join("")}
      <div style="display:flex;justify-content:flex-end;gap:.6rem;margin-top:1rem">
        <button type="button" class="btn btn-ghost" id="cancel-edit">Cancel</button>
        <button type="submit" class="btn btn-primary">Save</button>
      </div>
    </form>
  `);
  document.getElementById("cancel-edit").onclick = close;
  document.getElementById("editor-form").onsubmit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    const url = row.id
      ? `${API_CONFIG.base}/${section}/${row.id}`
      : `${API_CONFIG.base}/${section}`;
    try {
      const r = await fetch(url, {
        method: row.id ? "PUT" : "POST",
        headers: authHeaders(),
        body: JSON.stringify(data)
      });
      if (!r.ok) throw new Error();
      toast("Saved.", "info");
      close();
      loadList(section);
    } catch { toast("Save failed.", "error"); }
  };
}

/* ---------- Boot ---------- */
async function loadAll() {
  initReveals();
  await Promise.all(sections.map(loadList));
  document.querySelectorAll("[data-new]").forEach(btn => {
    btn.onclick = () => showEditor(btn.dataset.new, {});
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  wireLogin();
  if (await checkAuth()) loadAll();
});
// Tab switching + logout — append to admin.js
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".admin-tabs button").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".admin-tabs button").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".admin-section").forEach(s => s.classList.remove("active"));
      btn.classList.add("active");
      const panel = document.querySelector(`.admin-section[data-panel="${btn.dataset.tab}"]`);
      panel?.classList.add("active");
      loadList(btn.dataset.tab);
    });
  });
  document.getElementById("logout-btn")?.addEventListener("click", () => {
    localStorage.removeItem("fk_token");
    location.reload();
  });
});
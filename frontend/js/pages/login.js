// js/pages/login.js
import API_CONFIG from "../config.js";
import { setSession, dashboardForRole } from "../ui/auth.js";
import { toast } from "../ui/toast.js";
import { injectChrome } from "../main.js";

injectChrome({ active: "" });

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("login-form");
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const btn = form.querySelector("button");
    btn.disabled = true; btn.textContent = "Signing in…";
    try {
      const r = await fetch(`${API_CONFIG.base}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: fd.get("email"), password: fd.get("password") })
      });
      if (!r.ok) throw new Error();
      const { access_token } = await r.json();
      // Fetch profile
      const me = await fetch(`${API_CONFIG.base}/auth/me`, {
        headers: { Authorization: `Bearer ${access_token}` }
      }).then(x => x.json());
      setSession(access_token, me);
      toast(`Welcome, ${me.full_name || me.email}`);
      const next = new URLSearchParams(location.search).get("next");
      location.href = next || dashboardForRole(me.role);
    } catch {
      toast("Login failed. Check your credentials.", "error");
      btn.disabled = false; btn.textContent = "Log in";
    }
  });
});
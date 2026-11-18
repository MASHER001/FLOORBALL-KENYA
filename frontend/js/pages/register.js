// js/pages/register.js
import API_CONFIG from "../config.js";
import { setSession, dashboardForRole } from "../ui/auth.js";
import { toast } from "../ui/toast.js";
import { injectChrome } from "../main.js";

injectChrome({ active: "" });

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("register-form");
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const btn = form.querySelector("button");
    btn.disabled = true; btn.textContent = "Creating…";
    try {
      const r = await fetch(`${API_CONFIG.base}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!r.ok) {
        const err = await r.json().catch(() => ({}));
        throw new Error(err.detail || "Registration failed");
      }
      const { access_token, user } = await r.json();
      setSession(access_token, user);
      toast("Account created — check your email to verify.");
      location.href = "verify-email.html";
    } catch (err) {
      toast(err.message || "Could not register.", "error");
      btn.disabled = false; btn.textContent = "Create account";
    }
  });
});
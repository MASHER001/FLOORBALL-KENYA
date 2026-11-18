// js/pages/forgot-password.js
import API_CONFIG from "../config.js";
import { toast } from "../ui/toast.js";
import { injectChrome } from "../main.js";

injectChrome({ active: "" });

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("forgot-form");
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    try {
      await fetch(`${API_CONFIG.base}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      toast("If that email is registered, a reset link is on its way.");
      form.reset();
    } catch {
      toast("Could not send reset link.", "error");
    }
  });
});
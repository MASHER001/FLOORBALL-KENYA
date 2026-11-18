// js/pages/contact.js
import API_CONFIG from "../config.js";
import { toast } from "../ui/toast.js";
import { injectChrome } from "../main.js";

injectChrome({ active: "" });

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-form");
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    try {
      const r = await fetch(`${API_CONFIG.base}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!r.ok) throw new Error();
      toast("Message sent — we'll be in touch.", "info");
      form.reset();
    } catch {
      toast("Could not send. Try again or email us directly.", "error");
    }
  });
});
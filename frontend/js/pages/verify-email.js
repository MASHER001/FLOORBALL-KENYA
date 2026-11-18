// js/pages/verify-email.js
import API_CONFIG from "../config.js";
import { toast } from "../ui/toast.js";
import { injectChrome } from "../main.js";

injectChrome({ active: "" });

document.addEventListener("DOMContentLoaded", async () => {
  const card = document.getElementById("verify-card");
  const token = new URLSearchParams(location.search).get("token");

  if (!token) {
    card.innerHTML = `
      <h2 style="margin-bottom:.8rem">Verify your email</h2>
      <p class="muted">We sent a verification link to your inbox. Click it to activate your account.</p>
      <button class="btn btn-ghost magnetic" style="margin-top:1.5rem" id="resend">Resend link</button>`;
    card.querySelector("#resend").onclick = () => toast("If your email isn't verified yet, a new link was sent.");
    return;
  }

  try {
    const r = await fetch(`${API_CONFIG.base}/auth/verify-email?token=${encodeURIComponent(token)}`);
    if (!r.ok) throw new Error();
    card.innerHTML = `
      <div style="font-size:3rem;margin-bottom:1rem">✓</div>
      <h2 style="margin-bottom:.8rem">Email verified</h2>
      <p class="muted">Your account is active.</p>
      <a class="btn btn-primary magnetic" href="login.html" style="margin-top:1.5rem">Log in</a>`;
  } catch {
    card.innerHTML = `
      <h2 style="margin-bottom:.8rem">Link expired</h2>
      <p class="muted">This verification link is invalid or has expired.</p>
      <a class="btn btn-ghost magnetic" href="register.html" style="margin-top:1.5rem">Register again</a>`;
  }
});
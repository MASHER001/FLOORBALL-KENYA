import { api } from "../api.js";
import { escapeHtml, qs, showLoading, showError } from "../ui.js";
import { renderBreadcrumbs } from "../ui/breadcrumbs.js";

const CART_KEY = "fk_guest_cart";

document.addEventListener("DOMContentLoaded", async () => {
  const wrap = document.getElementById("wrap") || document.getElementById("body");
  if (!wrap) return;
  const id = qs("id");
  if (!id) return showError(wrap, "No product specified.");
  showLoading(wrap, "Loading product…");
  try {
    const p = await api.product(id);
    document.title = `${p.name} — FloorballKenya`;
    wrap.innerHTML = `
      <div id="bc"></div>
      <div style="display:grid;gap:3rem;grid-template-columns:1fr 1fr;margin-top:1.5rem">
        <div class="zoom-wrap" style="border-radius:16px;overflow:hidden">
          <img src="${escapeHtml(p.image_url || '/assets/placeholder-product.jpg')}" alt="${escapeHtml(p.name)}" style="width:100%;aspect-ratio:1;object-fit:cover">
        </div>
        <div>
          <p class="eyebrow">${escapeHtml(p.category || "Equipment")}</p>
          <h1 style="font-size:clamp(1.6rem,3vw,2.4rem);margin:.6rem 0">${escapeHtml(p.name)}</h1>
          <p style="font-size:1.6rem;color:var(--accent);font-family:var(--font-display)">${escapeHtml(p.currency || "KES")} ${Number(p.price || 0).toLocaleString()}</p>
          <p class="muted" style="margin:1.2rem 0">${escapeHtml(p.description || "")}</p>
          ${p.vendor_name ? `<p class="muted" style="font-size:.9rem">Sold by <strong>${escapeHtml(p.vendor_name)}</strong></p>` : ""}
          <button class="btn btn-primary magnetic" id="add-cart" style="margin-top:1.5rem" ${p.stock === 0 ? "disabled" : ""}>Add to cart</button>
        </div>
      </div>`;
    renderBreadcrumbs(document.getElementById("bc"), [
      { label: "Home", href: "/index.html" },
      { label: "Shop", href: "/pages/shop/shop.html" },
      { label: p.name }
    ]);
    document.getElementById("add-cart")?.addEventListener("click", () => {
      const cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      const ex = cart.find(i => i.id === p.id);
      if (ex) ex.qty += 1; else cart.push({ id: p.id, qty: 1 });
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
      window.dispatchEvent(new CustomEvent("cart:update", { detail: cart }));
      document.getElementById("add-cart").textContent = "Added ✓";
    });
  } catch (err) { showError(wrap, "Product not found. " + err.message); }
});

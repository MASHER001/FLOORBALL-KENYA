// js/pages/product-details.js
import API_CONFIG from "../config.js";
import { renderBreadcrumbs } from "../ui/breadcrumbs.js";
import { toast } from "../ui/toast.js";
import { injectChrome } from "../main.js";

injectChrome({ active: "marketplace" });
const id = new URLSearchParams(location.search).get("id");
const cartKey = "fk_cart_v1";

document.addEventListener("DOMContentLoaded", async () => {
  const wrap = document.getElementById("wrap");
  try {
    const r = await fetch(`${API_CONFIG.base}/products/${id}`);
    if (!r.ok) throw new Error();
    const p = await r.json();

    wrap.innerHTML = `
      <div id="bc"></div>
      <div style="display:grid;gap:3rem;grid-template-columns:1fr 1fr">
        <div class="zoom-wrap" style="border-radius:16px;overflow:hidden">
          <img src="${p.image_url || '/assets/placeholder-product.jpg'}" alt="${p.name}"
               style="width:100%;aspect-ratio:1;object-fit:cover">
        </div>
        <div>
          <p class="eyebrow">${p.category || "Equipment"}</p>
          <h1 style="font-size:clamp(1.6rem,3vw,2.4rem);margin:.6rem 0">${p.name}</h1>
          <p style="font-size:1.6rem;color:var(--accent);font-family:var(--font-display)">
            ${p.currency || "KES"} ${Number(p.price || 0).toLocaleString()}
          </p>
          <p class="muted" style="margin:1.2rem 0">${p.description || ""}</p>
          ${p.vendor_name ? `<p class="muted" style="font-size:.9rem">Sold by <strong>${p.vendor_name}</strong></p>` : ""}
          ${p.stock != null ? `<p class="muted" style="font-size:.9rem;margin-top:.4rem">
            ${p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}</p>` : ""}
          <button class="btn btn-primary magnetic" id="add-cart" style="margin-top:1.5rem"
                  ${p.stock === 0 ? "disabled" : ""}>Add to cart</button>
        </div>
      </div>`;

    renderBreadcrumbs(document.getElementById("bc"), [
      { label: "Home", href: "index.html" },
      { label: "Marketplace", href: "marketplace.html" },
      { label: p.name }
    ]);

    document.getElementById("add-cart")?.addEventListener("click", () => {
      const cart = JSON.parse(localStorage.getItem(cartKey) || "[]");
      const ex = cart.find(i => i.id === p.id);
      if (ex) ex.qty += 1; else cart.push({ id: p.id, qty: 1 });
      localStorage.setItem(cartKey, JSON.stringify(cart));
      window.dispatchEvent(new CustomEvent("cart:update", { detail: cart }));
      toast("Added to cart ✓");
    });
  } catch {
    toast("Product not found.", "error");
    wrap.innerHTML = `<p class="muted">Product not found.</p>`;
  }
});
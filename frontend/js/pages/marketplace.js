import API_CONFIG from "../config.js";
import { initReveals, staggerCards } from "../motion/scroll.js";
import { skeletonGrid, toast } from "../ui/toast.js";
import { initTilt } from "../motion/tilt.js";

const grid = () => document.getElementById("products-grid");
const cartKey = "fk_cart_v1";

const getCart = () => JSON.parse(localStorage.getItem(cartKey) || "[]");
const setCart = (c) => {
  localStorage.setItem(cartKey, JSON.stringify(c));
  window.dispatchEvent(new CustomEvent("cart:update", { detail: c }));
};

function fmtPrice(p, c = "KES") {
  if (p == null) return "—";
  return `${c} ${Number(p).toLocaleString()}`;
}

function productCard(p) {
  const img = p.image_url || "/assets/placeholder-product.jpg";
  const out = p.stock != null && p.stock <= 0;
  return `
    <article class="card tilt reveal" style="overflow:hidden">
      <div class="zoom-wrap" style="position:relative">
        <img src="${img}" alt="${p.name}" loading="lazy" style="aspect-ratio:1;object-fit:cover">
        ${out ? `<span style="position:absolute;top:10px;left:10px;background:var(--accent-2);
                color:#fff;padding:.25rem .6rem;border-radius:999px;font-size:.7rem">Sold out</span>` : ""}
      </div>
      <div style="padding:1rem 1.2rem 1.3rem">
        <h3 style="font-size:1.05rem"><a href="product-detail.html?id=${encodeURIComponent(p.id)}">${p.name}</a></h3>
        <p class="muted" style="font-size:.9rem;margin:.3rem 0 .9rem">
          ${fmtPrice(p.price, p.currency)}
        </p>
        <button class="btn btn-primary magnetic add-to-cart"
                data-id="${p.id}" ${out ? "disabled style=opacity:.5;cursor:not-allowed" : ""}>
          ${out ? "Out of stock" : "Add to cart"}
        </button>
      </div>
    </article>`;
}

function bindCartButtons() {
  grid()?.querySelectorAll(".add-to-cart").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const cart = getCart();
      const existing = cart.find(i => i.id === id);
      if (existing) existing.qty += 1;
      else cart.push({ id, qty: 1 });
      setCart(cart);
      toast("Added to cart ✓", "info", 1800);
      btn.style.transform = "scale(.94)";
      setTimeout(() => (btn.style.transform = ""), 180);
    });
  });
}

async function fetchProducts() {
  const g = grid();
  if (!g) return;
  skeletonGrid(g, 8);

  try {
    const res = await fetch(`${API_CONFIG.base}/products?page_size=24`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { items = [] } = await res.json();

    g.innerHTML = items.length
      ? items.map(productCard).join("")
      : `<p class="muted" style="grid-column:1/-1;text-align:center;padding:2rem 0">
           No products yet. Add equipment from the admin dashboard.</p>`;

    initReveals(g);
    staggerCards("#products-grid");
    initTilt(".card.tilt");
    bindCartButtons();
  } catch (err) {
    g.innerHTML = "";
    toast("Could not load marketplace.", "error");
    console.error(err);
  }
}

document.addEventListener("DOMContentLoaded", fetchProducts);
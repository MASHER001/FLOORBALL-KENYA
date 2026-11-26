import API_CONFIG from "../config.js";
import { initReveals, staggerCards } from "../motion/scroll.js";
import { skeletonGrid, toast } from "../ui/toast.js";

const grid = () => document.getElementById("news-grid");
const featuredHost = () => document.getElementById("news-featured");

function fmtDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-KE", {
    year: "numeric", month: "short", day: "numeric"
  });
}

function newsCard(n) {
  const img = n.image_url || "/assets/placeholder-news.jpg";
  return `
    <article class="card reveal" style="overflow:hidden">
      <a href="news-detail.html?id=${encodeURIComponent(n.slug || n.id)}" class="zoom-wrap" style="display:block">
        <img src="${img}" alt="${n.title}" loading="lazy" style="aspect-ratio:16/9;object-fit:cover">
      </a>
      <div style="padding:1.1rem 1.3rem 1.4rem">
        <p class="eyebrow" style="font-size:.7rem">${fmtDate(n.published_at)}</p>
        <h3 style="font-size:1.15rem;margin:.4rem 0 .6rem">${n.title}</h3>
        <p class="muted" style="font-size:.9rem">
          ${(n.excerpt || "").slice(0, 120)}${(n.excerpt || "").length > 120 ? "…" : ""}
        </p>
        <a class="nav-link" href="news-detail.html?id=${encodeURIComponent(n.slug || n.id)}"
           style="display:inline-block;margin-top:.9rem;font-size:.85rem;color:var(--accent)">
          Read story →
        </a>
      </div>
    </article>`;
}

function featuredCard(n) {
  const img = n.image_url || "/assets/placeholder-news.jpg";
  return `
    <article class="card reveal" style="display:grid;grid-template-columns:1.2fr 1fr;overflow:hidden" data-parallax="0.08">
      <div class="zoom-wrap"><img src="${img}" alt="${n.title}" style="height:100%;object-fit:cover"></div>
      <div style="padding:2rem">
        <p class="eyebrow">Featured · ${fmtDate(n.published_at)}</p>
        <h2 style="margin:.6rem 0 1rem;font-size:clamp(1.6rem,3vw,2.4rem)">${n.title}</h2>
        <p class="muted">${n.excerpt || ""}</p>
        <a class="btn btn-primary magnetic" style="margin-top:1.5rem"
           href="news-detail.html?id=${encodeURIComponent(n.slug || n.id)}">Read feature</a>
      </div>
    </article>`;
}

async function fetchNews() {
  const g = grid();
  if (!g) return;
  skeletonGrid(g, 6);

  try {
    const res = await fetch(`${API_CONFIG.base}/news?page_size=12`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { items = [] } = await res.json();

    if (!items.length) {
      g.innerHTML = `<p class="muted" style="grid-column:1/-1;text-align:center;padding:2rem 0">
        No news yet. Publish from the admin dashboard.</p>`;
      return;
    }

    const [first, ...rest] = items;
    if (featuredHost()) featuredHost().innerHTML = featuredCard(first);
    g.innerHTML = rest.map(newsCard).join("") || newsCard(first);

    initReveals(document);
    staggerCards("#news-grid");
  } catch (err) {
    g.innerHTML = "";
    toast("Could not load news.", "error");
    console.error(err);
  }
}

document.addEventListener("DOMContentLoaded", fetchNews);
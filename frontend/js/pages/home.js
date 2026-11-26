// js/pages/home.js — replace hydratePreview section
import api from "../api.js";
import { initReveals, staggerCards } from "../motion/scroll.js";

async function hydrateHomePreviews() {
  try {
    const [leagues, news] = await Promise.all([
      api.get("/leagues?page_size=3"),
      api.get("/news?page_size=3")
    ]);
    const competitions = leagues?.items || (Array.isArray(leagues) ? leagues : []);
    const articles = Array.isArray(news) ? news : (news?.items || []);

    // featured leagues/competitions
    const lg = document.getElementById("home-leagues");
    if (lg) lg.innerHTML = competitions.map(l => `
      <article class="card reveal">
        <div class="zoom-wrap"><img src="${l.image_url || '/assets/placeholder.jpg'}"
          alt="" style="aspect-ratio:16/9;object-fit:cover"></div>
        <div style="padding:1rem 1.2rem 1.3rem">
          <h3 style="font-size:1.05rem">${l.name}</h3>
          <p class="muted" style="font-size:.85rem">${l.season || ''}</p>
        </div>
      </article>`).join("") || `<p class="muted">No competitions yet.</p>`;

    // news
    const nw = document.getElementById("home-news");
    if (nw) nw.innerHTML = articles.map(n => `
      <article class="card reveal">
        <div class="zoom-wrap"><img src="${n.image_url || '/assets/placeholder-news.jpg'}"
          alt="" style="aspect-ratio:16/9;object-fit:cover"></div>
        <div style="padding:1rem 1.2rem 1.3rem">
          <h3 style="font-size:1.05rem">${n.title}</h3>
          <a class="nav-link" href="pages/public/news-detail.html?id=${encodeURIComponent(n.slug || n.id)}"
             style="color:var(--accent);font-size:.85rem">Read →</a>
        </div>
      </article>`).join("") || `<p class="muted">No news yet.</p>`;

    // stats
    const stats = {};
    document.querySelectorAll("[data-count]").forEach(el => {
      const key = el.closest("[data-stat-key]")?.dataset.statKey;
      if (key && stats[key] != null) el.dataset.count = stats[key];
    });

    initReveals(document);
    staggerCards("#home-leagues");
    staggerCards("#home-news");
  } catch (e) {
    console.warn("home previews failed", e);
  }
}

document.addEventListener("DOMContentLoaded", hydrateHomePreviews);
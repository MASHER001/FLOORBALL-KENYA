// js/main.js — final version
import { initReveals } from "./motion/scroll.js";
import { initNav } from "./ui/nav.js";
import { initMagnetic } from "./ui/magnetic.js";
import { initCounters } from "./motion/counters.js";
import { initTilt } from "./motion/tilt.js";
import { domReady } from "./motion/core.js";
import { BASE, CONFIG } from "./config.js";

domReady(() => {
  initNav();
  initReveals();
  initMagnetic();
  initCounters();
  initTilt();
});

// append to js/main.js
export function injectChrome({ active = "" } = {}) {
  const header = document.querySelector("[data-header]");
  if (header) {
    header.outerHTML = `
      <header class="site-header">
        <nav class="container">
          <a class="logo" href="${BASE}/index.html">FLOORBALL<span style="color:var(--accent)">KE</span></a>
          <ul class="desktop-only" style="display:flex;gap:2rem;list-style:none">
            <li><a class="nav-link ${active==="competitions"?"active":""}" href="${BASE}/pages/sports/competitions.html">Competitions</a></li>
            <li><a class="nav-link ${active==="clubs"?"active":""}" href="${BASE}/pages/sports/clubs.html">Clubs</a></li>
            <li><a class="nav-link ${active==="players"?"active":""}" href="${BASE}/pages/sports/players.html">Players</a></li>
            <li><a class="nav-link ${active==="matches"?"active":""}" href="${BASE}/pages/sports/matches.html">Matches</a></li>
            <li><a class="nav-link ${active==="marketplace"?"active":""}" href="${BASE}/pages/shop/shop.html">Marketplace</a></li>
            <li><a class="nav-link ${active==="news"?"active":""}" href="${BASE}/pages/public/news.html">News</a></li>
          </ul>
          <div style="display:flex;gap:.6rem;align-items:center">
            <a class="btn btn-ghost magnetic" href="${CONFIG.ROUTES.LOGIN}">Log in</a>
            <a class="btn btn-primary magnetic" href="${CONFIG.ROUTES.REGISTER}">Join</a>
          </div>
        </nav>
      </header>`;
  }
  const footer = document.querySelector("[data-footer]");
  if (footer) {
    footer.outerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div>
            <a class="logo" href="${BASE}/index.html">FLOORBALL<span style="color:var(--accent)">KE</span></a>
            <p style="margin-top:.6rem">Kenya's elite floorball platform.</p>
          </div>
          <div><h4>Play</h4><ul>
            <li><a href="${BASE}/pages/sports/competitions.html">Competitions</a></li>
            <li><a href="${BASE}/pages/sports/clubs.html">Clubs</a></li>
            <li><a href="${BASE}/pages/sports/players.html">Players</a></li>
            <li><a href="${BASE}/pages/sports/matches.html">Matches</a></li>
          </ul></div>
          <div><h4>Explore</h4><ul>
            <li><a href="${BASE}/pages/sports/standings.html">Standings</a></li>
            <li><a href="${BASE}/pages/sports/officials.html">Officials</a></li>
            <li><a href="${BASE}/pages/sports/rules.html">Rules</a></li>
            <li><a href="${BASE}/pages/public/news.html">News</a></li>
          </ul></div>
          <div><h4>More</h4><ul>
            <li><a href="${BASE}/pages/shop/shop.html">Marketplace</a></li>
            <li><a href="${BASE}/pages/sports/partners.html">Partners</a></li>
            <li><a href="${BASE}/pages/public/about.html">About</a></li>
            <li><a href="${BASE}/pages/public/contact.html">Contact</a></li>
          </ul></div>
          <div class="footer-bottom"><span>© FloorballKenya</span><span>Built for the sport</span></div>
        </div>
      </footer>`;
  }
}
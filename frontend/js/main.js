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
        <div class="nav-shell">
          <a class="brand-mark" href="${CONFIG.ROUTES.HOME}" aria-label="FloorballKenya home">
            <span class="brand-symbol"><img src="${BASE}/assets/img/logo/logo.png" alt="" /></span>
            <span class="brand-name">FLOORBALL<span>KE</span></span>
          </a>
          <nav class="site-nav" id="primary-navigation" aria-label="Primary navigation">
            <a class="${active==="home"?"active":""}" href="${CONFIG.ROUTES.HOME}">Home</a>
            <a href="${CONFIG.ROUTES.ABOUT}">About</a>
            <a class="${active==="competitions"?"active":""}" href="${CONFIG.ROUTES.LEAGUES}">Competitions</a>
            <a class="${active==="matches"?"active":""}" href="${CONFIG.ROUTES.MATCHES}">Matches</a>
            <a class="${active==="clubs"?"active":""}" href="${CONFIG.ROUTES.TEAMS}">Clubs</a>
            <a class="${active==="players"?"active":""}" href="${CONFIG.ROUTES.PLAYERS}">Players</a>
            <a href="${BASE}/pages/sports/officials.html">Officials</a>
            <a class="${active==="marketplace"?"active":""}" href="${CONFIG.ROUTES.SHOP}">Marketplace</a>
            <a href="${BASE}/pages/sports/partners.html">Partners</a>
          </nav>
          <div class="header-actions">
            <a class="btn btn-ghost" href="${CONFIG.ROUTES.LOGIN}">Log in</a>
            <a class="btn btn-primary" href="${CONFIG.ROUTES.REGISTER}">Join</a>
          </div>
          <button class="nav-toggle" type="button" aria-label="Open navigation menu" aria-controls="primary-navigation" aria-expanded="false">
            <span></span><span></span>
          </button>
        </div>
      </header>`;
    initNav();
  }
  const footer = document.querySelector("[data-footer]");
  if (footer) {
    footer.outerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div>
            <a class="brand-mark" href="${CONFIG.ROUTES.HOME}">
              <span class="brand-symbol"><img src="${BASE}/assets/img/logo/logo.png" alt="" /></span>
              <span class="brand-name">FLOORBALL<span>KE</span></span>
            </a>
            <p style="margin-top:.8rem">One game. One community. One platform. Connecting floorball across Kenya.</p>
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
          <div class="footer-bottom"><span>© ${new Date().getFullYear()} FloorballKenya</span><span>CONNECT. COMPETE. GROW.</span></div>
        </div>
      </footer>`;
  }
}
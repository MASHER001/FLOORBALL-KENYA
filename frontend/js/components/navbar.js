/**
 * Navbar component
 * ================
 * Renders the site navigation into <header id="navbar"></header>.
 */

import { CONFIG, dashboardFor, BASE } from "../config.js";
import { getSession, isLoggedIn, logout } from "../ui/auth.js";
import { escapeHtml, notify } from "../ui.js";

const NAV_LINKS = [
  { label: "Home",         href: CONFIG.ROUTES.HOME },
  { label: "About",        href: CONFIG.ROUTES.ABOUT },
  { label: "Competitions", href: CONFIG.ROUTES.LEAGUES },
  { label: "Matches",      href: CONFIG.ROUTES.MATCHES },
  { label: "Clubs",        href: CONFIG.ROUTES.TEAMS },
  { label: "Players",      href: CONFIG.ROUTES.PLAYERS },
  { label: "Officials",    href: `${BASE}/pages/sports/officials.html` },
  { label: "Marketplace",  href: CONFIG.ROUTES.SHOP },
  { label: "Partners",     href: `${BASE}/pages/sports/partners.html` },
];

/** Are we currently on the page pointed to by `href`? */
function isActive(href) {
  const path = window.location.pathname;
  if (path === href) return true;
  if (href.endsWith("/index.html") && (path === "/" || path.endsWith("/index.html"))) {
    return true;
  }
  return false;
}

/** Read cart count if logged in */
async function getCartCount() {
  if (!isLoggedIn()) return 0;
  // TODO: re-enable when /api/v1/cart is implemented
  return 0;
}

function navLinksHtml() {
  return NAV_LINKS.map(
    (l) => `<a href="${l.href}"${isActive(l.href) ? ' class="active"' : ""}>${escapeHtml(l.label)}</a>`
  ).join("");
}

function authAreaHtml() {
  const { user } = getSession();

  if (user) {
    const dashHref = dashboardFor(user.role);
    const displayName = user.full_name || user.email || "Account";
    return `
      <a href="${CONFIG.ROUTES.CART}" class="icon-btn" aria-label="Cart">
        🛒 <span class="cart-count" id="cart-count">0</span>
      </a>
      <a href="${dashHref}" class="user-chip" aria-label="Account">
        ${escapeHtml(displayName)}
      </a>
      <button type="button" class="logout-btn" id="logout-btn">Logout</button>
    `;
  }

  return `
    <a href="${CONFIG.ROUTES.LOGIN}" class="btn btn-outline btn-sm">Login</a>
    <a href="${CONFIG.ROUTES.REGISTER}" class="btn btn-sm">Sign up</a>
  `;
}

export function renderNavbar() {
  const host = document.getElementById("navbar");
  if (!host) return;
  host.classList.add("site-header");

  host.innerHTML = `
    <div class="nav-shell">
      <a href="${CONFIG.ROUTES.HOME}" class="brand-mark" aria-label="FloorballKenya home">
        <span class="brand-symbol"><img src="${BASE}/assets/img/logo/logo.png" alt="" /></span>
        <span class="brand-name">FLOORBALL<span>KE</span></span>
      </a>
      <nav class="site-nav" id="primary-navigation" aria-label="Primary navigation">${navLinksHtml()}</nav>
      <div class="header-actions">${authAreaHtml()}</div>
      <button class="nav-toggle" type="button" aria-label="Open navigation menu" aria-controls="primary-navigation" aria-expanded="false">
        <span></span><span></span>
      </button>
    </div>
  `;

  const menu = host.querySelector("#primary-navigation");
  const toggle = host.querySelector(".nav-toggle");
  const setMenu = (open) => {
    toggle?.setAttribute("aria-expanded", String(open));
    toggle?.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    menu?.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
  };
  toggle?.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  menu?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") setMenu(false);
  });

  // Logout handler
  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      await logout();
      notify.success("Logged out");
      setTimeout(() => (window.location.href = `${BASE}/index.html`), 400);
    });
  }
}
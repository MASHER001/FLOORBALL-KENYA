import { api } from "../api.js";
import { CONFIG, BASE } from "../config.js";
import { escapeHtml, formatDate, formatKES } from "../ui.js";
import { injectChrome } from "../main.js";
import { initReveals, staggerCards } from "../motion/scroll.js";

injectChrome({ active: "home" });

const image = (src, fallback) =>
  escapeHtml(src || `${BASE}/assets/img/placeholder/${fallback}`);

function collection(data) {
  if (Array.isArray(data)) return { items: data, total: data.length };
  const items = Array.isArray(data?.items) ? data.items : [];
  return { items, total: Number.isFinite(data?.total) ? data.total : items.length };
}

function emptyMessage(message, href, label) {
  return `<div class="home-empty">
    <p>${escapeHtml(message)}</p>
    ${href ? `<a class="section-link" href="${href}">${escapeHtml(label)} ↗</a>` : ""}
  </div>`;
}

function renderCards(host, items, renderCard, emptyText, href, label) {
  if (!host) return;
  host.innerHTML = items.length
    ? items.map(renderCard).join("")
    : emptyMessage(emptyText, href, label);
  initReveals(host);
  staggerCards(`#${host.id}`);
}

function competitionCard(item) {
  const title = item.name || "Competition";
  const id = encodeURIComponent(item.id || "");
  return `<article class="card home-card">
    <div class="home-card-media">
      <img src="${image(item.banner_url || item.logo_url, "pitch.png")}" alt="" loading="lazy">
    </div>
    <div class="home-card-content">
      <span class="home-mini-label">${escapeHtml(item.category || "Competition")}</span>
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(item.description || "Explore teams, fixtures and standings.")}</p>
      <a class="section-link" href="${BASE}/pages/sports/competition-details.html?id=${id}">Explore competition ↗</a>
    </div>
  </article>`;
}

function matchCard(match, teamsById) {
  const home = teamsById.get(match.home_team_id) || "Home club";
  const away = teamsById.get(match.away_team_id) || "Away club";
  const complete = match.status === "completed";
  const score = complete
    ? `${match.home_score ?? "—"} : ${match.away_score ?? "—"}`
    : "VS";
  const id = encodeURIComponent(match.id || "");
  return `<article class="card home-match-card">
    <div class="home-match-team">${escapeHtml(home)}</div>
    <div class="home-match-score">${score}</div>
    <div class="home-match-team">${escapeHtml(away)}</div>
    <div class="home-match-meta">
      <span>${escapeHtml(formatDate(match.match_date))}</span>
      <span>${escapeHtml(match.venue || match.status || "Scheduled")}</span>
      <a class="section-link" href="${BASE}/pages/sports/match-detail.html?id=${id}">Details ↗</a>
    </div>
  </article>`;
}

function clubCard(club) {
  const title = club.name || "Club";
  return `<article class="card home-card">
    <div class="home-club-mark">
      <img src="${image(club.logo_url, "pitch.png")}" alt="" loading="lazy">
    </div>
    <div class="home-card-content">
      <span class="home-mini-label">${escapeHtml(club.county || club.city || "Kenya")}</span>
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(club.description || "Part of Kenya's floorball community.")}</p>
      <a class="section-link" href="${BASE}/pages/sports/club-detail.html?id=${encodeURIComponent(club.id || "")}">Club profile ↗</a>
    </div>
  </article>`;
}

function playerCard(player) {
  const title = player.full_name || player.name ||
    [player.first_name, player.last_name].filter(Boolean).join(" ") || "Player";
  return `<article class="card home-player-card">
    <img src="${image(player.photo_url || player.avatar_url, "player.png")}" alt="" loading="lazy">
    <div>
      <span class="home-mini-label">${escapeHtml(player.position || "Player")}</span>
      <h3>${escapeHtml(title)}</h3>
      <p>${player.jersey_number ? `#${escapeHtml(player.jersey_number)} · ` : ""}${escapeHtml(player.team_name || player.club_name || "Floorball Kenya")}</p>
      <a class="section-link" href="${BASE}/pages/sports/player-detail.html?id=${encodeURIComponent(player.id || "")}">Player profile ↗</a>
    </div>
  </article>`;
}

function newsCard(article) {
  const title = article.title || "Floorball news";
  const articleId = encodeURIComponent(article.slug || article.id || "");
  const description = article.excerpt || article.summary || "";
  return `<article class="card home-card">
    <a class="home-card-media" href="${BASE}/pages/public/news-detail.html?id=${articleId}" aria-label="Read ${escapeHtml(title)}">
      <img src="${image(article.image_url || article.cover_image, "floorballKE.png")}" alt="" loading="lazy">
    </a>
    <div class="home-card-content">
      <span class="home-mini-label">${escapeHtml(formatDate(article.published_at || article.created_at))}</span>
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(description.slice(0, 130))}${description.length > 130 ? "…" : ""}</p>
      <a class="section-link" href="${BASE}/pages/public/news-detail.html?id=${articleId}">Read story ↗</a>
    </div>
  </article>`;
}

function productCard(product) {
  const title = product.name || "Floorball equipment";
  return `<article class="card home-card">
    <a class="home-card-media" href="${BASE}/pages/shop/product-detail.html?id=${encodeURIComponent(product.id || "")}" aria-label="View ${escapeHtml(title)}">
      <img src="${image(product.image_url || product.image, "shoot.png")}" alt="" loading="lazy">
    </a>
    <div class="home-card-content">
      <span class="home-mini-label">${escapeHtml(product.category || "Equipment")}</span>
      <h3>${escapeHtml(title)}</h3>
      <p class="home-product-price">${escapeHtml(formatKES(product.price))}</p>
      <a class="section-link" href="${BASE}/pages/shop/product-detail.html?id=${encodeURIComponent(product.id || "")}">Product details ↗</a>
    </div>
  </article>`;
}

function renderStandings(host, table) {
  if (!host) return;
  if (!table.length) {
    host.innerHTML = emptyMessage("Standings will appear once competition results are recorded.", CONFIG.ROUTES.LEAGUES, "View competitions");
    return;
  }
  host.innerHTML = `<table>
    <thead><tr><th>POS</th><th>CLUB</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>PTS</th></tr></thead>
    <tbody>${table.slice(0, 6).map((row, i) => `<tr>
      <td>${escapeHtml(row.position ?? i + 1)}</td>
      <td>${escapeHtml(row.team_name || row.team || "—")}</td>
      <td>${escapeHtml(row.played ?? "—")}</td>
      <td>${escapeHtml(row.won ?? "—")}</td>
      <td>${escapeHtml(row.drawn ?? "—")}</td>
      <td>${escapeHtml(row.lost ?? "—")}</td>
      <td>${escapeHtml(row.goal_difference ?? "—")}</td>
      <td><strong>${escapeHtml(row.points ?? "—")}</strong></td>
    </tr>`).join("")}</tbody>
  </table>`;
}

async function loadPanel(hostId, path, render, emptyText, href, label) {
  const host = document.getElementById(hostId);
  if (!host) return [];
  try {
    const data = await api.get(path);
    const result = collection(data);
    renderCards(host, result.items, render, emptyText, href, label);
    return result.items;
  } catch (error) {
    console.error(`Home panel ${hostId} failed to load`, error);
    host.innerHTML = emptyMessage("This section is temporarily unavailable.", href, label);
    return [];
  }
}

async function hydrateHome() {
  const requests = [
    api.get("/leagues?page_size=3"),
    api.get("/teams?page_size=3"),
    api.get("/players?page_size=4"),
    api.get("/matches?page_size=8"),
    api.get("/news?page_size=3"),
    api.get("/products?page_size=3"),
    api.get("/partners")
  ];
  const results = await Promise.allSettled(requests);
  const [leaguesResult, teamsResult, playersResult, matchesResult, newsResult, productsResult, partnersResult] = results;
  const getResult = (result, key) => {
    if (result.status === "fulfilled") return collection(result.value);
    console.error(`Home data ${key} failed to load`, result.reason);
    return { items: [], total: null };
  };
  const leagues = getResult(leaguesResult, "leagues");
  const teams = getResult(teamsResult, "teams");
  const players = getResult(playersResult, "players");
  const matches = getResult(matchesResult, "matches");
  const news = getResult(newsResult, "news");
  const products = getResult(productsResult, "products");
  const partners = getResult(partnersResult, "partners");

  const teamMap = new Map(teams.items.map(team => [team.id, team.name || team.short_name || "Club"]));
  const upcoming = matches.items.filter(match => match.status === "scheduled" || match.status === "live").slice(0, 3);
  const recent = matches.items.filter(match => match.status === "completed").slice(0, 3);

  renderCards(document.getElementById("home-leagues"), leagues.items, competitionCard, "No competitions have been published yet.", CONFIG.ROUTES.LEAGUES, "Explore competitions");
  renderCards(document.getElementById("home-clubs"), teams.items, clubCard, "No clubs have been listed yet.", CONFIG.ROUTES.TEAMS, "Explore clubs");
  renderCards(document.getElementById("home-players"), players.items, playerCard, "Player profiles will appear here as clubs register their squads.", CONFIG.ROUTES.PLAYERS, "Explore players");
  renderCards(document.getElementById("home-matches"), upcoming, item => matchCard(item, teamMap), "No upcoming matches are scheduled.", CONFIG.ROUTES.MATCHES, "Open match centre");
  renderCards(document.getElementById("home-results"), recent, item => matchCard(item, teamMap), "No completed results are available yet.", CONFIG.ROUTES.MATCHES, "View match centre");
  renderCards(document.getElementById("home-news"), news.items, newsCard, "No stories have been published yet.", CONFIG.ROUTES.NEWS, "Visit the newsroom");
  renderCards(document.getElementById("home-products"), products.items, productCard, "No equipment is listed in the marketplace yet.", CONFIG.ROUTES.SHOP, "Visit marketplace");
  renderCards(document.getElementById("home-partners"), partners.items.slice(0, 5), partner => `
    <article class="card home-partner-card">
      ${partner.logo_url ? `<img src="${escapeHtml(partner.logo_url)}" alt="${escapeHtml(partner.name || "Partner")}" loading="lazy">` : ""}
      <strong>${escapeHtml(partner.name || partner.title || "Floorball partner")}</strong>
      <span>${escapeHtml(partner.description || "Supporting the growth of floorball in Kenya.")}</span>
    </article>`,
    "Partnership opportunities are open to organizations supporting Kenyan floorball.",
    `${BASE}/pages/sports/partners.html`, "Explore partnerships");

  [["competitions", leagues], ["teams", teams], ["players", players], ["matches", matches]].forEach(([key, result]) => {
    const stat = document.querySelector(`[data-stat="${key}"]`);
    if (stat && result.total !== null) stat.textContent = Number(result.total).toLocaleString("en-KE");
  });

  const standingsHost = document.getElementById("home-standings");
  const firstLeague = leagues.items[0];
  if (standingsHost && firstLeague?.id) {
    try {
      const standings = await api.get(`/leagues/${encodeURIComponent(firstLeague.id)}/standings`);
      renderStandings(standingsHost, standings.table || standings.items || []);
    } catch (error) {
      console.error("Home standings failed to load", error);
      standingsHost.innerHTML = emptyMessage("Standings are unavailable right now.", CONFIG.ROUTES.LEAGUES, "Explore competitions");
    }
  } else if (standingsHost) {
    renderStandings(standingsHost, []);
  }
}

document.addEventListener("DOMContentLoaded", hydrateHome, { once: true });

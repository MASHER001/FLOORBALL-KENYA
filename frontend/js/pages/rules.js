// js/pages/rules.js
import { api } from "../api.js";
import { escapeHtml, showLoading, showError } from "../ui.js";
import { initReveals } from "../motion/scroll.js";

export async function initRules() {
  const nav = document.getElementById("rules-nav");
  const body = document.getElementById("rules-body");
  if (!nav || !body) return;

  showLoading(body, "Loading rules…");
  let rules;
  try {
    const data = await api.rules();
    rules = Array.isArray(data)
      ? Object.fromEntries(data.map(r => [r.key || r.slug || r.id, r]))
      : data;
  } catch {
    // Backend not ready — use the static fallback so the page still works.
    rules = {
      equipment: { title: "Equipment", body: "Players use a lightweight plastic stick with a perforated plastic ball. Goalkeepers wear protective gear including a helmet, padded trousers, and gloves. No shoes with studs are allowed — only indoor court shoes." },
      positions: { title: "Player positions", body: "Each team fields 5 outfield players and 1 goalkeeper. Outfield positions are attacker, centre, and defender. Substitutions can be made freely at any time during the match." },
      fouls:     { title: "Fouls", body: "Common fouls include high stick (above knee), tackling, blocking with the body, holding, and throwing the stick. Fouls are punished with a free hit or, in serious cases, a 2-minute bench penalty." },
      penalties: { title: "Penalties", body: "A penalty shot is awarded when a foul prevents a clear goal-scoring opportunity. The shooter starts from the centre and has one shot against the goalkeeper." },
      match:     { title: "Match procedure", body: "Matches are played in 3 periods of 20 minutes with 10-minute breaks. The team with the most goals wins. Ties are resolved by extra time or penalty shots depending on the competition rules." },
      competition:{ title: "Competition regulations", body: "Teams must register players before the competition starts. Yellow and red card systems apply. A team that forfeits two matches is disqualified. Points system: 3 for a win, 1 for a draw, 0 for a loss." }
    };
  }

  nav.innerHTML = "";
  Object.entries(rules).forEach(([key, r]) => {
    const b = document.createElement("button");
    b.className = "btn btn-ghost";
    b.textContent = r.title;
    b.dataset.k = key;
    b.onclick = () => show(key);
    nav.appendChild(b);
  });

  function show(key) {
    nav.querySelectorAll("button").forEach(b => {
      b.classList.toggle("btn-primary", b.dataset.k === key);
      b.classList.toggle("btn-ghost", b.dataset.k !== key);
    });
    body.innerHTML = `
      <article class="card reveal" style="padding:2rem">
        <h2 style="margin-bottom:1rem">${escapeHtml(rules[key].title)}</h2>
        <p class="muted" style="line-height:1.7">${escapeHtml(rules[key].body)}</p>
      </article>`;
    initReveals(body);
  }
  show("equipment");
}

document.addEventListener("DOMContentLoaded", initRules);
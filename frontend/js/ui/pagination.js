// js/ui/pagination.js
export function renderPagination(host, { page, pageSize, total, onPage }) {
  if (!host) return;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) { host.innerHTML = ""; return; }

  const btn = (n, label = n, active = false, disabled = false) => `
    <button data-page="${n}" ${active ? 'class="active"' : ""} ${disabled ? "disabled" : ""}
      style="padding:.45rem .8rem;border-radius:8px;border:1px solid var(--line);
             background:${active ? "var(--accent)" : "transparent"};
             color:${active ? "#04130c" : "var(--fg)"};
             ${disabled ? "opacity:.4;cursor:not-allowed;" : ""}">${label}</button>`;

  const around = [];
  for (let i = Math.max(1, page - 2); i <= Math.min(pages, page + 2); i++) around.push(i);

  host.innerHTML = `
    <div style="display:flex;gap:.4rem;justify-content:center;flex-wrap:wrap;margin-top:2rem">
      ${btn(page - 1, "‹", false, page === 1)}
      ${around.map(n => btn(n, n, n === page)).join("")}
      ${btn(page + 1, "›", false, page === pages)}
    </div>`;

  host.querySelectorAll("button[data-page]").forEach(b => {
    b.onclick = () => onPage(parseInt(b.dataset.page, 10));
  });
}
// js/ui/breadcrumbs.js
export function renderBreadcrumbs(host, items = []) {
  if (!host) return;
  host.innerHTML = `
    <nav aria-label="Breadcrumb" class="muted" style="font-size:.85rem;margin-bottom:1.5rem">
      ${items.map((it, i) => {
        const sep = i < items.length - 1 ? " / " : "";
        return it.href
          ? `<a href="${it.href}" style="color:inherit">${it.label}</a>${sep}`
          : `<span style="color:var(--fg)">${it.label}</span>${sep}`;
      }).join("")}
    </nav>`;
}
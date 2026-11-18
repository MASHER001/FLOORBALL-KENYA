// js/ui/filters.js
/**
 * Builds a search/filter bar into `host` and returns a subscribe function.
 * onChange(filters) is called on every change (debounced).
 */
export function buildFilters(host, schema = [], onChange) {
  if (!host) return () => {};
  host.innerHTML = `
    <div class="filters" role="search" style="display:flex;gap:.8rem;flex-wrap:wrap;margin-bottom:1.5rem">
      <input type="search" name="q" placeholder="Search…"
        style="flex:1;min-width:220px;padding:.7rem 1rem;border-radius:10px;
               border:1px solid var(--line);background:var(--bg-2);color:var(--fg)">
      ${schema.map(f => `
        <select name="${f.name}" aria-label="${f.label}"
          style="padding:.7rem 1rem;border-radius:10px;border:1px solid var(--line);
                 background:var(--bg-2);color:var(--fg)">
          <option value="">${f.label}</option>
          ${(f.options || []).map(o =>
            `<option value="${o.value}">${o.label}</option>`).join("")}
        </select>`).join("")}
    </div>`;

  const els = host.querySelectorAll("input, select");
  let t;
  const emit = () => {
    clearTimeout(t);
    t = setTimeout(() => {
      const out = {};
      els.forEach(el => { if (el.value) out[el.name] = el.value; });
      onChange?.(out);
    }, 250);
  };
  els.forEach(el => el.addEventListener("input", emit));
  return () => els.forEach(el => el.removeEventListener("input", emit));
}
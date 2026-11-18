export function toast(msg, type = "info", ttl = 3200) {
  let host = document.getElementById("toast-host");
  if (!host) {
    host = document.createElement("div");
    host.id = "toast-host";
    host.style.cssText =
      "position:fixed;bottom:24px;right:24px;z-index:9999;display:flex;flex-direction:column;gap:10px";
    document.body.appendChild(host);
  }
  const el = document.createElement("div");
  el.textContent = msg;
  el.style.cssText = `
    padding:.8rem 1.2rem;border-radius:10px;background:#121826;color:#f5f7fb;
    border-left:3px solid ${type === "error" ? "#ff4d6d" : "#00e5a0"};
    box-shadow:0 10px 30px -10px rgba(0,0,0,.6);
    transform:translateX(120%);transition:transform .4s cubic-bezier(.22,.61,.36,1);
  `;
  host.appendChild(el);
  requestAnimationFrame(() => (el.style.transform = "translateX(0)"));
  setTimeout(() => {
    el.style.transform = "translateX(120%)";
    setTimeout(() => el.remove(), 400);
  }, ttl);
}

export function skeletonGrid(host, count = 6) {
  host.innerHTML = Array.from({ length: count })
    .map(() => `<div class="card skeleton" style="height:220px"></div>`)
    .join("");
}

export function openModal(html) {
  const bg = document.createElement("div");
  bg.className = "modal-backdrop";
  bg.style.cssText =
    "position:fixed;inset:0;background:rgba(0,0,0,.7);display:grid;place-items:center;z-index:9000;opacity:0;transition:opacity .3s";
  bg.innerHTML = `<div class="modal card" style="padding:2rem;max-width:520px;width:90vw">${html}</div>`;
  document.body.appendChild(bg);
  requestAnimationFrame(() => (bg.style.opacity = "1"));
  const close = () => { bg.style.opacity = "0"; setTimeout(() => bg.remove(), 300); };
  bg.addEventListener("click", (e) => { if (e.target === bg) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); }, { once: true });
  return close;
}
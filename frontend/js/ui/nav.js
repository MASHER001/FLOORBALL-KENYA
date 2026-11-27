export function initNav() {
  const header = document.querySelector(".site-header");
  if (!header || header.dataset.navInitialized === "true") return;
  header.dataset.navInitialized = "true";

  const toggle = header.querySelector(".nav-toggle");
  const menu = header.querySelector("#primary-navigation");
  const setMenu = (open) => {
    toggle?.setAttribute("aria-expanded", String(open));
    toggle?.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    menu?.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
  };
  toggle?.addEventListener("click", () => {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  menu?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") setMenu(false);
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 840) setMenu(false);
  });
  const updateHeader = () => header?.classList.toggle("is-scrolled", window.scrollY > 16);
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  document.querySelectorAll("[data-dropdown]").forEach(trigger => {
    const menu = trigger.querySelector(".dropdown");
    if (!menu) return;
    trigger.addEventListener("mouseenter", () => menu.classList.add("open"));
    trigger.addEventListener("mouseleave", () => menu.classList.remove("open"));
    trigger.addEventListener("focusin", () => menu.classList.add("open"));
    trigger.addEventListener("focusout", (e) => {
      if (!trigger.contains(e.relatedTarget)) menu.classList.remove("open");
    });
  });
}
export function initNav() {
  const path = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-link").forEach(a => {
    if (a.getAttribute("href") === path) a.classList.add("active");
  });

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
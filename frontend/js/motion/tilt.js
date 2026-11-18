import { isMobile, prefersReduced } from "./core.js";

export function initTilt(selector = ".tilt") {
  if (isMobile || prefersReduced) return;
  document.querySelectorAll(selector).forEach(card => {
    let raf;
    const onMove = (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        card.style.transform =
          `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
      });
    };
    const reset = () => { card.style.transform = ""; };
    card.addEventListener("pointermove", onMove);
    card.addEventListener("pointerleave", reset);
  });
}
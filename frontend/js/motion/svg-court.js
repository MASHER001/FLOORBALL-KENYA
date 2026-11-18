import { gsap, ScrollTrigger, prefersReduced } from "./core.js";

const COURT_SVG = `
<svg viewBox="0 0 800 500" fill="none" stroke="#00e5a0" stroke-width="2" aria-hidden="true">
  <rect x="20" y="20" width="760" height="460" rx="40" class="court-line"/>
  <line x1="400" y1="20" x2="400" y2="480" class="court-line"/>
  <circle cx="400" cy="250" r="70" class="court-line"/>
  <rect x="20" y="150" width="90" height="200" class="court-line"/>
  <rect x="690" y="150" width="90" height="200" class="court-line"/>
</svg>`;

export function initSvgCourt(target) {
  const host = document.querySelector(target);
  if (!host) return;
  host.innerHTML = COURT_SVG;
  const lines = host.querySelectorAll(".court-line");

  if (prefersReduced || !gsap) {
    lines.forEach(l => { l.style.strokeDasharray = "none"; });
    return;
  }

  lines.forEach(line => {
    const len = line.getTotalLength ? line.getTotalLength() : 1200;
    line.style.strokeDasharray = len;
    line.style.strokeDashoffset = len;
  });

  gsap.to(lines, {
    strokeDashoffset: 0,
    duration: 1.6,
    ease: "power2.inOut",
    stagger: .15,
    scrollTrigger: { trigger: host, start: "top 75%", once: true }
  });
}
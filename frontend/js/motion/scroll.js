import { gsap, ScrollTrigger, prefersReduced } from "./core.js";

/** IntersectionObserver reveal — cheap, always available */
export function initReveals(root = document) {
  const els = root.querySelectorAll(".reveal, .mask-reveal");
  if (prefersReduced) { els.forEach(el => el.classList.add("is-visible")); return; }

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("is-visible");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });

  els.forEach(el => io.observe(el));
}

/** Stagger cards in a grid */
export function staggerCards(selector, opts = {}) {
  if (!gsap) return;
  gsap.utils.toArray(selector).forEach(grid => {
    const items = grid.querySelectorAll(":scope > *");
    gsap.from(items, {
      y: 40, opacity: 0, duration: .8, ease: "power3.out",
      stagger: 0.09,
      scrollTrigger: { trigger: grid, start: "top 80%", once: true },
      ...opts
    });
  });
}

/** Split headline into word spans and animate */
export function splitHeadline(el) {
  if (!el || prefersReduced) return;
  el.innerHTML = el.textContent
    .split(" ")
    .map(w => `<span class="split-word"><span>${w}</span></span>`)
    .join(" ");
}

export function headlineReveal(selector) {
  document.querySelectorAll(selector).forEach(el => {
    splitHeadline(el);
    const trigger = { trigger: el, start: "top 85%", once: true };
    if (gsap) {
      gsap.to(el.querySelectorAll(".split-word > span"), {
        y: 0, duration: .9, ease: "power4.out", stagger: .05, scrollTrigger: trigger
      });
    } else {
      el.classList.add("is-visible");
    }
  });
}

/** Multi-layer parallax */
export function initParallax() {
  if (!gsap || prefersReduced) return;
  document.querySelectorAll("[data-parallax]").forEach(el => {
    const speed = parseFloat(el.dataset.parallax) || 0.3;
    gsap.to(el, {
      yPercent: speed * 100,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true }
    });
  });
}

/** Pinned storytelling sections */
export function initPins() {
  if (!gsap || prefersReduced) return;
  document.querySelectorAll("[data-pin]").forEach(section => {
    const inner = section.querySelector("[data-pin-inner]");
    ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: `+=${window.innerHeight * 1.2}`,
      pin: inner,
      scrub: 1,
      anticipatePin: 1
    });
  });
}

/** Horizontal showcase */
export function initHorizontal(selector) {
  if (!gsap || prefersReduced) return;
  document.querySelectorAll(selector).forEach(track => {
    const distance = track.scrollWidth - window.innerWidth;
    if (distance <= 0) return;
    gsap.to(track, {
      x: -distance, ease: "none",
      scrollTrigger: {
        trigger: track.parentElement,
        start: "top top", end: `+=${distance}`,
        pin: true, scrub: 1, invalidateOnRefresh: true
      }
    });
  });
}
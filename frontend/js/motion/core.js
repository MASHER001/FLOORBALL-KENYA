// js/motion/core.js
// Central motion orchestrator. Gates every effect behind
// reduced-motion + performance checks, owns GSAP loading,
// and exposes a global cleanup registry so pages can tear
// down listeners/RAF loops when they unmount.

/* ============================================================
   Environment detection
   ============================================================ */

export const prefersReduced = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

export const isMobile = window.matchMedia("(max-width: 768px)").matches;

export const isLowPower =
  isMobile ||
  (navigator.hardwareConcurrency ?? 8) <= 4 ||
  (navigator.deviceMemory ?? 8) <= 2;

// WebGL availability — checked lazily, never throws
export function hasWebGL() {
  if (typeof WebGLRenderingContext === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (c.getContext("webgl") || c.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

// Whether heavy effects (Three.js, pins, horizontal) are worth running
export const canRunHeavy = !prefersReduced && !isLowPower && hasWebGL();

/* ============================================================
   GSAP loader — loaded once, shared across every module
   ============================================================ */

export let gsap = null;
export let ScrollTrigger = null;

let gsapPromise = null;

const GSAP_CDN =
  "https://cdn.jsdelivr.net/npm/gsap@3.12.5/index.js";
const ST_CDN =
  "https://cdn.jsdelivr.net/npm/gsap@3.12.5/ScrollTrigger.js";

export function loadGSAP() {
  if (prefersReduced) return Promise.resolve({ gsap: null, ScrollTrigger: null });
  if (gsapPromise) return gsapPromise;

  gsapPromise = (async () => {
    try {
      const [gMod, stMod] = await Promise.all([
        import(GSAP_CDN),
        import(ST_CDN)
      ]);
      gsap = gMod.default ?? gMod.gsap ?? gMod;
      ScrollTrigger =
        stMod.default ?? stMod.ScrollTrigger ?? stMod;
      if (ScrollTrigger && ScrollTrigger.registerPlugin) {
        ScrollTrigger.registerPlugin(ScrollTrigger);
      }
      // ScrollTrigger is registered via gsap.registerPlugin below
      if (gsap?.registerPlugin && ScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger);
      }
    } catch (err) {
      console.warn("[motion] GSAP failed to load, falling back to CSS", err);
      gsap = null;
      ScrollTrigger = null;
    }
    return { gsap, ScrollTrigger };
  })();

  return gsapPromise;
}

/* ============================================================
   Cleanup registry
   Every module registers teardown functions here. Pages call
   cleanupAll() on pagehide so Three.js contexts, RAF loops and
   listeners don't leak between navigations.
   ============================================================ */

const cleaners = new Set();

export function onCleanup(fn) {
  if (typeof fn === "function") cleaners.add(fn);
  return () => cleaners.delete(fn);
}

export function cleanupAll() {
  cleaners.forEach((fn) => {
    try { fn(); } catch (e) { console.warn("[motion] cleanup error", e); }
  });
  cleaners.clear();
  if (ScrollTrigger?.getAll) {
    ScrollTrigger.getAll().forEach((t) => t.kill());
  }
}

/* ============================================================
   Tiny animation helpers shared by modules
   ============================================================ */

/** requestAnimationFrame loop with automatic cleanup registration */
export function rafLoop(tick) {
  let id;
  let active = true;
  const step = (t) => {
    if (!active) return;
    tick(t);
    id = requestAnimationFrame(step);
  };
  id = requestAnimationFrame(step);
  const stop = () => {
    active = false;
    cancelAnimationFrame(id);
  };
  onCleanup(stop);
  return stop;
}

/** Debounced resize that also refreshes ScrollTrigger */
export function onResize(fn) {
  let t;
  const handler = () => {
    clearTimeout(t);
    t = setTimeout(() => {
      fn();
      if (ScrollTrigger?.refresh) ScrollTrigger.refresh();
    }, 150);
  };
  window.addEventListener("resize", handler);
  onCleanup(() => window.removeEventListener("resize", handler));
}

/** Wait for DOM ready (safe if already loaded) */
export function domReady(fn) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fn, { once: true });
  } else {
    fn();
  }
}

/* ============================================================
   Page lifecycle hooks
   Auto-cleanup on pagehide/visibilitychange so GSAP and Three
   don't keep firing after navigation.
   ============================================================ */

window.addEventListener("pagehide", cleanupAll);

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden" && ScrollTrigger) {
    ScrollTrigger.getAll().forEach((t) => t.disable(false));
  } else if (document.visibilityState === "visible" && ScrollTrigger) {
    ScrollTrigger.getAll().forEach((t) => t.enable(false));
  }
});
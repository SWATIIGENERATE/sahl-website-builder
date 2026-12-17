import { useEffect, useState, type RefObject } from "react";
import { useSite } from "./context";

/**
 * Scroll-linked motion for the richer layouts (stage hero, steps, reveal
 * story, cups menu, crossing bands). One shared, passive scroll listener
 * writes a few CSS variables on each registered element, once per frame:
 *
 * - `--p`  progress 0..1 (see ScrollMode)
 * - `--v`  smoothed scroll velocity, about -1..1 (crossing bands)
 *
 * Styles read them with calc(), so React never re-renders on scroll. Nothing
 * is registered for reduced motion or when the site's motion is not "rich",
 * and every layout looks finished with the variables at their defaults.
 */

/**
 * - through: 0 when the element's top enters at the bottom of the screen, 1 when its bottom leaves at the top.
 * - pin: 0 when its top reaches the top of the screen, 1 when its bottom reaches the bottom (for tall sections with a sticky child).
 * - exit: 0 while its top is at the top of the screen, 1 once it has scrolled fully out (heroes).
 */
export type ScrollMode = "through" | "pin" | "exit";

type Entry = { el: HTMLElement; mode: ScrollMode; last: number; onProgress?: (p: number) => void };

const entries = new Set<Entry>();
let frame = 0;
let lastY = 0;
let lastT = 0;
let velocity = 0;
let listening = false;

function measure() {
  frame = 0;
  const vh = window.innerHeight;
  const now = performance.now();
  const y = window.scrollY;
  const dt = Math.max(16, now - lastT);
  // Pixels per millisecond, eased so the bands speed up and settle smoothly.
  const raw = Math.max(-1, Math.min(1, (y - lastY) / dt / 3));
  velocity += (raw - velocity) * 0.2;
  if (Math.abs(velocity) < 0.001) velocity = 0;
  lastY = y;
  lastT = now;
  for (const e of entries) {
    const r = e.el.getBoundingClientRect();
    if (r.bottom < -vh || r.top > vh * 2) continue;
    let p: number;
    if (e.mode === "pin") p = -r.top / Math.max(1, r.height - vh);
    else if (e.mode === "exit") p = -r.top / Math.max(1, r.height);
    else p = (vh - r.top) / (vh + r.height);
    p = Math.max(0, Math.min(1, p));
    if (Math.abs(p - e.last) > 0.0005) {
      e.last = p;
      e.el.style.setProperty("--p", p.toFixed(4));
      e.onProgress?.(p);
    }
    e.el.style.setProperty("--v", velocity.toFixed(3));
  }
  // Keep easing the velocity back to zero after the page stops.
  if (velocity !== 0) frame = requestAnimationFrame(measure);
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(measure);
}

function listen() {
  if (listening) return;
  listening = true;
  lastY = window.scrollY;
  lastT = performance.now();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
}

function unlisten() {
  if (!listening || entries.size) return;
  listening = false;
  window.removeEventListener("scroll", schedule);
  window.removeEventListener("resize", schedule);
}

/** Whether the guest asked their system for less motion. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

/**
 * True when the site uses rich motion and the guest has not asked for less.
 * False on the server and the first client render, so markup always starts
 * from the calm, finished state.
 */
export function useRichMotion(): boolean {
  const { site } = useSite();
  const reduced = usePrefersReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted && site.theme.motion === "rich" && !reduced;
}

/** Writes --p (and --v) on the element while it is near the screen. */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, mode: ScrollMode, enabled: boolean, onProgress?: (p: number) => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    const entry: Entry = { el, mode, last: -1, onProgress };
    entries.add(entry);
    listen();
    schedule();
    return () => {
      entries.delete(entry);
      el.style.removeProperty("--p");
      el.style.removeProperty("--v");
      unlisten();
    };
    // onProgress is read through the entry; a new function each render is fine.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, mode, enabled]);
}

/**
 * Pointer position over an element as --mx and --my (-1..1 from its centre),
 * for gentle parallax and card tilt. Mouse and pen only.
 */
export function usePointerVars(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    let raf = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      raf = 0;
      el.style.setProperty("--mx", x.toFixed(3));
      el.style.setProperty("--my", y.toFixed(3));
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      x = ((e.clientX - r.left) / r.width) * 2 - 1;
      y = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const leave = () => {
      x = 0;
      y = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.style.removeProperty("--mx");
      el.style.removeProperty("--my");
    };
  }, [ref, enabled]);
}

/**
 * Sends a copy of a photo flying from where it is to the cart button in the
 * header, the way delivery apps confirm an add. Does nothing for reduced
 * motion or when no cart button is on screen.
 */
export function flyToCart(from: HTMLElement | null) {
  if (!from || typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const target = Array.from(document.querySelectorAll<HTMLElement>('button[aria-label^="Cart"]')).find((b) => {
    const r = b.getBoundingClientRect();
    return r.width > 0 && r.top >= 0 && r.bottom <= window.innerHeight;
  });
  if (!target) return;
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const size = Math.min(a.width, a.height, 140);
  const ghost = from.cloneNode(true) as HTMLElement;
  Object.assign(ghost.style, {
    position: "fixed",
    margin: "0",
    right: "auto",
    bottom: "auto",
    left: `${a.left + a.width / 2 - size / 2}px`,
    top: `${a.top + a.height / 2 - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: "999px",
    overflow: "hidden",
    zIndex: "9999",
    pointerEvents: "none",
    boxShadow: "0 18px 40px -12px rgba(0,0,0,.45)",
  });
  document.body.appendChild(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  // An arc: up a little first, then down into the cart.
  const anim = ghost.animate(
    [
      { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 90}px) scale(.62) rotate(-140deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(.12) rotate(-300deg)`, opacity: 0.6 },
    ],
    { duration: 760, easing: "cubic-bezier(.55,.05,.35,1)" },
  );
  anim.onfinish = () => ghost.remove();
  anim.oncancel = () => ghost.remove();
}

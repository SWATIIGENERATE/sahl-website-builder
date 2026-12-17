import { useEffect, useRef } from "react";
import { css } from "styled-system/css";
import type { SectionOf } from "~/lib/site/schema";
import { useRichMotion, useScrollProgress } from "../motion";
import { headingStyle } from "../ui";

/** An endless scrolling band of words. Pauses on hover and for reduced motion. */
export function Marquee({ section }: { section: SectionOf<"marquee"> }) {
  if (section.variant === "cross") return <CrossMarquee section={section} />;
  // Two identical halves, so moving by -50% loops seamlessly.
  const run = [...section.items, ...section.items];
  return (
    <section
      aria-label={section.items.join(", ")}
      className={css({ bg: "site.primary", color: "site.onPrimary", overflow: "hidden", py: { base: "5", md: "7" }, transform: "rotate(-1.2deg)", mx: "-2", my: "6" })}
    >
      <div
        aria-hidden
        className={css({
          display: "flex",
          w: "max-content",
          animation: "marquee 32s linear infinite",
          _hover: { animationPlayState: "paused" },
          _motionOff: { animation: "none" },
        })}
      >
        {[0, 1].map((half) => (
          <div key={half} className={css({ display: "flex", flexShrink: 0 })}>
            {run.map((word, i) => (
              <span key={i} className={css(headingStyle, { fontSize: { base: "2xl", md: "4xl" }, display: "inline-flex", alignItems: "center", gap: { base: "6", md: "10" }, pr: { base: "6", md: "10" }, whiteSpace: "nowrap" })}>
                {word}
                <span className={css({ color: "site.accent", fontSize: "0.7em" })}>✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

/**
 * Two bands of words crossing like tape. They drift on their own, in
 * opposite directions, and speed up (and turn round) with the guest's
 * scrolling. Still for reduced motion.
 */
export function CrossMarquee({ section }: { section: SectionOf<"marquee"> }) {
  const rich = useRichMotion();
  const ref = useRef<HTMLElement>(null);
  const a = useRef<HTMLDivElement>(null);
  const b = useRef<HTMLDivElement>(null);
  useScrollProgress(ref, "through", rich);

  useEffect(() => {
    const root = ref.current;
    if (!rich || !root) return;
    let raf = 0;
    let x = 0;
    let dir = 1;
    let last = performance.now();
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = !!e?.isIntersecting));
    io.observe(root);
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(64, now - last);
      last = now;
      if (!visible) return;
      const v = parseFloat(root.style.getPropertyValue("--v") || "0");
      if (Math.abs(v) > 0.02) dir = v > 0 ? 1 : -1;
      x += (0.05 + Math.abs(v) * 1.6) * dt * dir;
      for (const [el, sign] of [[a.current, 1], [b.current, -1]] as const) {
        if (!el) continue;
        const half = el.scrollWidth / 2;
        const pos = (((x * sign) % half) + half) % half;
        el.style.transform = `translate3d(${-pos}px,0,0)`;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [rich]);

  const run = [...section.items, ...section.items];
  const band = (ref: React.RefObject<HTMLDivElement | null>, tone: "primary" | "accent") => (
    <div
      aria-hidden
      className={css({
        position: "relative",
        overflow: "hidden",
        py: { base: "3.5", md: "5" },
        w: "112%",
        ml: "-6%",
        boxShadow: "0 18px 40px -24px rgba(0,0,0,.4)",
      })}
      style={tone === "primary" ? { background: "var(--colors-site-primary)", color: "var(--colors-site-on-primary)", transform: "rotate(-4deg)" } : { background: "var(--colors-site-accent)", color: "var(--colors-site-bg)", transform: "rotate(3deg)", marginTop: "-3.2rem" }}
    >
      <div ref={ref} className={css({ display: "flex", w: "max-content", willChange: "transform" })}>
        {[0, 1].map((half) => (
          <div key={half} className={css({ display: "flex", flexShrink: 0 })}>
            {run.map((word, i) => (
              <span key={i} className={css(headingStyle, { fontSize: { base: "2xl", md: "5xl" }, display: "inline-flex", alignItems: "center", gap: { base: "5", md: "8" }, pr: { base: "5", md: "8" }, whiteSpace: "nowrap", textTransform: "uppercase" })}>
                {word}
                <svg width="0.6em" height="0.6em" viewBox="0 0 100 100" aria-hidden>
                  <path d="M50 4c4 26 16 38 46 46-30 8-42 20-46 46-4-26-16-38-46-46 30-8 42-20 46-46Z" fill="currentColor" />
                </svg>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <section ref={ref} aria-label={section.items.join(", ")} className={css({ overflow: "hidden", py: { base: "14", md: "20" } })}>
      {band(a, "primary")}
      {band(b, "accent")}
    </section>
  );
}

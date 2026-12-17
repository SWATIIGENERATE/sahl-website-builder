import { useRef, type CSSProperties } from "react";
import { css } from "styled-system/css";
import { resized } from "~/lib/site/images";
import type { SectionOf } from "~/lib/site/schema";
import { useRichMotion, useScrollProgress } from "../motion";
import { coverImage, eyebrow, headingStyle } from "../ui";

/**
 * The story lights up as you read: the big statement starts faint and each
 * word comes to full colour as the section scrolls by, while the photo
 * opens from a small circle into a wide rounded frame. Without rich motion
 * the words and photo are simply shown.
 */
export function AboutReveal({ section }: { section: SectionOf<"about"> }) {
  const rich = useRichMotion();
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, "through", rich);
  const words = section.heading.trim().split(/\s+/);
  const n = words.length;

  return (
    <section ref={ref} id="about" data-rich={rich || undefined} className={css({ px: { base: "5", md: "8" }, py: { base: "20", md: "32" }, overflow: "hidden" })}>
      <div className={css({ maxW: "6xl", mx: "auto" })}>
        {section.eyebrow && (
          <p data-reveal className={eyebrow}>
            {section.eyebrow}
          </p>
        )}
        <h2 aria-label={section.heading} className={css(headingStyle, { fontSize: "clamp(2.2rem, 5.6vw, 5.2rem)", lineHeight: "1.02", color: "site.text" })}>
          {words.map((w, i) => (
            <span
              key={i}
              aria-hidden
              className={css({
                transition: "opacity .25s linear, color .25s linear",
                // Each word reaches full colour in turn between 15% and 55% of the scroll.
                "[data-rich] &": { opacity: "clamp(0.14, calc((var(--p, 0) - .15) / .4 * var(--n) - var(--i) + 1), 1)" },
              })}
              style={{ "--i": i, "--n": n } as CSSProperties}
            >
              {w}
              {i < n - 1 ? " " : ""}
            </span>
          ))}
        </h2>

        <div className={css({ display: "grid", gridTemplateColumns: { base: "1fr", md: "1.3fr 1fr" }, gap: { base: "8", md: "14" }, alignItems: "end", mt: { base: "10", md: "16" } })}>
          {section.image && (
            <div
              className={css({
                position: "relative",
                aspectRatio: { base: "4 / 3", md: "16 / 11" },
                overflow: "hidden",
                rounded: "calc(var(--radii-site) + 8px)",
                "[data-rich] &": {
                  clipPath: "inset(calc((1 - min(1, max(0, (var(--p, 1) - .25) / .35))) * 32%) calc((1 - min(1, max(0, (var(--p, 1) - .25) / .35))) * 32%) round calc(var(--radii-site) + 8px + (1 - min(1, max(0, (var(--p, 1) - .25) / .35))) * 400px))",
                },
              })}
            >
              <img
                src={resized(section.image, 1400)}
                alt=""
                loading="lazy"
                className={css({ "[data-rich] &": { transform: "scale(calc(1.25 - min(1, max(0, (var(--p, 1) - .25) / .35)) * .25))" } }) + " " + coverImage}
              />
            </div>
          )}
          <div data-reveal>
            <p className={css({ color: "site.muted", fontSize: { base: "md", md: "lg" }, lineHeight: "1.75", whiteSpace: "pre-line" })}>{section.body}</p>
            {section.signature && <p className={css({ mt: "6", fontFamily: "var(--fonts-site-accent)", fontSize: "2xl", color: "site.primary" })}>{section.signature}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

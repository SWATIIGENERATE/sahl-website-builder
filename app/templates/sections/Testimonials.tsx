import { useEffect, useState } from "react";
import { NotesGrid, NotesTestimonials } from "./Velvet";
import { DashReviews } from "./Basket";
import { InkReviews } from "./Umami";
import { SmokeReviews } from "./Smoke";
import { FolioReviews } from "./Verso";
import { css, cx } from "styled-system/css";
import { resized } from "~/lib/site/images";
import { Ornament } from "../Ornament";
import { eyebrow } from "../ui";
import { PressReviews, PressReviewsGrid } from "./Editorial";
import { AvatarReviews, BubbleReviews, TicketReviews } from "./Kits";
import type { SectionOf } from "~/lib/site/schema";
import { headingStyle, sectionHeading, sectionInner, sectionWrap } from "../ui";

/**
 * Quote cards: a swipeable row on phones and tablets, a grid on desktop.
 * `grid` (the Reviews page) shows every quote in a wrapping grid instead.
 */
export function Testimonials({ section, grid = false }: { section: SectionOf<"testimonials">; grid?: boolean }) {
  if (section.variant === "folio") return <FolioReviews section={section} grid={grid} />;
  if (section.items.length === 0) return null;
  if (section.variant === "notes") return grid ? <NotesGrid section={section} /> : <NotesTestimonials section={section} />;
  if (section.variant === "dash") return <DashReviews section={section} grid={grid} />;
  if (section.variant === "ink") return <InkReviews section={section} grid={grid} />;
  if (section.variant === "smoke") return <SmokeReviews section={section} grid={grid} />;
  if (section.variant === "spotlight" && !grid) return <Spotlight section={section} />;
  if (section.variant === "press") return grid ? <PressReviewsGrid section={section} /> : <PressReviews section={section} />;
  if (section.variant === "bubbles") return <BubbleReviews section={section} grid={grid} />;
  if (section.variant === "tickets") return <TicketReviews section={section} grid={grid} />;
  if (section.variant === "avatars") return <AvatarReviews section={section} grid={grid} />;
  return (
    <section className={sectionWrap}>
      <div className={sectionInner}>
        {section.heading && (
          <h2 data-reveal className={sectionHeading}>
            {section.heading}
          </h2>
        )}
        <ul
          className={grid ? css({ display: "grid", gap: { base: "4", md: "6" }, gridTemplateColumns: { base: "1fr", md: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" }, "& > li": { flex: "initial!" } }) : css({
            display: { base: "flex", lg: "grid" },
            gap: { base: "4", lg: "6" },
            gridAutoFlow: { lg: "column" },
            gridAutoColumns: { lg: "1fr" },
            overflowX: { base: "auto", lg: "visible" },
            scrollSnapType: "x mandatory",
            scrollbarWidth: "none",
            mx: { base: "-5", md: "-8", lg: "0" },
            px: { base: "5", md: "8", lg: "0" },
            scrollPaddingInline: { base: "5", md: "8" },
            pb: { base: "2", lg: "0" },
          })}
        >
          {section.items.map((t, i) => (
            <li
              key={i}
              data-reveal
              style={{ transitionDelay: `${i * 100}ms` }}
              className={css({
                flex: { base: "0 0 85%", sm: "0 0 60%", md: "0 0 46%", lg: "initial" },
                scrollSnapAlign: "start",
                bg: "site.surface",
                borderWidth: "1px",
                borderColor: "site.border",
                rounded: "site",
                p: { base: "7", md: "10" },
                display: "flex",
                flexDir: "column",
                gap: "6",
              })}
            >
              <span aria-hidden className={css(headingStyle, { fontSize: "6xl", lineHeight: "0.6", color: "site.accent", h: "6" })}>
                “
              </span>
              <blockquote className={css(headingStyle, { fontSize: { base: "xl", md: "2xl" }, lineHeight: "1.35", flex: "1" })}>{t.quote}</blockquote>
              <p className={css({ fontSize: "sm", color: "site.muted", display: "flex", alignItems: "center", gap: "3" })}>
                <span className={css({ w: "6", h: "1px", bg: "site.muted" })} />
                {t.author}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** One quote at a time over a still photo, changing every few seconds, with dots to pick. */
function Spotlight({ section }: { section: SectionOf<"testimonials"> }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = section.items.length;
  useEffect(() => {
    if (paused || count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 6500);
    return () => clearInterval(t);
  }, [paused, count]);
  return (
    <section
      aria-roledescription="carousel"
      aria-label={section.heading || "Reviews"}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      className={css({ position: "relative", color: "white", py: { base: "20", md: "32" }, px: { base: "5", md: "8" }, bg: "#14110e", bgSize: "cover", bgPosition: "center", bgAttachment: { base: "scroll", lg: "fixed" }, isolation: "isolate", textAlign: "center" })}
      style={section.image ? { backgroundImage: `url("${resized(section.image, 2000)}")` } : undefined}
    >
      <div aria-hidden className={css({ position: "absolute", inset: "0", bg: "rgba(12,10,8,.74)", zIndex: "-1" })} />
      <div className={css({ maxW: "4xl", mx: "auto", display: "flex", flexDir: "column", alignItems: "center" })}>
        {section.heading && <p className={cx(eyebrow, css({ color: "site.accent!" }))}>{section.heading}</p>}
        <span aria-hidden className={css(headingStyle, { fontSize: { base: "7xl", md: "8xl" }, lineHeight: "0.5", color: "site.accent", h: { base: "8", md: "10" }, mt: "4" })}>
          “
        </span>
        <div className={css({ display: "grid", w: "full", mt: "6" })}>
          {section.items.map((t, i) => (
            <figure
              key={i}
              aria-hidden={i !== index}
              className={cx(
                css({ gridArea: "1 / 1", transition: "opacity .8s ease, transform .8s cubic-bezier(.2,.7,.2,1)", display: "flex", flexDir: "column", alignItems: "center" }),
                i === index ? css({ opacity: 1, transform: "none" }) : css({ opacity: 0, transform: "translateY(14px)", pointerEvents: "none" }),
              )}
            >
              <div aria-label="5 out of 5 stars" className={css({ color: "site.accent", letterSpacing: "0.3em", fontSize: "sm", mb: "5" })}>
                ★★★★★
              </div>
              <blockquote className={css(headingStyle, { fontSize: { base: "2xl", md: "4xl" }, lineHeight: "1.35", fontStyle: "italic", maxW: "32ch", textWrap: "balance" })}>{t.quote}</blockquote>
              <Ornament always className={css({ mt: "8", mb: "4" })} />
              <figcaption className={css({ fontSize: "sm", letterSpacing: "0.2em", textTransform: "uppercase", opacity: 0.85 })}>{t.author}</figcaption>
            </figure>
          ))}
        </div>
        {count > 1 && (
          <div className={css({ display: "flex", gap: "2.5", mt: "10" })}>
            {section.items.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Show review ${i + 1} of ${count}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className={cx(css({ h: "2", rounded: "full", cursor: "pointer", transition: "all .3s" }), i === index ? css({ w: "8", bg: "site.accent" }) : css({ w: "2", bg: "rgba(255,255,255,.4)", _hover: { bg: "white" } }))}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

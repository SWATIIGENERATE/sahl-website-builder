import { useEffect, useRef, useState } from "react";
import { FolioHighlights } from "./Verso";
import { SealsHighlights } from "./Velvet";
import { DashHighlights } from "./Basket";
import { InkHighlights } from "./Umami";
import { SmokeHighlights } from "./Smoke";
import { css, cx } from "styled-system/css";
import { resized } from "~/lib/site/images";
import type { SectionOf } from "~/lib/site/schema";
import { headingStyle } from "../ui";
import { Steps } from "./Steps";
import { PillsHighlights, StickersHighlights, TilesHighlights } from "./Kits";

/** A strip of short facts: "30 min delivery", "48 h dough" and so on. */
export function Highlights({ section }: { section: SectionOf<"highlights"> }) {
  if (section.variant === "folio") return <FolioHighlights section={section} />;
  if (section.variant === "seals") return <SealsHighlights section={section} />;
  if (section.variant === "dash") return <DashHighlights section={section} />;
  if (section.variant === "ink") return <InkHighlights section={section} />;
  if (section.variant === "smoke") return <SmokeHighlights section={section} />;
  if (section.variant === "band") return <Band section={section} />;
  if (section.variant === "steps") return <Steps section={section} />;
  if (section.variant === "stickers") return <StickersHighlights section={section} />;
  if (section.variant === "tiles") return <TilesHighlights section={section} />;
  if (section.variant === "pills") return <PillsHighlights section={section} />;
  return (
    <section className={css({ px: { base: "5", md: "8" }, py: { base: "12", md: "16" } })}>
      <ul
        style={{ gridTemplateColumns: `repeat(${Math.max(1, Math.min(section.items.length, 4))}, minmax(0, 1fr))` }}
        className={css({
          maxW: "7xl",
          mx: "auto",
          display: "grid",
          borderTopWidth: "1px",
          borderBottomWidth: "1px",
          borderColor: "site.border",
        })}
      >
        {section.items.map((item, i) => (
          <li
            key={i}
            data-reveal
            style={{ transitionDelay: `${i * 90}ms` }}
            className={css({
              py: { base: "6", md: "10" },
              px: { base: "3", md: "6" },
              _first: { pl: "0" },
              borderColor: "site.border",
              borderLeftWidth: i ? "1px" : "0",
            })}
          >
            <p className={css(headingStyle, { fontSize: { base: "2xl", sm: "4xl", md: "5xl" }, color: "site.primary" })}>{item.title}</p>
            <p className={css({ color: "site.muted", mt: "2", fontSize: { base: "xs", sm: "sm", md: "md" }, lineHeight: "1.45" })}>{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Big numbers over a fixed photo (it stays still while the page scrolls).
 * Numbers count up the first time the band comes into view.
 */
function Band({ section }: { section: SectionOf<"highlights"> }) {
  return (
    <section
      className={css({
        position: "relative",
        color: "white",
        py: { base: "20", md: "28" },
        px: { base: "5", md: "8" },
        bg: "#14110e",
        bgSize: "cover",
        bgPosition: "center",
        bgAttachment: { base: "scroll", lg: "fixed" },
        isolation: "isolate",
      })}
      style={section.image ? { backgroundImage: `url("${resized(section.image, 2000)}")` } : undefined}
    >
      <div aria-hidden className={css({ position: "absolute", inset: "0", bg: "rgba(12,10,8,.68)", zIndex: "-1" })} />
      <ul
        style={{ "--cols": Math.max(2, Math.min(section.items.length, 4)) } as React.CSSProperties}
        className={css({ maxW: "6xl", mx: "auto", display: "grid", gridTemplateColumns: { base: "repeat(2, 1fr)", md: "repeat(var(--cols), 1fr)" }, gap: { base: "10", md: "6" } })}
      >
        {section.items.map((item, i) => (
          <li key={i} data-reveal style={{ transitionDelay: `${i * 110}ms` }} className={cx(css({ textAlign: "center", display: "flex", flexDir: "column", alignItems: "center", gap: "3" }))}>
            <span aria-hidden className={css({ w: "10", h: "1px", bg: "site.accent" })} />
            <CountUp text={item.title} className={css(headingStyle, { fontSize: { base: "4xl", md: "5xl", "2xl": "6xl" }, whiteSpace: "nowrap", lineHeight: "1", color: "white" })} />
            <p className={css({ fontSize: { base: "xs", md: "sm" }, letterSpacing: "0.18em", textTransform: "uppercase", opacity: 0.8, maxW: "22ch", lineHeight: "1.6" })}>{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** "25+" counts 0 → 25 and keeps the "+"; text without a number is shown as is. */
function CountUp({ text, className }: { text: string; className: string }) {
  const match = text.match(/^(\D*)(\d[\d,]*)(.*)$/);
  const target = match ? Number(match[2]!.replace(/,/g, "")) : 0;
  const ref = useRef<HTMLParagraphElement>(null);
  const [value, setValue] = useState<number | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!match || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setValue(0);
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 1600);
        setValue(Math.round(target * (1 - (1 - t) ** 3)));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [text]); // eslint-disable-line react-hooks/exhaustive-deps
  // Keep the number's own style: "18,000" counts with commas, "1998" without.
  const grouped = match ? match[2]!.includes(",") : false;
  const shown = match && value !== null ? `${match[1]}${grouped ? value.toLocaleString("en") : value}${match[3]}` : text;
  return (
    <p ref={ref} className={className} aria-label={text}>
      <span aria-hidden>{shown}</span>
    </p>
  );
}

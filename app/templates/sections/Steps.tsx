import { useRef, useState, type CSSProperties } from "react";
import { css, cx } from "styled-system/css";
import type { SectionOf } from "~/lib/site/schema";
import { useRichMotion, useScrollProgress } from "../motion";
import { Sticker } from "../Stickers";
import { headingStyle } from "../ui";

/**
 * How it works, told as you scroll: the section pins to the screen while a
 * takeaway cup fills up, the big step number rolls over like a counter and
 * each step comes into focus in turn. Clicking a step below jumps to it.
 * Without rich motion it is a plain row of numbered steps beside a full cup.
 */
export function Steps({ section }: { section: SectionOf<"highlights"> }) {
  const rich = useRichMotion();
  const ref = useRef<HTMLElement>(null);
  const items = section.items;
  const n = Math.max(1, items.length);
  const [active, setActive] = useState(0);
  useScrollProgress(ref, "pin", rich, (p) => setActive(Math.min(n - 1, Math.floor(p * n * 0.999))));

  function jump(i: number) {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + span * ((i + 0.5) / n), behavior: "smooth" });
  }

  if (!rich) {
    return (
      <section className={css({ px: { base: "5", md: "8" }, py: { base: "16", md: "24" } })}>
        <div className={css({ maxW: "7xl", mx: "auto", display: "grid", gap: { base: "10", md: "14" }, gridTemplateColumns: { base: "1fr", lg: "auto 1fr" }, alignItems: "center" })}>
          <div className={css({ w: { base: "40", md: "56" }, mx: "auto" })}>
            <FillCup still />
          </div>
          <ol className={css({ display: "grid", gap: { base: "6", md: "8" }, gridTemplateColumns: { base: "1fr", md: `repeat(${Math.min(n, 4)}, minmax(0, 1fr))` } })}>
            {items.map((s, i) => (
              <li key={i} data-reveal style={{ transitionDelay: `${i * 100}ms` }} className={css({ borderTopWidth: "2px", borderColor: "site.text", pt: "5" })}>
                <span className={css(headingStyle, { display: "block", fontSize: "5xl", color: "site.primary", lineHeight: "1" })}>{String(i + 1).padStart(2, "0")}</span>
                <h3 className={css(headingStyle, { fontSize: { base: "2xl", md: "3xl" }, mt: "4" })}>{s.title}</h3>
                <p className={css({ color: "site.muted", mt: "2", lineHeight: "1.6" })}>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className={css({ position: "relative" })} style={{ height: `${n * 85 + 70}vh` }}>
      <div className={css({ position: "sticky", top: "0", h: "100svh", overflow: "hidden", display: "flex", flexDir: "column", justifyContent: "center", px: { base: "5", md: "8" }, py: { base: "6", md: "10" } })}>
        {/* Giant faint number behind */}
        <div
          aria-hidden
          className={css({ position: "absolute", inset: "0", display: "grid", placeItems: "center", pointerEvents: "none", zIndex: "0" })}
        >
          <span
            className={css(headingStyle, { fontSize: "min(70vw, 62vh)", lineHeight: "1", color: "transparent", WebkitTextStroke: "2px color-mix(in srgb, var(--colors-site-text) 9%, transparent)", transform: "translateY(calc((var(--p, 0) - .5) * -12vh))" })}
          >
            {String(active + 1).padStart(2, "0")}
          </span>
        </div>

        <div
          className={css({
            position: "relative",
            zIndex: "1",
            maxW: "7xl",
            mx: "auto",
            w: "full",
            display: "grid",
            gridTemplateColumns: { base: "1fr", md: "auto 1fr", lg: "1fr auto 1fr" },
            gridTemplateAreas: { base: '"cup" "text"', md: '"cup text"', lg: '"num cup text"' },
            gap: { base: "6", md: "12", lg: "16" },
            alignItems: "center",
          })}
        >
          {/* Rolling counter */}
          <div aria-hidden className={css({ gridArea: "num", hideBelow: "lg", display: "flex", alignItems: "flex-start", justifyContent: "flex-end", gap: "3" })}>
            <span className={css(headingStyle, { fontSize: "9rem", lineHeight: "1", h: "1em", overflow: "hidden", display: "flex", color: "site.primary" })}>
              <span>0</span>
              <span className={css({ display: "flex", flexDir: "column", transition: "transform .8s cubic-bezier(.3,1.4,.5,1)" })} style={{ transform: `translateY(${-active}em)` }}>
                {items.map((_, i) => (
                  <span key={i} className={css({ h: "1em" })}>
                    {i + 1}
                  </span>
                ))}
              </span>
            </span>
            <span className={css({ fontWeight: "700", color: "site.muted", mt: "4", fontSize: "lg" })}>/ {String(n).padStart(2, "0")}</span>
          </div>

          {/* The cup fills as you scroll */}
          <div className={css({ gridArea: "cup", w: { base: "min(46vw, 34vh)", md: "min(30vw, 50vh)", lg: "min(24vw, 56vh)" }, mx: "auto", position: "relative" })}>
            <FillCup />
            <span aria-hidden className={css({ position: "absolute", top: "-4%", right: "-14%", transform: "rotate(calc(var(--p, 0) * 160deg))" })}>
              <Sticker kind="sparkle" size={64} />
            </span>
            <span aria-hidden className={css({ position: "absolute", bottom: "10%", left: "-18%", transform: "translateY(calc(var(--p, 0) * -60px)) rotate(-10deg)" })}>
              <Sticker kind="bean" size={52} />
            </span>
          </div>

          {/* Step text: one in focus at a time */}
          <div className={css({ gridArea: "text", position: "relative", minH: { base: "10rem", md: "16rem" } })}>
            {items.map((s, i) => {
              const state = i === active ? "on" : i < active ? "past" : "next";
              return (
                <div
                  key={i}
                  aria-hidden={i !== active}
                  data-state={state}
                  className={css({
                    position: "absolute",
                    inset: "0",
                    display: "flex",
                    flexDir: "column",
                    justifyContent: "center",
                    textAlign: { base: "center", md: "left" },
                    transition: "opacity .6s cubic-bezier(.2,.7,.2,1), transform .8s cubic-bezier(.2,.7,.2,1), filter .6s",
                    "&[data-state=on]": { opacity: 1, transform: "none", filter: "none" },
                    "&[data-state=past]": { opacity: 0, transform: "translateY(-40px) scale(.96)", filter: "blur(10px)" },
                    "&[data-state=next]": { opacity: 0, transform: "translateY(40px) scale(.96)", filter: "blur(10px)" },
                  })}
                >
                  <span className={css({ fontWeight: "800", fontSize: "sm", letterSpacing: "0.2em", textTransform: "uppercase", color: "site.primary", hideFrom: "lg" })}>
                    Step {i + 1} of {n}
                  </span>
                  <h3 className={css(headingStyle, { fontSize: "clamp(2.2rem, 5vw, 4.4rem)", lineHeight: "1", mt: { base: "2", lg: "0" } })}>{s.title}</h3>
                  <p className={css({ color: "site.muted", fontSize: { base: "md", md: "xl" }, lineHeight: "1.55", mt: "4", maxW: "30ch", mx: { base: "auto", md: "0" } })}>{s.text}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Progress, and a way to jump to any step */}
        <ol className={css({ position: "relative", zIndex: "1", maxW: "7xl", mx: "auto", w: "full", display: "grid", gap: { base: "2", md: "4" }, mt: { base: "8", md: "14" } })} style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {items.map((s, i) => (
            <li key={i}>
              <button type="button" onClick={() => jump(i)} className={css({ w: "full", textAlign: "left", cursor: "pointer", _focusVisible: { outline: "2px solid", outlineColor: "site.primary", outlineOffset: "4px" } })}>
                <span className={css({ display: "block", h: "1", rounded: "full", overflow: "hidden", bg: "color-mix(in srgb, var(--colors-site-text) 14%, transparent)" })}>
                  <span
                    className={css({ display: "block", h: "full", bg: "site.primary", transformOrigin: "left" })}
                    style={{ transform: `scaleX(clamp(0, calc(var(--p, 0) * ${n} - ${i}), 1))` } as CSSProperties}
                  />
                </span>
                <span className={cx(css({ display: "block", mt: "3", fontSize: "sm", fontWeight: "700", transition: "color .3s", hideBelow: "md" }), i === active ? css({ color: "site.text" }) : css({ color: "site.muted" }))}>
                  {s.title}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/**
 * A clear takeaway cup with a straw. The drink inside rises with --p (full
 * when still), its surface ripples and the ice bobs along with it.
 */
function FillCup({ still }: { still?: boolean }) {
  const level = still ? "translateY(40px)" : "translateY(calc((1 - var(--p, 0)) * 140px + 20px))";
  const body = "M40 74h120l-15 168a10 10 0 0 1-10 9H65a10 10 0 0 1-10-9L40 74Z";
  return (
    <svg viewBox="0 0 200 260" className={css({ w: "full", h: "auto", display: "block", overflow: "visible", filter: "drop-shadow(0 30px 40px rgba(0,0,0,.18))" })} aria-hidden>
      <defs>
        <clipPath id="steps-cup">
          <path d={body} />
        </clipPath>
        <linearGradient id="steps-drink" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--colors-site-primary)" />
          <stop offset="1" stopColor="color-mix(in srgb, var(--colors-site-primary) 70%, #000)" />
        </linearGradient>
      </defs>
      {/* Straw, behind the front of the cup */}
      <path d="M118 6l-14 200" stroke="#17121c" strokeWidth="15" strokeLinecap="round" />
      <path d="M118 6l-14 200" stroke="var(--colors-site-accent)" strokeWidth="9" strokeLinecap="round" />
      {/* Clear cup */}
      <path d={body} fill="color-mix(in srgb, var(--colors-site-surface) 70%, transparent)" />
      <g clipPath="url(#steps-cup)">
        <g style={{ transform: level, transition: still ? undefined : "transform .25s linear" }}>
          <g className={css({ animation: "wave 5s linear infinite reverse", _motionOff: { animation: "none" } })} opacity=".45">
            <path d="M0 36q25-10 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0V330H0Z" fill="var(--colors-site-accent)" />
          </g>
          <g className={css({ animation: "wave 3.2s linear infinite", _motionOff: { animation: "none" } })}>
            <path d="M0 42q25-12 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0V330H0Z" fill="url(#steps-drink)" />
          </g>
          {/* Ice */}
          {[
            [62, 36, -12, 3.4],
            [100, 46, 10, 4.1],
            [128, 32, -4, 3.8],
          ].map(([x, y, r, t], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
              <rect x="-13" y="-13" width="26" height="26" rx="6" fill="rgba(255,255,255,.55)" stroke="#fff" strokeWidth="2.5" className={css({ animation: "wiggle ease-in-out infinite", transformOrigin: "center", transformBox: "fill-box", _motionOff: { animation: "none" } })} style={{ animationDuration: `${t}s` }} />
            </g>
          ))}
        </g>
      </g>
      {/* Shine */}
      <path d="M56 92l10 140" stroke="#fff" strokeOpacity=".55" strokeWidth="6" strokeLinecap="round" />
      {/* Outline */}
      <path d={body} fill="none" stroke="#17121c" strokeWidth="5" strokeLinejoin="round" />
      {/* Dome lid */}
      <path d="M30 74h140v-6a8 8 0 0 0-8-8H38a8 8 0 0 0-8 8v6Z" fill="var(--colors-site-surface)" stroke="#17121c" strokeWidth="5" strokeLinejoin="round" />
      <path d="M48 60c4-22 24-36 52-36s48 14 52 36" fill="color-mix(in srgb, var(--colors-site-surface) 60%, transparent)" stroke="#17121c" strokeWidth="5" strokeLinejoin="round" />
    </svg>
  );
}

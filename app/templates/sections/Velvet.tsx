import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { css, cx } from "styled-system/css";
import { FoodTypeMark } from "~/components/FoodTypeMark";
import { formatPrice } from "~/lib/sahl/pricing";
import type { SahlCategory, SahlItem } from "~/lib/sahl/types";
import { resized } from "~/lib/site/images";
import { canReserve, orderingOn, sectionFor } from "~/lib/site/pages";
import type { SectionOf } from "~/lib/site/schema";
import { useNavigation, useSite, useSiteLinks } from "../context";
import { CheckIcon } from "../icons";
import { useRichMotion, useScrollProgress } from "../motion";
import { ReservationForm } from "../Reservation";
import { SocialLinks } from "../Social";
import { coverImage, headingStyle, siteButton } from "../ui";
import { masks, roman, scallopCircle, scallopEdge, splitHeading } from "../velvetShapes";
import { OptionsHint, OrderControl } from "./MenuOrder";

/**
 * Velvet: cakes, desserts and patisserie. Quiet luxury: porcelain and cocoa
 * colours, a Didone serif with italics, a calligraphy script, thin gold
 * lines and the scalloped edge of a cake doily. Every layout here belongs to
 * Velvet alone:
 *
 * - hero `cloche`: a cake on a stand under a glass cloche that lifts to
 *   reveal it, and lowers and lifts again for each of up to five cakes
 * - highlights `seals`: facts on scalloped seals joined by a piped line
 * - menu `vitrine`: a patisserie display case, cakes on glass shelves
 * - about `atelier`: a doily-cut photo, a drop-cap story and a signature
 * - offers `tags`: gift tags hanging from a ribbon, swaying gently
 * - gallery `cameo`: oval cameo frames that drift apart as you scroll
 * - testimonials `notes`: a fanned deck of thank-you cards with wax seals
 * - cta `preorder`: the custom cake request form in a ribboned box
 * - contact `box`: a cake box tied with a ribbon, beside a scalloped map
 *
 * Header and footer (`boutique`) are in HeaderVelvet.tsx. Everything is
 * still and finished for reduced motion, and on the server.
 */

/* ----------------------------------------------------------- shared bits */

const sectionPad = css({ py: { base: "16", md: "28" }, px: { base: "5", md: "8" } });
const inner = css({ maxW: "7xl", mx: "auto" });

const script = css({ fontFamily: "var(--fonts-site-accent)", fontWeight: "400", letterSpacing: "0", textTransform: "none", lineHeight: "1.1" });
const smallCaps = css({ fontSize: "xs", fontWeight: "600", letterSpacing: "0.24em", textTransform: "uppercase" });
const italicSerif = css(headingStyle, { fontStyle: "italic" });

/** A piped flourish, like a line of icing. It draws itself when its block scrolls in. */
export function Piping({ className, width = 150 }: { className?: string; width?: number }) {
  return (
    <svg aria-hidden viewBox="0 0 150 18" width={width} height={(width / 150) * 18} className={cx(css({ display: "block", color: "site.accent", overflow: "visible" }), className)}>
      <path
        pathLength={1}
        d="M2 9c8 0 8-6 16-6s8 12 16 12 8-12 16-12 8 12 16 12M84 9c8 0 8-6 16-6s8 12 16 12 8-12 16-12 8 6 16 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        className={css({
          strokeDasharray: "1",
          strokeDashoffset: "0",
          transition: "stroke-dashoffset 1.8s cubic-bezier(.6,.1,.2,1) .2s",
          "[data-reveal-ready] [data-reveal]:not([data-revealed]) &": { strokeDashoffset: "1" },
        })}
      />
      <circle cx="75" cy="9" r="2.6" fill="currentColor" />
    </svg>
  );
}

/** Script line, heading, and the piped flourish. */
function Heading({ eyebrow, heading, align = "center", className }: { eyebrow?: string; heading: string; align?: "center" | "left"; className?: string }) {
  return (
    <div data-reveal className={cx(css({ display: "flex", flexDir: "column", gap: "3", mb: { base: "10", md: "14" } }), align === "center" ? css({ alignItems: "center", textAlign: "center" }) : css({ alignItems: "flex-start" }), className)}>
      {eyebrow && <p className={cx(script, css({ fontSize: "clamp(1.6rem, 2.6vw, 2.2rem)", color: "site.primary" }))}>{eyebrow}</p>}
      <h2 className={css(headingStyle, { fontSize: "clamp(2.2rem, 4.6vw, 3.9rem)", color: "site.text", maxW: "20ch" })}>{heading}</h2>
      <Piping className={css({ mt: "2" })} />
    </div>
  );
}

/** A round seal with a scalloped edge. */
function Seal({ size, className, children, n = 26 }: { size: number; className?: string; children?: ReactNode; n?: number }) {
  return (
    <span className={cx(css({ position: "relative", display: "grid", placeItems: "center", flexShrink: 0 }), className)} style={{ width: size, height: size }}>
      <svg aria-hidden viewBox="0 0 200 200" className={css({ position: "absolute", inset: "0", w: "full", h: "full", overflow: "visible" })}>
        <path d={scallopCircle(200, n)} fill="var(--seal-fill, var(--colors-site-surface))" stroke="var(--seal-stroke, var(--colors-site-accent))" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
        <circle cx="100" cy="100" r="78" fill="none" stroke="var(--seal-stroke, var(--colors-site-accent))" strokeWidth="1" strokeDasharray="2 5" vectorEffect="non-scaling-stroke" opacity=".8" />
      </svg>
      <span className={css({ position: "relative" })}>{children}</span>
    </span>
  );
}

/** Text set around a circle. */
function RingText({ text, className, size = 200 }: { text: string; className?: string; size?: number }) {
  const id = `ring${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const r = size / 2 - 12;
  return (
    <svg aria-hidden viewBox={`0 0 ${size} ${size}`} className={className}>
      <defs>
        <path id={id} d={`M${size / 2} ${size / 2} m-${size / 2 - 12} 0 a${size / 2 - 12} ${size / 2 - 12} 0 1 1 ${size - 24} 0 a${size / 2 - 12} ${size / 2 - 12} 0 1 1 -${size - 24} 0`} />
      </defs>
      <text className={css({ fontSize: "11px", fontWeight: "600", letterSpacing: "0.32em", textTransform: "uppercase", fill: "currentColor" })}>
        <textPath href={`#${id}`} textLength={Math.floor(2 * Math.PI * r) - 4} lengthAdjust="spacing">
          {text}
        </textPath>
      </text>
    </svg>
  );
}

function Sparkle({ className, delay = 0 }: { className: string; delay?: number }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={cx(css({ position: "absolute", color: "site.accent", pointerEvents: "none", _motionRich: { animation: "velvetTwinkle 3.6s ease-in-out infinite" } }), className)} style={{ animationDelay: `${delay}s` }}>
      <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z" fill="currentColor" />
    </svg>
  );
}

/* ------------------------------------------------------------ hero: cloche */

/**
 * The cake sits on a stand in a round frame under a glass cloche. On load
 * the cloche is set down over the cake; with more than one photo it lifts
 * away, the next cake is set on the stand and the cloche comes down again.
 * Guests can pick a cake from the small round thumbnails. Without rich
 * motion the cloche simply rests on the cake and the photos change.
 */
export function ClocheHero({ section }: { section: SectionOf<"hero"> }) {
  const { site } = useSite();
  const links = useSiteLinks();
  const rich = useRichMotion();
  const ordering = orderingOn(site);
  const about = sectionFor(site, "about");
  const slides = [section.image, ...(section.slides ?? [])].filter(Boolean);
  const [index, setIndex] = useState(0);
  const [lifted, setLifted] = useState(false);
  const [paused, setPaused] = useState(false);
  const busy = useRef(false);
  const root = useRef<HTMLElement>(null);
    const [line1, line2] = splitHeading(section.heading);

  function show(next: number) {
    if (next === index || busy.current) return;
    if (!rich) return setIndex(next);
    // Lift the cloche away, set the next cake on the stand, lower the cloche again.
    busy.current = true;
    setLifted(true);
    window.setTimeout(() => setIndex(next), 650);
    window.setTimeout(() => {
      setLifted(false);
      busy.current = false;
    }, 1000);
  }

  useEffect(() => {
    if (!rich || paused || slides.length < 2) return;
    const t = window.setInterval(() => show((index + 1) % slides.length), 6200);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rich, paused, index, slides.length]);

  const secondary = about?.visible ? { href: links.section(about.id), label: section.secondaryCtaLabel } : null;

  return (
    <section
      ref={root}
      id="top"
      className={css({
        position: "relative",
        overflow: "hidden",
        px: { base: "5", md: "8" },
        pt: { base: "10", md: "14", lg: "16" },
        pb: { base: "10", md: "12" },
      })}
    >

      <div className={cx(inner, css({ position: "relative", display: "grid", gap: { base: "10", lg: "8" }, gridTemplateColumns: { base: "1fr", lg: "1.05fr 1fr" }, alignItems: "center" }))}>
        <div className={css({ position: "relative", zIndex: "1", textAlign: { base: "center", lg: "left" }, display: "flex", flexDir: "column", alignItems: { base: "center", lg: "flex-start" } })}>
          {section.eyebrow && (
            <p className={cx(script, css({ fontSize: "clamp(1.8rem, 3vw, 2.6rem)", color: "site.primary", mb: "3", _motionRich: { animation: "fadeIn 1.2s .1s both" } }))}>{section.eyebrow}</p>
          )}
          <h1 className={css(headingStyle, { fontSize: "clamp(2.7rem, 5.6vw, 5.4rem)", lineHeight: "0.98", color: "site.text", maxW: "15ch" })}>
            <span className={css({ display: "block", overflow: "hidden", pb: "0.08em" })}>
              <span className={css({ display: "block", _motionRich: { animation: "maskUp 1.1s cubic-bezier(.2,.7,.2,1) .15s both" } })}>{line1}</span>
            </span>
            {line2 && (
              <span className={css({ display: "block", overflow: "hidden", pb: "0.12em" })}>
                <span className={css({ display: "block", fontStyle: "italic", color: "site.primary", _motionRich: { animation: "maskUp 1.1s cubic-bezier(.2,.7,.2,1) .32s both" } })}>{line2}</span>
              </span>
            )}
          </h1>
          {section.subheading && (
            <p className={css({ mt: { base: "5", md: "7" }, fontSize: { base: "md", md: "lg" }, color: "site.muted", maxW: "44ch", lineHeight: "1.75", _motionRich: { animation: "popIn 1s .55s both" } })}>{section.subheading}</p>
          )}
          <div className={css({ display: "flex", flexWrap: "wrap", justifyContent: { base: "center", lg: "flex-start" }, gap: "3", mt: { base: "7", md: "9" }, _motionRich: { animation: "popIn 1s .7s both" } })}>
            <a href={links.menu} className={siteButton({ size: "lg" })}>
              {section.ctaLabel || (ordering ? "Order a cake" : "See the menu")}
            </a>
            {secondary && secondary.label && (
              <a href={secondary.href} className={cx(siteButton({ size: "lg", tone: "ghost" }), css({ fontFamily: "siteHeading", fontStyle: "italic", fontSize: "xl", fontWeight: "400", letterSpacing: "0", textDecoration: "underline", textUnderlineOffset: "6px", textDecorationThickness: "1px" }))}>
                {secondary.label}
              </a>
            )}
          </div>
          {slides.length > 1 && (
            <div className={css({ display: "flex", alignItems: "center", gap: "3", mt: { base: "9", md: "12" }, _motionRich: { animation: "popIn 1s .85s both" } })} role="group" aria-label="Show another cake">
              <span className={cx(smallCaps, css({ color: "site.muted", hideBelow: "sm", mr: "1" }))}>Under the cloche</span>
              {slides.map((src, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => show(i)}
                  aria-label={`Show cake ${i + 1} of ${slides.length}`}
                  aria-pressed={i === index}
                  className={css({
                    w: { base: "11", md: "12" },
                    h: { base: "11", md: "12" },
                    rounded: "full",
                    overflow: "hidden",
                    cursor: "pointer",
                    p: "0.5",
                    boxShadow: "inset 0 0 0 1px var(--colors-site-border)",
                    transition: "box-shadow .3s, transform .3s",
                    _hover: { transform: "translateY(-2px)" },
                    "&[aria-pressed=true]": { boxShadow: "inset 0 0 0 1.5px var(--colors-site-primary)" },
                  })}
                >
                  <img src={resized(src, 120, 120)} alt="" className={cx(coverImage, css({ rounded: "full" }))} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* The stage: cake on a stand, under a glass cloche. */}
        <div
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          className={css({ position: "relative", w: "full", maxW: { base: "21rem", sm: "26rem", lg: "32rem" }, mx: "auto", aspectRatio: "1 / 1.12" })}
        >
          {/* Soft halo */}
          <div aria-hidden className={css({ position: "absolute", left: "4%", right: "4%", top: "14%", aspectRatio: "1", rounded: "full", bg: "radial-gradient(circle, color-mix(in srgb, var(--colors-site-primary) 16%, transparent), transparent 68%)" })} />
          {section.badgeText && (
            <svg aria-hidden viewBox="0 0 400 210" className={css({ position: "absolute", left: "2%", right: "2%", top: "8%", w: "96%", color: "site.accent", overflow: "visible" })}>
              <path id="velvet-arc" d="M24 206A176 176 0 0 1 376 206" fill="none" />
              <text className={css({ fontSize: "12px", fontWeight: "600", letterSpacing: "0.34em", textTransform: "uppercase", fill: "currentColor" })} textAnchor="middle">
                <textPath href="#velvet-arc" startOffset="50%">
                  {section.badgeText.replace(/[·•\s]+$/, "")}
                </textPath>
              </text>
            </svg>
          )}
          {/* The cake */}
          <div className={css({ position: "absolute", left: "21%", right: "21%", top: "32%", aspectRatio: "1", rounded: "full", overflow: "hidden", bg: "site.surface", boxShadow: "0 0 0 6px var(--colors-site-surface), 0 0 0 7px var(--colors-site-border), 0 40px 60px -30px rgba(40,20,15,.55)" })}>
            {slides.map((src, i) => (
              <img
                key={src + i}
                src={resized(src, 900, 900)}
                alt={i === index ? section.heading : ""}
                fetchPriority={i === 0 ? "high" : undefined}
                loading={i === 0 ? "eager" : "lazy"}
                className={cx(coverImage, css({ position: "absolute", inset: "0", transition: "opacity .5s ease", "&[data-on=true]": { _motionRich: { animation: "velvetPlate 1.1s cubic-bezier(.2,.7,.2,1) both" } } }))}
                data-on={i === index}
                style={{ opacity: i === index ? 1 : 0 }}
              />
            ))}
          </div>
          {/* The stand */}
          <svg aria-hidden viewBox="0 0 400 120" className={css({ position: "absolute", left: "6%", right: "6%", top: "86%", w: "88%", color: "site.accent", overflow: "visible" })}>
            <ellipse cx="200" cy="10" rx="168" ry="10" fill="var(--colors-site-surface)" stroke="currentColor" strokeWidth="1.4" />
            <path d="M40 12q160 26 320 0" fill="none" stroke="currentColor" strokeWidth="1" opacity=".6" />
            <path d="M188 24h24l-4 52h-16Z" fill="var(--colors-site-surface)" stroke="currentColor" strokeWidth="1.4" />
            <ellipse cx="200" cy="84" rx="58" ry="8" fill="var(--colors-site-surface)" stroke="currentColor" strokeWidth="1.4" />
            <ellipse cx="200" cy="104" rx="150" ry="8" fill="rgba(40,20,15,.14)" className={css({ filter: "blur(6px)" })} />
          </svg>
          {/* The cloche */}
          <div className={css({ position: "absolute", left: "9%", right: "9%", top: "16.3%", aspectRatio: "400 / 380", pointerEvents: "none" })}>
            <svg
              aria-hidden
              viewBox="0 0 400 380"
              data-lifted={lifted}
              className={css({
                w: "full",
                h: "full",
                overflow: "visible",
                color: "site.text",
                transformOrigin: "90% 100%",
                transition: "transform .65s cubic-bezier(.6,.05,.3,1), opacity .5s ease",
                "&[data-lifted=true]": { transform: "translateY(-34%) rotate(-8deg)", opacity: 0 },
                _motionRich: { animation: "velvetLift 1.6s cubic-bezier(.3,.1,.2,1) .4s backwards" },
              })}
            >
              <defs>
                <linearGradient id="velvet-glass" x1="0" y1="0" x2="1" y2="1">
                  {/* Glass: brighter on a light site, a faint sheen on a dark one. */}
                  <stop offset="0" className={css({ stopColor: "light-dark(rgba(255,255,255,.55), rgba(255,255,255,.16))" })} />
                  <stop offset=".45" className={css({ stopColor: "light-dark(rgba(255,255,255,.1), rgba(255,255,255,.02))" })} />
                  <stop offset="1" className={css({ stopColor: "light-dark(rgba(255,255,255,.28), rgba(255,255,255,.08))" })} />
                </linearGradient>
              </defs>
              <path d="M22 370C22 170 104 50 200 50s178 120 178 320Z" fill="url(#velvet-glass)" stroke="currentColor" strokeOpacity=".3" strokeWidth="1.4" />
              <path d="M62 300C58 190 110 104 176 84" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="7" strokeLinecap="round" />
              <path d="M74 336c-2-10-2-18-1-24" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="5" strokeLinecap="round" />
              <path d="M330 150c14 22 22 50 24 84" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="3" strokeLinecap="round" />
              <rect x="16" y="366" width="368" height="6" rx="3" fill="var(--colors-site-accent)" opacity=".75" />
              <path d="M192 50v-18h16v18" fill="var(--colors-site-accent)" />
              <circle cx="200" cy="22" r="14" fill="var(--colors-site-accent)" />
              <circle cx="195" cy="17" r="4" fill="#fff" opacity=".6" />
            </svg>
          </div>
          <Sparkle className={css({ w: "5", h: "5", left: "6%", top: "30%" })} />
          <Sparkle className={css({ w: "3", h: "3", right: "8%", top: "24%" })} delay={1.2} />
          <Sparkle className={css({ w: "4", h: "4", right: "3%", top: "62%" })} delay={2.1} />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------- highlights: seals */

export function SealsHighlights({ section }: { section: SectionOf<"highlights"> }) {
  const items = section.items.slice(0, 4);
  if (!items.length) return null;
  return (
    <section className={cx(sectionPad, css({ py: { base: "10", md: "12" } }))}>
      <div data-reveal className={cx(inner, css({ position: "relative" }))}>
        {/* The piped line that joins the seals, drawn as it scrolls in. */}
        <svg aria-hidden viewBox="0 0 1000 40" preserveAspectRatio="none" className={css({ position: "absolute", left: "8%", right: "8%", top: { md: "44px" }, w: "84%", h: "10", color: "site.accent", hideBelow: "md" })}>
          <path
            pathLength={1}
            d="M0 20c40 0 40-14 80-14s40 28 80 28 40-28 80-28 40 28 80 28 40-28 80-28 40 28 80 28 40-28 80-28 40 28 80 28 40-28 80-28 40 28 80 28 40-28 80-28 40 14 80 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
            className={css({ strokeDasharray: "1", strokeDashoffset: "0", transition: "stroke-dashoffset 2.4s cubic-bezier(.6,.1,.2,1)", "[data-reveal-ready] [data-reveal]:not([data-revealed]) &": { strokeDashoffset: "1" } })}
          />
        </svg>
        <ul className={cx(css({ position: "relative", display: "grid", columnGap: { base: "4", md: "6" }, rowGap: { base: "10", md: "6" }, gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }), sealColumns[items.length])}>
          {items.map((it, i) => (
            <li key={i} className={css({ display: "flex", flexDir: "column", alignItems: "center", textAlign: "center", gap: "3", "& svg": { transition: "transform 1.4s cubic-bezier(.2,.7,.2,1)" }, "&:hover svg": { transform: "rotate(60deg)" } })}>
              <Seal size={96}>
                <span className={cx(italicSerif, css({ fontSize: "3xl", color: "site.primary" }))}>{roman(i + 1)}</span>
              </Seal>
              <h3 className={css(headingStyle, { fontSize: { base: "2xl", md: "2xl" }, mt: "2" })}>{it.title}</h3>
              <p className={css({ color: "site.muted", fontSize: "sm", lineHeight: "1.7", maxW: "28ch" })}>{it.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const sealColumns: Record<number, string> = {
  1: css({ md: { gridTemplateColumns: "1fr" } }),
  2: css({ md: { gridTemplateColumns: "repeat(2, 1fr)" } }),
  3: css({ md: { gridTemplateColumns: "repeat(3, 1fr)" } }),
  4: css({ md: { gridTemplateColumns: "repeat(4, 1fr)" } }),
};

/* ---------------------------------------------------------- menu: vitrine */

type ItemProps = { item: SahlItem; index: number; onOpen: () => void; onAdd: () => void };

/** The vitrine's shelves: four cakes to a shelf on desktop, rows on phones. */
export const vitrineLayout = css({
  display: "grid",
  gridTemplateColumns: { base: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))", md: "repeat(3, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))" },
  columnGap: "0",
  rowGap: { base: "0", sm: "12", md: "16" },
});

const stretched = css({
  textAlign: "inherit",
  cursor: "pointer",
  _after: { content: '""', position: "absolute", inset: "0", zIndex: "0" },
  _focusVisible: { outline: "none", _after: { outline: "2px solid", outlineColor: "site.primary", outlineOffset: "2px", rounded: "site" } },
  _disabled: { cursor: "default" },
});

/** A cake on a glass shelf: round photo on a little shadow, name, price and Add. */
export function VitrineItem({ item, index, onOpen, onAdd }: ItemProps) {
  const { store } = useSite();
  return (
    <li data-reveal style={{ transitionDelay: `${(index % 4) * 90}ms` }} className={css({ minW: "0", borderBottomWidth: { base: "1px", sm: "0" }, borderColor: "site.border" })}>
      <article
        className={css({
          position: "relative",
          h: "full",
          display: "flex",
          flexDir: { base: "row", sm: "column" },
          alignItems: { base: "center", sm: "center" },
          gap: { base: "4", sm: "0" },
          textAlign: { base: "left", sm: "center" },
          px: { base: "0", sm: "4", lg: "5" },
          py: { base: "4", sm: "0" },
          opacity: item.available ? 1 : 0.55,
          "& [data-plate]": { transition: "transform .8s cubic-bezier(.2,.7,.2,1)" },
          "& [data-shadow]": { transition: "transform .8s cubic-bezier(.2,.7,.2,1), opacity .8s" },
          "&:hover [data-plate]": { transform: { sm: "translateY(-12px) rotate(-8deg)" } },
          "&:hover [data-shadow]": { transform: "scale(.78)", opacity: 0.55 },
          "&:hover [data-glint]": { _motionRich: { animation: "velvetGlint 1.1s ease" } },
        })}
      >
        <div className={css({ position: "relative", flexShrink: 0, w: { base: "24", sm: "68%" }, aspectRatio: "1", mx: { sm: "auto" } })}>
          <div data-plate className={css({ position: "relative", w: "full", h: "full", rounded: "full", overflow: "hidden", bg: "site.surface", boxShadow: "0 0 0 4px var(--colors-site-surface), 0 0 0 5px var(--colors-site-border)", zIndex: "1" })}>
            {item.img_url ? (
              <img src={resized(item.img_url, 520, 520)} alt="" loading="lazy" className={coverImage} />
            ) : (
              <span className={cx(italicSerif, css({ display: "grid", placeItems: "center", h: "full", fontSize: "4xl", color: "site.primary", bg: "color-mix(in srgb, var(--colors-site-primary) 10%, var(--colors-site-surface))" }))}>{item.title.charAt(0)}</span>
            )}
          </div>
          <span data-shadow aria-hidden className={css({ position: "absolute", left: "14%", right: "14%", bottom: "-16px", h: "4", rounded: "full", bg: "radial-gradient(closest-side, rgba(40,20,15,.32), transparent)", hideBelow: "sm" })} />
        </div>
        {/* The glass shelf, with a glint that runs along it on hover. */}
        <div aria-hidden className={css({ position: "relative", alignSelf: "stretch", h: "1px", mt: "9", mb: "6", mx: { sm: "-4", lg: "-5" }, bg: "linear-gradient(90deg, transparent, color-mix(in srgb, var(--colors-site-accent) 70%, transparent) 20%, color-mix(in srgb, var(--colors-site-accent) 70%, transparent) 80%, transparent)", overflow: "hidden", hideBelow: "sm" })}>
          <span data-glint className={css({ position: "absolute", top: "0", bottom: "0", left: "0", w: "40%", bg: "linear-gradient(90deg, transparent, var(--colors-site-surface), transparent)", transform: "translateX(-120%)" })} />
        </div>
        <div className={css({ display: "flex", flexDir: "column", alignItems: { base: "flex-start", sm: "center" }, gap: "1.5", flex: "1", minW: "0", w: "full" })}>
          <div className={css({ display: "flex", alignItems: "center", gap: "2", justifyContent: { sm: "center" } })}>
            <FoodTypeMark type={item.food_type} />
            <button type="button" onClick={onOpen} disabled={!item.available} className={cx(stretched, css(headingStyle, { fontSize: { base: "xl", md: "2xl" }, lineHeight: "1.15" }))}>
              {item.title}
            </button>
          </div>
          {item.description && <p className={css({ color: "site.muted", fontSize: "sm", lineHeight: "1.6", lineClamp: "2", maxW: "34ch" })}>{item.description}</p>}
          <OptionsHint item={item} onOpen={onOpen} />
          <div className={css({ display: "flex", alignItems: "center", justifyContent: { base: "space-between", sm: "center" }, gap: "4", mt: "auto", pt: "2", w: "full", flexWrap: "wrap" })}>
            <span className={cx(italicSerif, css({ fontSize: { base: "xl", md: "2xl" }, color: "site.primary", fontVariantNumeric: "lining-nums tabular-nums" }))}>{formatPrice(item.price, store.currency)}</span>
            <OrderControl item={item} look="vitrine" onAdd={onAdd} onOpen={onOpen} />
          </div>
        </div>
      </article>
    </li>
  );
}

/** Home page vitrine: a tab per category (italic words between small diamonds), two shelves of cakes. */
export function VitrineTeaser({
  section,
  menu,
  onOpen,
  onAdd,
  dialog,
}: {
  section: SectionOf<"menu">;
  menu: SahlCategory[];
  onOpen: (i: SahlItem, c: string) => void;
  onAdd: (i: SahlItem, c: string) => void;
  dialog: ReactNode;
}) {
  const links = useSiteLinks();
  const all = menu.filter((c) => c.itemsData.length);
  const categories = all.slice(0, 5);
  const more = all.length - categories.length;
  const [tab, setTab] = useState(categories[0]?._id ?? "");
  const category = categories.find((c) => c._id === tab) ?? categories[0];
  return (
    <section id="menu" className={sectionPad}>
      <div className={inner}>
        <Heading eyebrow={section.eyebrow} heading={section.heading} className={css({ mb: { base: "8", md: "10" } })} />
        {category && (
          <>
            <div role="tablist" aria-label="Menu categories" className={css({ display: "flex", alignItems: "center", gap: { base: "1", md: "2" }, overflowX: "auto", scrollbarWidth: "none", mx: { base: "-5", md: "0" }, px: { base: "5", md: "0" }, mb: { base: "8", md: "14" }, justifyContent: "safe center" })}>
              {categories.map((c, i) => {
                const on = c._id === category._id;
                return (
                  <span key={c._id} className={css({ display: "contents" })}>
                    {i > 0 && <span aria-hidden className={css({ flexShrink: 0, w: "1.5", h: "1.5", rotate: "45deg", bg: "site.accent", mx: { base: "2", md: "3" } })} />}
                    <button
                      type="button"
                      role="tab"
                      aria-selected={on}
                      onClick={() => setTab(c._id)}
                      className={cx(
                        italicSerif,
                        css({
                          position: "relative",
                          flexShrink: 0,
                          whiteSpace: "nowrap",
                          fontSize: { base: "xl", md: "2xl" },
                          px: "1",
                          py: "2",
                          cursor: "pointer",
                          color: "site.muted",
                          transition: "color .3s",
                          _hover: { color: "site.text" },
                          "&[aria-selected=true]": { color: "site.primary" },
                          _after: { content: '""', position: "absolute", left: "0", right: "0", bottom: "0", h: "1px", bg: "currentColor", transform: "scaleX(0)", transition: "transform .5s cubic-bezier(.2,.7,.2,1)" },
                          "&[aria-selected=true]::after": { transform: "scaleX(1)" },
                        }),
                      )}
                    >
                      {c.name}
                    </button>
                  </span>
                );
              })}
              {more > 0 && (
                <a href={links.menu} className={cx(smallCaps, css({ flexShrink: 0, ml: "5", color: "site.primary", whiteSpace: "nowrap", _hover: { textDecoration: "underline", textUnderlineOffset: "4px" } }))}>
                  +{more} more
                </a>
              )}
            </div>
            <ul key={category._id} className={cx(vitrineLayout, css({ animation: "fadeIn .6s ease", _motionOff: { animation: "none" } }))}>
              {category.itemsData.slice(0, 8).map((item, index) => (
                <VitrineItem key={item._id} item={item} index={index} onOpen={() => onOpen(item, category._id)} onAdd={() => onAdd(item, category._id)} />
              ))}
            </ul>
          </>
        )}
        <div className={css({ display: "flex", justifyContent: "center", mt: { base: "10", md: "16" } })}>
          <a href={links.menu} className={siteButton({ size: "lg", tone: "outline" })}>
            View the whole vitrine
          </a>
        </div>
      </div>
      {dialog}
    </section>
  );
}

/* ---------------------------------------------------------- about: atelier */

export function AtelierAbout({ section }: { section: SectionOf<"about"> }) {
  const rich = useRichMotion();
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, "through", rich);
  const [first, ...rest] = section.body.split(/\n\s*\n/);
  return (
    <section ref={ref} id="about" className={cx(sectionPad, css({ overflow: "hidden" }))}>
      <div className={cx(inner, css({ display: "grid", gap: { base: "14", lg: "20" }, gridTemplateColumns: { base: "1fr", lg: "1fr 1.05fr" }, alignItems: "center" }))}>
        <div data-reveal className={css({ position: "relative", maxW: { base: "26rem", lg: "none" }, mx: "auto", w: "full" })}>
          {/* A tinted doily behind the photo. */}
          <div aria-hidden className={css({ position: "absolute", inset: "0", bg: "color-mix(in srgb, var(--colors-site-primary) 14%, transparent)", rotate: "-5deg", translate: "-4% 3%" })} style={{ maskImage: masks.portrait, WebkitMaskImage: masks.portrait, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }} />
          <div className={css({ position: "relative", aspectRatio: "4 / 5", overflow: "hidden" })} style={{ maskImage: masks.portrait, WebkitMaskImage: masks.portrait, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }}>
            {section.image && <img src={resized(section.image, 900, 1125)} alt="" loading="lazy" className={cx(coverImage, css({ scale: "1.12", transform: "translateY(calc((var(--p, .5) - .5) * -60px))" }))} />}
          </div>
          {(section.image2 || section.badge) && (
            <div className={css({ position: "absolute", right: { base: "-4", md: "-10" }, bottom: { base: "-8", md: "-10" }, w: { base: "36", md: "48" }, aspectRatio: "1" })}>
              {section.badge && <RingText text={`${section.badge} · `.repeat(Math.max(2, Math.round(40 / (section.badge.length + 3))))} className={css({ position: "absolute", inset: "-14%", w: "128%", color: "site.primary", _motionRich: { animation: "spin 30s linear infinite" } })} />}
              {section.image2 ? (
                <img src={resized(section.image2, 400, 400)} alt="" loading="lazy" className={cx(coverImage, css({ rounded: "full", boxShadow: "0 0 0 6px var(--colors-site-bg), 0 24px 40px -20px rgba(40,20,15,.5)" }))} />
              ) : (
                <Seal size={160} className={css({ w: "full!", h: "full!" })}>
                  <span className={cx(italicSerif, css({ fontSize: "2xl", color: "site.primary", px: "4", textAlign: "center" }))}>{section.badge}</span>
                </Seal>
              )}
            </div>
          )}
        </div>
        <div data-reveal style={{ transitionDelay: "120ms" }}>
          {section.eyebrow && <p className={cx(script, css({ fontSize: "clamp(1.6rem, 2.6vw, 2.2rem)", color: "site.primary", mb: "3" }))}>{section.eyebrow}</p>}
          <h2 className={css(headingStyle, { fontSize: "clamp(2.1rem, 4.2vw, 3.6rem)", maxW: "18ch" })}>{section.heading}</h2>
          <Piping className={css({ my: "7" })} />
          {first && (
            <p className={css({ fontSize: { base: "md", md: "lg" }, lineHeight: "1.85", color: "site.text", maxW: "56ch", _firstLetter: { float: "left", fontFamily: "siteHeading", fontStyle: "italic", fontSize: "5.2em", lineHeight: "0.82", color: "site.primary", pr: "3", pt: "1.5" } })}>{first}</p>
          )}
          {rest.map((p, i) => (
            <p key={i} className={css({ mt: "4", lineHeight: "1.85", color: "site.muted", maxW: "56ch" })}>
              {p}
            </p>
          ))}
          {section.signature && (
            <p className={cx(script, css({ fontSize: "clamp(2.2rem, 3.6vw, 3rem)", color: "site.text", mt: "8", rotate: "-3deg", transformOrigin: "left" }))}>{section.signature}</p>
          )}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- offers: tags */

const tagTones = [
  css({ bg: "site.surface", color: "site.text", boxShadow: "inset 0 0 0 1px var(--colors-site-border)" }),
  css({ bg: "site.primary", color: "site.onPrimary" }),
  css({ bg: "color-mix(in srgb, var(--colors-site-accent) 26%, var(--colors-site-surface))", color: "site.text" }),
];

/** Gift tags hanging from a ribbon. They sway gently and steady on hover. Codes copy with one tap. */
export function TagOffers({ section }: { section: SectionOf<"offers"> }) {
  const { site } = useSite();
  const ordering = orderingOn(site);
  const items = section.items.slice(0, 4);
  return (
    <section id="offers" className={cx(sectionPad, css({ overflow: "hidden" }))}>
      <div className={inner}>
        <Heading eyebrow="With love, from our kitchen" heading={section.heading} />
        <div className={css({ position: "relative" })}>
          {/* The ribbon the tags hang from */}
          <svg aria-hidden viewBox="0 0 1200 60" preserveAspectRatio="none" className={css({ position: "absolute", left: "-6%", w: "112%", top: "-2", h: "12", color: "site.primary", hideBelow: "md" })}>
            <path d="M0 8Q600 70 1200 8" fill="none" stroke="currentColor" strokeWidth="3" vectorEffect="non-scaling-stroke" />
            <path d="M0 12Q600 74 1200 12" fill="none" stroke="currentColor" strokeWidth="1" strokeOpacity=".4" vectorEffect="non-scaling-stroke" />
          </svg>
          <ul className={cx(css({ display: "grid", gap: { base: "10", md: "6", lg: "8" }, gridTemplateColumns: { base: "1fr", sm: "repeat(2, 1fr)" }, maxW: { base: "24rem", sm: "none" }, mx: "auto" }), items.length >= 3 && (items.length === 3 ? css({ lg: { gridTemplateColumns: "repeat(3, minmax(0, 1fr))" } }) : css({ lg: { gridTemplateColumns: "repeat(4, minmax(0, 1fr))" } })))}>
            {items.map((offer, i) => (
              <li key={i} data-reveal style={{ transitionDelay: `${i * 110}ms` }} className={css({ display: "flex", justifyContent: "center", pt: { md: "5" }, "&:nth-child(even)": { pt: { md: "12" } } })}>
                <Tag offer={offer} tone={tagTones[i % tagTones.length]} delay={i * -1.3} ordering={ordering} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Tag({ offer, tone, delay, ordering }: { offer: SectionOf<"offers">["items"][number]; tone: string; delay: number; ordering: boolean }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(offer.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked: the code is on the tag anyway.
    }
  }
  return (
    <div
      className={css({
        position: "relative",
        w: "full",
        maxW: "18rem",
        transformOrigin: "50% -40px",
        _motionRich: { animation: "velvetSwing 5.5s ease-in-out infinite" },
        _hover: { animationPlayState: "paused" },
      })}
      style={{ animationDelay: `${delay}s` }}
    >
      {/* The string */}
      <span aria-hidden className={css({ position: "absolute", left: "50%", top: "-40px", h: "62px", w: "1.5px", bg: "site.primary", opacity: 0.7, translate: "-50% 0" })} />
      <div
        className={cx(
          tone,
          css({
            position: "relative",
            pt: "14",
            pb: "8",
            px: "7",
            textAlign: "center",
            clipPath: "polygon(22% 0, 78% 0, 100% 12%, 100% 100%, 0 100%, 0 12%)",
            borderRadius: "0 0 14px 14px",
            filter: "drop-shadow(0 18px 24px rgba(40,20,15,.16))",
          }),
        )}
      >
        {/* The eyelet */}
        <span aria-hidden className={css({ position: "absolute", top: "4", left: "50%", w: "4", h: "4", translate: "-50% 0", rounded: "full", bg: "site.bg", boxShadow: "0 0 0 3px color-mix(in srgb, var(--colors-site-accent) 80%, transparent)" })} />
        {offer.image && (
          <img src={resized(offer.image, 240, 240)} alt="" loading="lazy" className={css({ w: "20", h: "20", rounded: "full", objectFit: "cover", mx: "auto", mb: "5", boxShadow: "0 0 0 3px currentColor" })} />
        )}
        <h3 className={cx(italicSerif, css({ fontSize: "2xl", lineHeight: "1.15" }))}>{offer.title}</h3>
        {offer.description && <p className={css({ mt: "3", fontSize: "sm", lineHeight: "1.65", opacity: 0.82 })}>{offer.description}</p>}
        {offer.code && (
          <button
            type="button"
            onClick={copy}
            aria-label={`Copy code ${offer.code}`}
            className={css({ mt: "6", display: "inline-flex", alignItems: "center", gap: "2", px: "4", py: "2", borderWidth: "1px", borderStyle: "dashed", borderColor: "currentColor", rounded: "full", cursor: "pointer", fontSize: "sm", fontWeight: "700", letterSpacing: "0.14em", transition: "opacity .2s", _hover: { opacity: 0.8 } })}
          >
            {copied ? <CheckIcon size={14} /> : null}
            {copied ? "Copied" : offer.code}
          </button>
        )}
        <p className={cx(smallCaps, css({ mt: "3", opacity: 0.6, fontSize: "10px" }))}>{offer.code ? (ordering ? "Use at checkout" : "Mention it when you order") : "Ask us in store"}</p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- gallery: cameo */

/** Oval cameo frames with a gold ring, staggered; odd and even frames drift apart as you scroll. */
export function CameoGallery({ section }: { section: SectionOf<"gallery"> }) {
  const rich = useRichMotion();
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, "through", rich);
  const images = section.images.filter((i) => i.src).slice(0, 8);
  if (!images.length) return null;
  return (
    <section ref={ref} id="gallery" className={cx(sectionPad, css({ overflow: "hidden" }))}>
      <div className={inner}>
        <Heading eyebrow="From the atelier" heading={section.heading} />
        <ul className={css({ display: "grid", gap: { base: "5", md: "8" }, gridTemplateColumns: { base: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }, pb: { md: "16" } })}>
          {images.map((img, i) => (
            <li
              key={i}
              data-reveal
              style={{ transitionDelay: `${(i % 4) * 90}ms` }}
              className={css({
                "&:nth-child(even)": { mt: { base: "10", md: "16" } },
                "&:nth-child(odd) [data-drift]": { transform: "translateY(calc((var(--p, .5) - .5) * 70px))" },
                "&:nth-child(even) [data-drift]": { transform: "translateY(calc((var(--p, .5) - .5) * -70px))" },
              })}
            >
              <figure data-drift className={css({ textAlign: "center" })}>
                <div className={css({ position: "relative", aspectRatio: "3 / 4", rounded: "50%", p: "1.5", boxShadow: "inset 0 0 0 1px var(--colors-site-accent)", "& img": { transition: "transform 1.2s cubic-bezier(.2,.7,.2,1)" }, "&:hover img": { transform: "scale(1.08)" } })}>
                  <div className={css({ w: "full", h: "full", rounded: "50%", overflow: "hidden", bg: "site.surface" })}>
                    <img src={resized(img.src, 600, 800)} alt={img.alt} loading="lazy" className={coverImage} />
                  </div>
                </div>
                {img.alt && <figcaption className={cx(italicSerif, css({ mt: "4", fontSize: { base: "md", md: "lg" }, color: "site.muted" }))}>{img.alt}</figcaption>}
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------ testimonials: notes */

const fan = [-2, 4, -5, 6, -3];

/**
 * A fanned deck of thank-you cards. The top card is tossed aside and slips
 * to the back for the next one, by arrows or by itself (rich motion only,
 * paused on hover).
 */
export function NotesTestimonials({ section }: { section: SectionOf<"testimonials"> }) {
  const rich = useRichMotion();
  const items = section.items.slice(0, 6);
  const [active, setActive] = useState(0);
  const [tossing, setTossing] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const n = items.length;

  function go(dir: 1 | -1) {
    if (n < 2 || tossing !== null) return;
    if (!rich || dir === -1) return setActive((a) => (a + dir + n) % n);
    setTossing(active);
    window.setTimeout(() => {
      setActive((a) => (a + 1) % n);
      setTossing(null);
    }, 480);
  }

  useEffect(() => {
    if (!rich || paused || n < 2) return;
    const t = window.setInterval(() => go(1), 7000);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rich, paused, n, active, tossing]);

  if (!n) return null;
  const arrow = css({ display: "grid", placeItems: "center", w: "12", h: "12", rounded: "full", cursor: "pointer", boxShadow: "inset 0 0 0 1px var(--colors-site-border)", transition: "all .25s", _hover: { bg: "site.primary", color: "site.onPrimary", boxShadow: "none" } });

  return (
    <section id="reviews" className={cx(sectionPad, css({ overflow: "hidden" }))}>
      <div className={cx(inner, css({ display: "grid", gap: { base: "12", lg: "20" }, gridTemplateColumns: { base: "1fr", lg: "0.85fr 1.15fr" }, alignItems: "center" }))}>
        <div data-reveal className={css({ textAlign: { base: "center", lg: "left" }, display: "flex", flexDir: "column", alignItems: { base: "center", lg: "flex-start" } })}>
          <p className={cx(script, css({ fontSize: "clamp(1.6rem, 2.6vw, 2.2rem)", color: "site.primary", mb: "3" }))}>Kind words</p>
          <h2 className={css(headingStyle, { fontSize: "clamp(2.2rem, 4.6vw, 3.9rem)", maxW: "14ch" })}>{section.heading}</h2>
          <Piping className={css({ my: "7" })} />
          <p aria-hidden className={css({ color: "site.accent", letterSpacing: "0.3em", fontSize: "lg" })}>★★★★★</p>
          {n > 1 && (
            <div className={css({ display: "flex", alignItems: "center", gap: "4", mt: "8" })}>
              <button type="button" onClick={() => go(-1)} aria-label="Previous note" className={arrow}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <span className={cx(italicSerif, css({ fontSize: "xl", minW: "16", textAlign: "center", fontVariantNumeric: "lining-nums tabular-nums" }))} aria-live="polite">
                {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
              </span>
              <button type="button" onClick={() => go(1)} aria-label="Next note" className={arrow}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}
        </div>
        <div data-reveal onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)} className={css({ position: "relative", w: "full", maxW: "34rem", mx: "auto", h: { base: "23rem", md: "24rem" } })}>
          {items.map((t, i) => {
            const depth = (i - active + n) % n;
            const tossed = tossing === i;
            return (
              <figure
                key={i}
                aria-hidden={depth !== 0}
                className={css({
                  position: "absolute",
                  inset: "0",
                  display: "flex",
                  flexDir: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  textAlign: "center",
                  px: { base: "7", md: "12" },
                  pt: "12",
                  pb: "9",
                  bg: "site.surface",
                  rounded: "4px",
                  boxShadow: "0 1px 0 var(--colors-site-border), 0 30px 60px -32px rgba(40,20,15,.45), inset 0 0 0 1px var(--colors-site-border)",
                  backgroundImage: "repeating-linear-gradient(transparent 0 33px, color-mix(in srgb, var(--colors-site-accent) 10%, transparent) 33px 34px)",
                  transition: "transform .7s cubic-bezier(.2,.7,.2,1), opacity .5s",
                })}
                style={{
                  zIndex: tossed ? n + 1 : n - depth,
                  opacity: depth > 3 ? 0 : 1,
                  transform: tossed ? "translate(70%, -8%) rotate(14deg)" : `translate(${depth * 10}px, ${depth * 12}px) rotate(${depth === 0 ? 0 : fan[depth % fan.length]}deg)`,
                }}
              >
                {/* Wax seal with the guest's initial */}
                <span aria-hidden className={css({ position: "absolute", top: "-7", left: "50%", translate: "-50% 0", w: "14", h: "14", display: "grid", placeItems: "center", bg: "site.primary", color: "site.onPrimary", boxShadow: "0 8px 16px -8px rgba(40,20,15,.6)", transition: "opacity .4s" })} style={{ opacity: depth === 0 && !tossed ? 1 : 0, maskImage: masks.seal, WebkitMaskImage: masks.seal, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }}>
                  <span className={cx(italicSerif, css({ fontSize: "xl" }))}>{t.author.trim().charAt(0)}</span>
                </span>
                <blockquote className={cx(italicSerif, css({ fontSize: { base: "xl", md: "2xl" }, lineHeight: "1.45", color: "site.text", textWrap: "pretty" }))}>“{t.quote}”</blockquote>
                <figcaption className={cx(script, css({ fontSize: "clamp(1.6rem, 2.4vw, 2rem)", color: "site.primary", mt: "5" }))}>{t.author}</figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/** The Reviews page: every note, laid out on a table, each slightly turned. */
export function NotesGrid({ section }: { section: SectionOf<"testimonials"> }) {
  return (
    <section id="reviews" className={sectionPad}>
      <ul className={cx(inner, css({ display: "grid", gap: { base: "12", md: "10" }, gridTemplateColumns: { base: "1fr", md: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" }, pt: "6" }))}>
        {section.items.map((t, i) => (
          <li key={i} data-reveal style={{ transitionDelay: `${(i % 3) * 90}ms`, rotate: `${fan[i % fan.length] / 2}deg` }}>
            <figure className={css({ position: "relative", h: "full", textAlign: "center", px: "8", pt: "12", pb: "8", bg: "site.surface", rounded: "4px", boxShadow: "0 30px 50px -36px rgba(40,20,15,.5), inset 0 0 0 1px var(--colors-site-border)", backgroundImage: "repeating-linear-gradient(transparent 0 33px, color-mix(in srgb, var(--colors-site-accent) 10%, transparent) 33px 34px)" })}>
              <span aria-hidden className={css({ position: "absolute", top: "-6", left: "50%", translate: "-50% 0", w: "12", h: "12", display: "grid", placeItems: "center", bg: "site.primary", color: "site.onPrimary" })} style={{ maskImage: masks.seal, WebkitMaskImage: masks.seal, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }}>
                <span className={cx(italicSerif, css({ fontSize: "lg" }))}>{t.author.trim().charAt(0)}</span>
              </span>
              <blockquote className={cx(italicSerif, css({ fontSize: "xl", lineHeight: "1.45" }))}>“{t.quote}”</blockquote>
              <figcaption className={cx(script, css({ fontSize: "1.9rem", color: "site.primary", mt: "4" }))}>{t.author}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------ cta: preorder */

/** A celebration cake request: the story beside the request form in a box tied with a ribbon. */
export function PreorderCta({ section }: { section: SectionOf<"cta"> }) {
  const { site } = useSite();
  const links = useSiteLinks();
  const ordering = orderingOn(site);
  const edge = "color-mix(in srgb, var(--colors-site-primary) 7%, var(--colors-site-bg))";
  return (
    <section id="request" className={css({ position: "relative", my: { base: "6", md: "10" } })}>
      <div aria-hidden style={scallopEdge(edge, "top", 26)} />
      <div className={css({ px: { base: "5", md: "8" }, py: { base: "14", md: "24" } })} style={{ background: edge }}>
        <div className={cx(inner, css({ display: "grid", gap: { base: "12", lg: "16" }, gridTemplateColumns: { base: "1fr", lg: "1fr 1.05fr" }, alignItems: "center" }))}>
          <div data-reveal className={css({ textAlign: { base: "center", lg: "left" }, display: "flex", flexDir: "column", alignItems: { base: "center", lg: "flex-start" } })}>
            <p className={cx(script, css({ fontSize: "clamp(1.6rem, 2.6vw, 2.2rem)", color: "site.primary", mb: "3" }))}>Made to order</p>
            <h2 className={css(headingStyle, { fontSize: "clamp(2.2rem, 4.6vw, 3.9rem)", maxW: "16ch" })}>{section.heading}</h2>
            <Piping className={css({ my: "7" })} />
            {section.text && <p className={css({ fontSize: { base: "md", md: "lg" }, color: "site.muted", lineHeight: "1.8", maxW: "44ch" })}>{section.text}</p>}
            {section.image && (
              <div className={css({ position: "relative", mt: "10", w: { base: "56", md: "64" }, aspectRatio: "1" })}>
                <span aria-hidden className={css({ position: "absolute", inset: "-4", rounded: "full", borderWidth: "1px", borderStyle: "dashed", borderColor: "site.accent", _motionRich: { animation: "spin 40s linear infinite" } })} />
                <img src={resized(section.image, 600, 600)} alt="" loading="lazy" className={cx(coverImage, css({ rounded: "full", boxShadow: "0 30px 50px -28px rgba(40,20,15,.6)" }))} />
              </div>
            )}
            {ordering && section.ctaLabel && (
              <a href={links.menu} className={css({ mt: "8", fontFamily: "siteHeading", fontStyle: "italic", fontSize: "xl", textDecoration: "underline", textUnderlineOffset: "6px", textDecorationThickness: "1px", color: "site.primary", _hover: { opacity: 0.8 } })}>
                {section.ctaLabel} →
              </a>
            )}
          </div>
          {canReserve(site) ? (
            <RibbonBox>
              <ReservationForm />
            </RibbonBox>
          ) : (
            <RibbonBox title={section.heading}>
              <p className={css({ color: "site.muted", lineHeight: "1.7" })}>Add a phone, WhatsApp or email in Contact so guests can send you their cake requests.</p>
              <a href={links.menu} className={css(siteButton.raw({ size: "lg" }), { mt: "6" })}>
                {section.ctaLabel || "See the menu"}
              </a>
            </RibbonBox>
          )}
        </div>
      </div>
      <div aria-hidden style={scallopEdge(edge, "bottom", 26)} />
    </section>
  );
}

/** A card tied with a ribbon and a bow, like a cake box. */
function RibbonBox({ children, title }: { children: ReactNode; title?: string }) {
  const { site } = useSite();
  const heading = title ?? site.reservation?.heading ?? "Order a celebration cake";
  return (
    <div data-reveal style={{ transitionDelay: "120ms" }} className={css({ position: "relative", bg: "site.surface", color: "site.text", boxShadow: "0 40px 80px -40px rgba(40,20,15,.45), inset 0 0 0 1px var(--colors-site-border)", rounded: "6px", overflow: "visible" })}>
      {/* Ribbon down the side and across the top, with a bow where they cross. */}
      <span aria-hidden className={css({ position: "absolute", top: "0", bottom: "0", left: { base: "6", md: "10" }, w: "3", bg: "site.primary", opacity: 0.9 })} />
      <div className={css({ position: "relative", bg: "site.primary", color: "site.onPrimary", px: { base: "6", md: "10" }, pl: { base: "14", md: "20" }, py: "4", roundedTop: "6px" })}>
        <p className={cx(italicSerif, css({ fontSize: { base: "xl", md: "2xl" } }))}>{heading}</p>
      </div>
      <Bow className={css({ position: "absolute", top: "-6", left: { base: "-1", md: "3" }, w: "20", color: "site.primary" })} />
      <div className={css({ p: { base: "6", md: "10" }, pl: { base: "14", md: "20" } })}>{children}</div>
    </div>
  );
}

function Bow({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 100 70" className={className}>
      <path d="M50 34C38 14 14 6 8 18s10 30 42 16Z" fill="currentColor" />
      <path d="M50 34c12-20 36-28 42-16s-10 30-42 16Z" fill="currentColor" />
      <path d="M46 36 30 66l10-3 6 6 6-30Z" fill="currentColor" opacity=".85" />
      <path d="M54 36l16 30-10-3-6 6-6-30Z" fill="currentColor" opacity=".85" />
      <path d="M20 20c8-2 18 4 26 12M80 20c-8-2-18 4-26 12" fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth="2" />
      <ellipse cx="50" cy="34" rx="8" ry="9" fill="currentColor" stroke="#fff" strokeOpacity=".35" strokeWidth="1.5" />
    </svg>
  );
}

/* --------------------------------------------------------------- contact: box */

/** A cake box tied with a ribbon: visit and contact on one side, hours on the other, beside a scalloped map. */
export function BoxContact({ section }: { section: SectionOf<"contact"> }) {
  const { site } = useSite();
  const { reserve } = useNavigation();
  const wa = section.whatsapp.replace(/[^\d]/g, "");
  const showMap = section.showMap !== false && section.address.trim().length > 0;
  const mapQuery = encodeURIComponent(`${site.name}, ${section.address.replace(/\n/g, ", ")}`);
  const link = css({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "4", py: "3", borderBottomWidth: "1px", borderColor: "site.border", fontSize: "sm", transition: "color .2s, padding .3s", _hover: { color: "site.primary", pl: "1" } });
  const actions = [
    section.phone && { label: "Call", value: section.phone, href: `tel:${section.phone.replace(/\s/g, "")}` },
    wa && { label: "WhatsApp", value: "Message us", href: `https://wa.me/${wa}`, external: true },
    section.email && { label: "Email", value: section.email, href: `mailto:${section.email}` },
    section.address && { label: "Directions", value: "Open in Maps", href: `https://www.google.com/maps/search/?api=1&query=${mapQuery}`, external: true },
  ].filter(Boolean) as { label: string; value: string; href: string; external?: boolean }[];

  return (
    <section id="contact" className={sectionPad}>
      <div className={inner}>
        <Heading eyebrow="Come and choose" heading={section.heading} />
        <div className={cx(css({ display: "grid", gap: { base: "10", lg: "12" }, gridTemplateColumns: "minmax(0, 1fr)", alignItems: "stretch" }), showMap && css({ lg: { gridTemplateColumns: "minmax(0, 1.15fr) minmax(0, 1fr)" } }))}>
          <div data-reveal className={css({ position: "relative", bg: "site.surface", boxShadow: "0 30px 70px -40px rgba(40,20,15,.45), inset 0 0 0 1px var(--colors-site-border)", rounded: "6px", display: "grid", gridTemplateColumns: { base: "minmax(0, 1fr)", md: "repeat(2, minmax(0, 1fr))" } })}>
            {/* The ribbon down the middle, with a bow (wide screens). */}
            <span aria-hidden className={css({ position: "absolute", bg: "site.primary", opacity: 0.9, top: { base: "auto", md: "0" }, bottom: { base: "auto", md: "0" }, left: { base: "0", md: "50%" }, right: { base: "0", md: "auto" }, w: { md: "3" }, h: { base: "3", md: "auto" }, translate: { md: "-50% 0" }, display: { base: "none", md: "block" } })} />
            <Bow className={css({ position: "absolute", top: "-7", left: "50%", translate: "-50% 0", w: "20", color: "site.primary", hideBelow: "md" })} />
            <div className={css({ p: { base: "7", md: "10" }, pr: { md: "12" } })}>
              <p className={cx(smallCaps, css({ color: "site.accent" }))}>Visit</p>
              <p className={css(headingStyle, { fontSize: { base: "2xl", md: "3xl" }, mt: "3", lineHeight: "1.2", whiteSpace: "pre-line" })}>{section.address}</p>
              <div className={css({ mt: "6", borderTopWidth: "1px", borderColor: "site.border" })}>
                {actions.map((a) => (
                  <a key={a.label} href={a.href} target={a.external ? "_blank" : undefined} rel={a.external ? "noreferrer" : undefined} className={link}>
                    <span className={cx(smallCaps, css({ fontSize: "10px", color: "site.muted" }))}>{a.label}</span>
                    <span className={css({ fontWeight: "600", textAlign: "right", overflowWrap: "anywhere" })}>{a.value}</span>
                  </a>
                ))}
              </div>
              <SocialLinks social={site.social} className={css({ mt: "6" })} />
            </div>
            <div className={css({ p: { base: "7", md: "10" }, pl: { md: "12" }, borderTopWidth: { base: "1px", md: "0" }, borderColor: "site.border" })}>
              <p className={cx(smallCaps, css({ color: "site.accent" }))}>Opening hours</p>
              <dl className={css({ mt: "4", display: "grid", gap: "4" })}>
                {section.hours.map((h, i) => (
                  <div key={i}>
                    <dt className={cx(italicSerif, css({ fontSize: "xl" }))}>{h.days}</dt>
                    <dd className={css({ color: "site.muted", fontSize: "sm", mt: "0.5", fontVariantNumeric: "tabular-nums" })}>{h.time}</dd>
                  </div>
                ))}
              </dl>
              {reserve && (
                <a href={reserve.href} className={css(siteButton.raw({ size: "md" }), { mt: "8" })}>
                  {reserve.label}
                </a>
              )}
            </div>
          </div>
          {showMap && (
            <div data-reveal style={{ transitionDelay: "120ms", maskImage: masks.landscape, WebkitMaskImage: masks.landscape, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }} className={css({ position: "relative", minH: { base: "18rem", lg: "full" }, aspectRatio: { base: "16 / 10", lg: "auto" }, bg: "site.surface" })}>
              <iframe
                title={`Map to ${site.name}`}
                src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className={css({ position: "absolute", inset: "0", w: "full", h: "full", border: "0", filter: "sepia(.25) saturate(.85)" })}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

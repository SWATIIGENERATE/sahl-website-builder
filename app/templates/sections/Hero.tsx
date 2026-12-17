import { css, cx } from "styled-system/css";
import { FolioHero } from "./Verso";
import { resized } from "~/lib/site/images";
import type { SectionOf } from "~/lib/site/schema";
import { sectionFor } from "~/lib/site/pages";
import { useSite, useSiteLinks } from "../context";
import { Ornament } from "../Ornament";
import { EditorialHero } from "./Editorial";
import { StageHero } from "./StageHero";
import { ClocheHero } from "./Velvet";
import { DashHero } from "./Basket";
import { InkHero } from "./Umami";
import { SmokeHero } from "./Smoke";
import { headingStyle, siteButton, eyebrowStyle, coverImage } from "../ui";

type Props = { section: SectionOf<"hero"> };

export function Hero({ section }: Props) {
  switch (section.variant) {
    case "folio":
      return <FolioHero section={section} />;
    case "cloche":
      return <ClocheHero section={section} />;
    case "dash":
      return <DashHero section={section} />;
    case "ink":
      return <InkHero section={section} />;
    case "smoke":
      return <SmokeHero section={section} />;
    case "image":
      return <ImageHero section={section} />;
    case "split":
      return <SplitHero section={section} />;
    case "product":
      return <ProductHero section={section} />;
    case "typographic":
      return <TypographicHero section={section} />;
    case "showcase":
      return <ShowcaseHero section={section} />;
    case "stage":
      return <StageHero section={section} />;
    case "editorial":
      return <EditorialHero section={section} />;
  }
}

function Ctas({ section, tone }: Props & { tone: "photo" | "plain" | "brand" }) {
  const links = useSiteLinks();
  const { site } = useSite();
  const hasAbout = site.sections.some((s) => s.type === "about" && s.visible);
  return (
    <div className={css({ display: "flex", flexWrap: "wrap", gap: "3", mt: "10" })}>
      {section.ctaLabel && (
        <a href={links.menu} className={siteButton({ size: "lg", tone: tone === "brand" ? "inverse" : "primary" })}>
          {section.ctaLabel}
          <Arrow />
        </a>
      )}
      {section.secondaryCtaLabel && (
        <a
          href={hasAbout ? links.section("about") : links.menu}
          className={siteButton({ size: "lg", tone: tone === "photo" || tone === "brand" ? "light" : "outline" })}
        >
          {section.secondaryCtaLabel}
        </a>
      )}
    </div>
  );
}

function Arrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M3 8h10m0 0L9 4m4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Words rise in one after another on load. */
function AnimatedHeading({ text, className }: { text: string; className: string }) {
  return (
    <h1 className={className} aria-label={text}>
      {text.split(" ").map((word, i) => (
        <span key={i} aria-hidden className={css({ display: "inline-block", overflow: "hidden", verticalAlign: "top", pb: "0.08em" })}>
          <span
            className={css({ display: "inline-block", animation: "riseIn 0.9s cubic-bezier(.2,.7,.2,1) both", _motionOff: { animation: "none" } })}
            style={{ animationDelay: `${120 + i * 70}ms` }}
          >
            {word}
            {" "}
          </span>
        </span>
      ))}
    </h1>
  );
}

/** Full-bleed photo, slow ken-burns zoom, text over a dark gradient. */
function ImageHero({ section }: Props) {
  return (
    <section
      id="top"
      className={css({ position: "relative", minH: "min(100svh, 920px)", display: "flex", alignItems: "flex-end", color: "white", overflow: "hidden", bg: "black" })}
    >
      {section.image && (
        <img
          src={section.image}
          alt=""
          className={cx(coverImage, css({ position: "absolute", inset: "0", animation: "kenBurns 14s ease-out both", _motionOff: { animation: "none" } }))}
        />
      )}
      <div
        className={css({
          position: "absolute",
          inset: "0",
          bg: "linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,.15) 35%, rgba(0,0,0,.75) 100%)",
        })}
      />
      <div className={css({ position: "relative", maxW: "7xl", mx: "auto", w: "full", px: { base: "5", md: "8" }, pb: { base: "16", md: "24" }, pt: "40" })}>
        {section.eyebrow && <p className={css(eyebrowStyle, { animation: "riseIn 0.9s both" })}>{section.eyebrow}</p>}
        <AnimatedHeading text={section.heading} className={css(headingStyle, { fontSize: "clamp(3rem, 8vw, 7.5rem)", maxW: "14ch" })} />
        {section.subheading && (
          <p className={css({ fontSize: { base: "lg", md: "xl" }, maxW: "52ch", mt: "6", opacity: 0.85, animation: "riseIn 0.9s 0.5s both" })}>
            {section.subheading}
          </p>
        )}
        <div className={css({ animation: "riseIn 0.9s 0.7s both" })}>
          <Ctas section={section} tone="photo" />
        </div>
      </div>
      <div
        aria-hidden
        className={css({
          position: "absolute",
          right: { base: "5", md: "8" },
          bottom: { base: "6", md: "10" },
          display: { base: "none", md: "flex" },
          alignItems: "center",
          gap: "3",
          fontSize: "xs",
          letterSpacing: "0.3em",
          textTransform: "uppercase",
          opacity: 0.7,
          writingMode: "vertical-rl",
        })}
      >
        Scroll
        <span className={css({ w: "1px", h: "12", bg: "white", animation: "float 2.4s ease-in-out infinite" })} />
      </div>
    </section>
  );
}

/** Text on one side, a large rounded photo with a floating badge on the other. */
function SplitHero({ section }: Props) {
  return (
    <section id="top" className={css({ px: { base: "5", md: "8" }, pt: { base: "10", md: "16" }, pb: { base: "16", md: "24" } })}>
      <div
        className={css({
          maxW: "7xl",
          mx: "auto",
          display: "grid",
          gap: { base: "12", lg: "16" },
          gridTemplateColumns: { base: "1fr", lg: "1.05fr 1fr" },
          alignItems: "center",
        })}
      >
        <div>
          {section.eyebrow && (
            <p
              className={css({
                display: "inline-flex",
                alignItems: "center",
                gap: "2",
                fontSize: "sm",
                fontWeight: "600",
                color: "site.primary",
                bg: "color-mix(in srgb, var(--colors-site-primary) 10%, transparent)",
                px: "4",
                py: "2",
                rounded: "full",
                mb: "6",
              })}
            >
              <span className={css({ w: "2", h: "2", rounded: "full", bg: "site.primary" })} />
              {section.eyebrow}
            </p>
          )}
          <AnimatedHeading text={section.heading} className={css(headingStyle, { fontSize: "clamp(2.8rem, 6.5vw, 5.75rem)", color: "site.text" })} />
          {section.subheading && (
            <p className={css({ fontSize: { base: "lg", md: "xl" }, color: "site.muted", maxW: "46ch", mt: "6", animation: "riseIn 0.9s 0.45s both" })}>
              {section.subheading}
            </p>
          )}
          <div className={css({ animation: "riseIn 0.9s 0.6s both" })}>
            <Ctas section={section} tone="plain" />
          </div>
        </div>
        <div className={css({ position: "relative", animation: "riseIn 1.1s 0.2s both" })}>
          <div className={css({ aspectRatio: "4 / 5", rounded: "calc(var(--radii-site) * 2)", overflow: "hidden", bg: "site.surface", maxH: "640px", w: "full" })}>
            {section.image && <img src={resized(section.image, 1100)} alt="" className={coverImage} />}
          </div>
          {section.badgeText && (
            <div
              className={css({
                position: "absolute",
                left: { base: "4", md: "-8" },
                bottom: { base: "4", md: "12" },
                bg: "site.surface",
                color: "site.text",
                px: "5",
                py: "4",
                rounded: "site",
                boxShadow: "0 24px 48px -20px rgba(0,0,0,.35)",
                fontWeight: "600",
                fontSize: "sm",
                animation: "float 5s ease-in-out infinite",
                _motionOff: { animation: "none" },
              })}
            >
              {section.badgeText}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** Brand-colour background with a big, slowly turning product photo. */
function ProductHero({ section }: Props) {
  return (
    <section id="top" className={css({ px: { base: "3", md: "5" }, pt: "3" })}>
      <div
        className={css({
          position: "relative",
          overflow: "hidden",
          bg: "site.primary",
          color: "site.onPrimary",
          rounded: "calc(var(--radii-site) * 1.5)",
          px: { base: "6", md: "14" },
          py: { base: "14", md: "20" },
          display: "grid",
          gap: "10",
          gridTemplateColumns: { base: "1fr", lg: "1.1fr 1fr" },
          alignItems: "center",
          minH: { lg: "640px" },
        })}
      >
        <div className={css({ position: "relative", zIndex: "1" })}>
          {section.eyebrow && (
            <p
              className={css({
                display: "inline-block",
                bg: "site.accent",
                color: "site.text",
                fontWeight: "700",
                fontSize: "sm",
                px: "4",
                py: "1.5",
                rounded: "full",
                mb: "6",
                transform: "rotate(-2deg)",
              })}
            >
              {section.eyebrow}
            </p>
          )}
          <AnimatedHeading text={section.heading} className={css(headingStyle, { fontSize: "clamp(2.6rem, 6vw, 5.5rem)" })} />
          {section.subheading && (
            <p className={css({ fontSize: { base: "lg", md: "xl" }, maxW: "40ch", mt: "6", opacity: 0.9 })}>{section.subheading}</p>
          )}
          <Ctas section={section} tone="brand" />
        </div>
        <div className={css({ position: "relative", justifySelf: "center", w: "min(520px, 100%)", aspectRatio: "1" })}>
          <div
            aria-hidden
            className={css({ position: "absolute", inset: "-8%", rounded: "full", borderWidth: "2px", borderStyle: "dashed", borderColor: "rgba(255,255,255,.35)", animation: "spin 40s linear infinite reverse", _motionOff: { animation: "none" } })}
          />
          {section.image && (
            <img
              src={resized(section.image, 1000, 1000)}
              alt=""
              className={cx(
                coverImage,
                css({ rounded: "full", boxShadow: "0 40px 80px -30px rgba(0,0,0,.55)", animation: "spin 60s linear infinite", _motionOff: { animation: "none" } }),
              )}
            />
          )}
          {section.badgeText && (
            <div
              className={css({
                position: "absolute",
                top: "4%",
                right: "0",
                w: { base: "24", md: "32" },
                h: { base: "24", md: "32" },
                rounded: "full",
                bg: "site.accent",
                color: "site.text",
                display: "grid",
                placeItems: "center",
                textAlign: "center",
                fontFamily: "siteHeading",
                fontWeight: "800",
                fontSize: { base: "lg", md: "2xl" },
                lineHeight: "1",
                transform: "rotate(12deg)",
                boxShadow: "0 16px 32px -12px rgba(0,0,0,.4)",
                animation: "float 4s ease-in-out infinite",
                _motionOff: { animation: "none" },
              })}
            >
              {section.badgeText}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** Oversized type, a rotating text badge and a pill-shaped photo. Made for rich motion. */
function TypographicHero({ section }: Props) {
  return (
    <section id="top" className={css({ px: { base: "5", md: "8" }, pt: { base: "12", md: "16" }, pb: { base: "14", md: "20" }, overflow: "hidden" })}>
      <div
        className={css({
          maxW: "7xl",
          mx: "auto",
          display: "grid",
          gridTemplateColumns: { base: "1fr", lg: "1fr auto" },
          gap: { base: "12", lg: "16" },
          alignItems: "end",
        })}
      >
        <div>
          {section.eyebrow && <p className={css(eyebrowStyle, { color: "site.muted", animation: "riseIn 0.9s both" })}>{section.eyebrow}</p>}
          <AnimatedHeading
            text={section.heading}
            className={css(headingStyle, { fontSize: "clamp(3.2rem, 8.2vw, 8.5rem)", lineHeight: "0.92", color: "site.text", maxW: "12ch" })}
          />
          <div className={css({ animation: "riseIn 0.9s 0.6s both", mt: { base: "8", md: "10" } })}>
            {section.subheading && <p className={css({ fontSize: { base: "lg", md: "xl" }, color: "site.muted", maxW: "42ch" })}>{section.subheading}</p>}
            <Ctas section={section} tone="plain" />
          </div>
        </div>
        <div className={css({ position: "relative", justifySelf: { base: "center", lg: "end" }, mb: { lg: "2" } })}>
          {section.image && (
            <div
              className={css({
                w: { base: "72", md: "80", xl: "96" },
                h: { base: "96", md: "28rem", xl: "34rem" },
                rounded: "999px",
                overflow: "hidden",
                animation: "riseIn 1.1s 0.3s both",
              })}
            >
              <img src={resized(section.image, 800)} alt="" className={cx(coverImage, css({ transition: "transform 1.2s", _hover: { transform: "scale(1.06)" } }))} />
            </div>
          )}
          {section.badgeText && <SpinningBadge text={section.badgeText} />}
        </div>
      </div>
    </section>
  );
}

function SpinningBadge({ text }: { text: string }) {
  return (
    <div
      aria-hidden
      className={css({
        position: "absolute",
        left: "-12",
        top: "8",
        w: "36",
        h: "36",
        rounded: "full",
        bg: "site.accent",
        color: "site.text",
        display: "grid",
        placeItems: "center",
      })}
    >
      <svg viewBox="0 0 100 100" className={css({ position: "absolute", inset: "0", animation: "spin 14s linear infinite", _motionOff: { animation: "none" } })}>
        <defs>
          <path id="badge-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <text fontSize="10.5" fontWeight="600" fill="currentColor" style={{ textTransform: "uppercase" }}>
          <textPath href="#badge-circle" textLength="236" lengthAdjust="spacing">{text}</textPath>
        </text>
      </svg>
      <svg width="28" height="28" viewBox="0 0 16 16" fill="none">
        <path d="M8 2v12m0 0 4.5-4.5M8 14l-4.5-4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/**
 * Full-screen photos that slowly zoom and cross-fade, a centred script line
 * and large heading with an ornament, and a glass strip with today's hours,
 * phone and address along the bottom.
 */
function ShowcaseHero({ section }: Props) {
  const { site } = useSite();
  const contact = sectionFor(site, "contact");
  const slides = [section.image, ...(section.slides ?? [])].filter(Boolean);
  const cycle = slides.length * 6;
  const facts = [
    contact?.hours[0] && { label: contact.hours[0].days, value: contact.hours[0].time },
    contact?.phone && { label: "Call us", value: contact.phone, href: `tel:${contact.phone.replace(/[^\d+]/g, "")}` },
    contact?.address && { label: "Find us", value: contact.address.split("\n")[0]! },
  ].filter(Boolean) as { label: string; value: string; href?: string }[];
  return (
    <section
      id="top"
      className={css({ position: "relative", minH: { base: "100svh", md: "max(100svh, 680px)" }, display: "flex", flexDir: "column", color: "white", overflow: "hidden", bg: "#0d0b09", isolation: "isolate" })}
    >
      {slides.map((src, i) => (
        <div
          key={i}
          aria-hidden
          className={css({ position: "absolute", inset: "0", zIndex: "-2", overflow: "hidden", _motionOff: { animation: "none!", opacity: "var(--first)" } })}
          style={
            slides.length > 1
              ? ({ animation: `slideFade ${cycle}s linear ${i * 6 - 1}s infinite`, opacity: i === 0 ? 1 : 0, "--first": i === 0 ? 1 : 0 } as React.CSSProperties)
              : undefined
          }
        >
          <img
            src={resized(src, 2000)}
            alt=""
            fetchPriority={i === 0 ? "high" : undefined}
            loading={i === 0 ? "eager" : "lazy"}
            className={cx(coverImage, css({ animation: "kenBurnsLoop 14s ease-in-out infinite alternate", _motionOff: { animation: "none" } }))}
          />
        </div>
      ))}
      <div
        aria-hidden
        className={css({ position: "absolute", inset: "0", zIndex: "-1" })}
        style={{ background: "radial-gradient(ellipse at center, rgba(10,8,6,.35) 0%, rgba(10,8,6,.7) 75%), linear-gradient(180deg, rgba(10,8,6,.55) 0%, rgba(10,8,6,0) 30%, rgba(10,8,6,.6) 100%)" }}
      />

      <div className={css({ flex: "1", display: "grid", placeItems: "center", textAlign: "center", px: { base: "5", md: "8" }, pt: { base: "28", md: "32" }, pb: { base: "16", md: "12" } })}>
        <div className={css({ display: "flex", flexDir: "column", alignItems: "center", maxW: "5xl" })}>
          {section.eyebrow && (
            <p className={css(eyebrowStyle, { color: "site.accent", animation: "riseIn 0.9s both", "[data-accent] &": { color: "site.accent", fontSize: "clamp(1.8rem, 3.4vw, 2.8rem)" } })}>{section.eyebrow}</p>
          )}
          <AnimatedHeading text={section.heading} className={css(headingStyle, { fontSize: "clamp(2.9rem, 8.4vw, 7.4rem)", lineHeight: "1", maxW: "16ch", textShadow: "0 2px 30px rgba(0,0,0,.3)" })} />
          <Ornament always className={css({ mt: "7", color: "site.accent", animation: "fadeIn 1s 0.6s both" })} />
          {section.subheading && (
            <p className={css({ fontSize: { base: "md", md: "xl" }, maxW: "54ch", mt: "6", opacity: 0.88, lineHeight: "1.6", animation: "riseIn 0.9s 0.5s both" })}>{section.subheading}</p>
          )}
          <div className={css({ animation: "riseIn 0.9s 0.7s both", "& > div": { justifyContent: "center", mt: "9" } })}>
            <Ctas section={section} tone="photo" />
          </div>
        </div>
      </div>

      <div aria-hidden className={css({ display: { base: "none", md: "flex" }, justifyContent: "center", pb: "6" })}>
        <span className={css({ w: "6", h: "10", rounded: "full", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.7)", display: "flex", justifyContent: "center", pt: "2" })}>
          <span className={css({ w: "1", h: "2", rounded: "full", bg: "white", animation: "scrollCue 1.8s ease-in-out infinite", _motionOff: { animation: "none" } })} />
        </span>
      </div>

      {facts.length > 0 && (
        <div className={css({ borderTopWidth: "1px", borderColor: "rgba(255,255,255,.16)", bg: "rgba(12,10,8,.38)", backdropFilter: "blur(10px)" })}>
          <ul
            className={css({ maxW: "7xl", mx: "auto", display: "grid", gridTemplateColumns: { base: "1fr", md: "repeat(3, 1fr)" }, px: { base: "5", md: "8" } })}
          >
            {facts.map((f, i) => (
              <li
                key={f.label}
                className={cx(
                  css({ py: { base: "3.5", md: "5" }, display: "flex", flexDir: { base: "row", md: "column" }, justifyContent: { base: "space-between", md: "center" }, alignItems: "center", gap: { base: "3", md: "1" }, textAlign: "center", borderColor: "rgba(255,255,255,.16)" }),
                  i > 0 ? css({ borderTopWidth: { base: "1px", md: "0" }, borderLeftWidth: { base: "0", md: "1px" } }) : undefined,
                  i > 0 && f.label !== "Call us" ? css({ hideBelow: "md" }) : undefined,
                )}
              >
                <span className={css({ fontSize: "11px", letterSpacing: "0.24em", textTransform: "uppercase", color: "site.accent", fontWeight: "600" })}>{f.label}</span>
                {f.href ? (
                  <a href={f.href} className={css({ fontSize: { base: "sm", md: "md" }, fontWeight: "500", _hover: { color: "site.accent" } })}>
                    {f.value}
                  </a>
                ) : (
                  <span className={css({ fontSize: { base: "sm", md: "md" }, fontWeight: "500" })}>{f.value}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

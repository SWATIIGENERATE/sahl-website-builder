import { css, cx } from "styled-system/css";
import { AtelierAbout } from "./Velvet";
import { DashAbout } from "./Basket";
import { InkAbout } from "./Umami";
import { SmokeAbout } from "./Smoke";
import { FolioAbout } from "./Verso";
import { resized } from "~/lib/site/images";
import type { SectionOf } from "~/lib/site/schema";
import { useSiteLinks } from "../context";
import { Ornament } from "../Ornament";
import { AboutReveal } from "./AboutReveal";
import { ChapterAbout } from "./Editorial";
import { OverlapAbout } from "./Kits";
import { coverImage, eyebrow, headingStyle, sectionInner, sectionWrap, siteButton } from "../ui";

export function About({ section }: { section: SectionOf<"about"> }) {
  if (section.variant === "folio") return <FolioAbout section={section} />;
  if (section.variant === "atelier") return <AtelierAbout section={section} />;
  if (section.variant === "dash") return <DashAbout section={section} />;
  if (section.variant === "ink") return <InkAbout section={section} />;
  if (section.variant === "smoke") return <SmokeAbout section={section} />;
  if (section.variant === "collage") return <Collage section={section} />;
  if (section.variant === "reveal") return <AboutReveal section={section} />;
  if (section.variant === "chapter") return <ChapterAbout section={section} />;
  if (section.variant === "overlap") return <OverlapAbout section={section} />;
  return section.variant === "statement" ? <Statement section={section} /> : <Split section={section} />;
}

/** Photo beside the story. */
function Split({ section }: { section: SectionOf<"about"> }) {
  return (
    <section id="about" className={sectionWrap}>
      <div
        className={cx(
          sectionInner,
          css({ display: "grid", gap: { base: "10", md: "20" }, gridTemplateColumns: { base: "1fr", md: "1fr 1fr" }, alignItems: "center" }),
        )}
      >
        {section.image && (
          <div data-reveal className={css({ position: "relative" })}>
            <div className={css({ aspectRatio: "4 / 5", overflow: "hidden", rounded: "site" })}>
              <img src={resized(section.image, 1000)} alt="" loading="lazy" className={coverImage} />
            </div>
            <div
              aria-hidden
              className={css({ position: "absolute", inset: "0", transform: "translate(18px, 18px)", borderWidth: "1px", borderColor: "site.accent", rounded: "site", zIndex: "-1", hideBelow: "md" })}
            />
          </div>
        )}
        <div data-reveal style={{ transitionDelay: "120ms" }}>
          {section.eyebrow && <p className={eyebrow}>{section.eyebrow}</p>}
          <h2 className={css(headingStyle, { fontSize: "clamp(2.1rem, 4.2vw, 3.6rem)", mb: "6" })}>{section.heading}</h2>
          <p className={css({ color: "site.muted", fontSize: { base: "md", md: "lg" }, lineHeight: "1.8", whiteSpace: "pre-line", maxW: "52ch" })}>{section.body}</p>
        </div>
      </div>
    </section>
  );
}

/** One large sentence, like a manifesto, with a small photo. */
function Statement({ section }: { section: SectionOf<"about"> }) {
  return (
    <section id="about" className={sectionWrap}>
      <div className={css({ maxW: "5xl", mx: "auto", textAlign: "center" })}>
        {section.eyebrow && (
          <p data-reveal className={eyebrow}>
            {section.eyebrow}
          </p>
        )}
        <h2 data-reveal className={css(headingStyle, { fontSize: "clamp(2rem, 5vw, 4.25rem)", lineHeight: "1.1" })}>
          {section.image && (
            <span
              className={css({
                display: "inline-block",
                w: "1.9em",
                h: "0.95em",
                rounded: "999px",
                overflow: "hidden",
                verticalAlign: "-0.08em",
                mx: "0.15em",
              })}
            >
              <img src={resized(section.image, 300)} alt="" className={coverImage} />
            </span>
          )}
          {section.heading}
        </h2>
        {section.body && (
          <p data-reveal style={{ transitionDelay: "120ms" }} className={css({ color: "site.muted", fontSize: { base: "md", md: "lg" }, mt: "8", maxW: "52ch", mx: "auto" })}>
            {section.body}
          </p>
        )}
      </div>
    </section>
  );
}

/**
 * Two overlapping photos in thin frames with a round badge, beside the
 * story, an ornament, the owner's signature and a link to the menu.
 */
function Collage({ section }: { section: SectionOf<"about"> }) {
  const links = useSiteLinks();
  return (
    <section id="about" className={cx(sectionWrap, css({ overflow: "hidden" }))}>
      <div className={cx(sectionInner, css({ display: "grid", gap: { base: "16", lg: "24" }, gridTemplateColumns: { base: "1fr", lg: "1.05fr 1fr" }, alignItems: "center" }))}>
        <div data-reveal className={css({ position: "relative", pb: { base: "14", md: "20" }, pr: { base: "10", md: "20" } })}>
          {section.image && (
            <div className={css({ position: "relative", aspectRatio: "4 / 5", maxW: "520px" })}>
              <div aria-hidden className={css({ position: "absolute", inset: "0", transform: "translate(-16px, -16px)", borderWidth: "1px", borderColor: "site.accent", rounded: "site" })} />
              <div className={css({ position: "relative", h: "full", overflow: "hidden", rounded: "site", boxShadow: "0 30px 60px -30px rgba(0,0,0,.45)" })}>
                <img src={resized(section.image, 1000)} alt="" loading="lazy" className={coverImage} />
              </div>
            </div>
          )}
          {section.image2 && (
            <div
              className={css({
                position: "absolute",
                right: "0",
                bottom: "0",
                w: { base: "48%", md: "46%" },
                aspectRatio: "1",
                overflow: "hidden",
                rounded: "site",
                borderWidth: { base: "6px", md: "10px" },
                borderColor: "site.bg",
                boxShadow: "0 24px 50px -24px rgba(0,0,0,.5)",
              })}
            >
              <img src={resized(section.image2, 600, 600)} alt="" loading="lazy" className={coverImage} />
            </div>
          )}
          {section.badge && (
            <div
              className={css({
                position: "absolute",
                top: { base: "-4", md: "8" },
                right: { base: "4", md: "8" },
                w: { base: "24", md: "32" },
                h: { base: "24", md: "32" },
                rounded: "full",
                bg: "site.primary",
                color: "site.onPrimary",
                display: "grid",
                placeItems: "center",
                textAlign: "center",
                p: "3",
                boxShadow: "0 0 0 6px color-mix(in srgb, var(--colors-site-primary) 22%, transparent), 0 18px 40px -18px rgba(0,0,0,.6)",
                animation: "float 6s ease-in-out infinite",
                _motionOff: { animation: "none" },
              })}
            >
              <span className={css(headingStyle, { fontSize: { base: "md", md: "xl" }, lineHeight: "1.1" })}>{section.badge}</span>
            </div>
          )}
        </div>

        <div data-reveal style={{ transitionDelay: "120ms" }}>
          {section.eyebrow && <p className={eyebrow}>{section.eyebrow}</p>}
          <h2 className={css(headingStyle, { fontSize: "clamp(2.2rem, 4.4vw, 3.8rem)", lineHeight: "1.08" })}>{section.heading}</h2>
          <Ornament always className={css({ my: "7" })} />
          <p className={css({ color: "site.muted", fontSize: { base: "md", md: "lg" }, lineHeight: "1.85", whiteSpace: "pre-line", maxW: "54ch" })}>{section.body}</p>
          <div className={css({ display: "flex", alignItems: "center", flexWrap: "wrap", gap: { base: "6", md: "10" }, mt: "10" })}>
            <a href={links.menu} className={siteButton({ size: "lg" })}>
              See the menu
            </a>
            {section.signature && (
              <p className={css({ fontFamily: "var(--fonts-site-accent)", fontSize: "clamp(1.8rem, 3vw, 2.4rem)", lineHeight: "1", color: "site.text", opacity: 0.85 })}>{section.signature}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

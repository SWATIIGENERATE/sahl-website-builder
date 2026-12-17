import { useEffect, useRef, useState, type ReactNode } from "react";
import { css, cx } from "styled-system/css";
import { FoodTypeMark } from "~/components/FoodTypeMark";
import { formatPrice } from "~/lib/sahl/pricing";
import type { SahlCategory, SahlItem } from "~/lib/sahl/types";
import { resized } from "~/lib/site/images";
import { canReserve, sectionFor } from "~/lib/site/pages";
import type { SectionOf } from "~/lib/site/schema";
import { useSite, useSiteLinks } from "../context";
import { ArrowLeftIcon } from "../icons";
import { ReservationForm } from "../Reservation";
import { SocialLinks } from "../Social";
import { coverImage, headingStyle, sectionInner, sectionWrap, siteButton } from "../ui";
import { OptionsHint, OrderControl } from "./MenuOrder";

/**
 * The editorial look (Maison): a printed-menu feel. Small spaced capitals
 * instead of script lines, hairline rules instead of ornaments, roman
 * numerals, arched photos, italic serif quotes and text links in place of
 * pill buttons. Every layout here works in light and dark.
 */

/** Small spaced capitals: the labels of the editorial look. */
export const smallCaps = css.raw({
  fontFamily: "siteBody",
  fontSize: "11px",
  fontWeight: "500",
  letterSpacing: "0.28em",
  textTransform: "uppercase",
  lineHeight: "1.4",
});
const label = css(smallCaps, { color: "site.accent" });
const mutedLabel = css(smallCaps, { color: "site.muted" });

/** A label with a short hairline before it: "—— Our story". */
export function Kicker({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cx(label, css({ display: "flex", alignItems: "center", gap: "4", mb: "6", _before: { content: '""', w: "10", h: "1px", bg: "currentColor", flexShrink: 0 } }), className)}>{children}</p>
  );
}

/** Underlined text link in small capitals, with an arrow that moves on hover. */
export function TextLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a
      href={href}
      className={cx(
        css(smallCaps, {
          display: "inline-flex",
          alignItems: "center",
          gap: "3",
          color: "site.text",
          pb: "1.5",
          borderBottomWidth: "1px",
          borderColor: "site.accent",
          "& svg": { transition: "transform .35s cubic-bezier(.2,.7,.2,1)" },
          _hover: { color: "site.accent", "& svg": { transform: "translateX(5px)" } },
        }),
        className,
      )}
    >
      {children}
      <Arrow />
    </a>
  );
}

function Arrow() {
  return (
    <svg width="22" height="10" viewBox="0 0 22 10" fill="none" aria-hidden>
      <path d="M0 5h20m0 0-4-4m4 4-4 4" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
export const toRoman = (n: number) => roman[n] ?? String(n + 1);
const pad = (n: number) => String(n).padStart(2, "0");

/** Square hairline arrow buttons, for carousels. */
function ArrowButtons({ onPrev, onNext, label: name }: { onPrev: () => void; onNext: () => void; label: string }) {
  const btn = css({
    display: "grid",
    placeItems: "center",
    w: "12",
    h: "12",
    color: "site.text",
    boxShadow: "inset 0 0 0 1px var(--colors-site-border)",
    cursor: "pointer",
    transition: "all .25s",
    _hover: { bg: "site.text", color: "site.bg", boxShadow: "none" },
  });
  return (
    <div className={css({ display: "flex", gap: "2" })}>
      <button type="button" className={btn} onClick={onPrev} aria-label={`Previous ${name}`}>
        <ArrowLeftIcon size={16} />
      </button>
      <button type="button" className={cx(btn, css({ "& svg": { transform: "scaleX(-1)" } }))} onClick={onNext} aria-label={`Next ${name}`}>
        <ArrowLeftIcon size={16} />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ hero */

/**
 * Big serif heading (last word in italics) beside a tall arched photo in a
 * fine frame, a small square photo overlapping it, a vertical line of text
 * and, underneath, a ruled line of today's hours, phone and address.
 */
export function EditorialHero({ section }: { section: SectionOf<"hero"> }) {
  const { site } = useSite();
  const links = useSiteLinks();
  const contact = sectionFor(site, "contact");
  const hasAbout = site.sections.some((s) => s.type === "about" && s.visible);
  const words = section.heading.trim().split(/\s+/);
  const last = words.length > 1 ? words.pop() : undefined;
  const inset = section.slides?.find(Boolean);
  const facts = [
    contact?.hours[0] && { label: contact.hours[0].days, value: contact.hours[0].time },
    contact?.phone && { label: "Reservations", value: contact.phone, href: `tel:${contact.phone.replace(/[^\d+]/g, "")}` },
    contact?.address && { label: "Find us", value: contact.address.split("\n")[0]! },
  ].filter(Boolean) as { label: string; value: string; href?: string }[];

  return (
    <section id="top" className={css({ px: { base: "5", md: "8" }, pt: { base: "6", md: "12", lg: "14" }, pb: { base: "14", md: "20" }, overflow: "hidden" })}>
      <div className={css({ maxW: "84rem", mx: "auto", display: "grid", gap: { base: "12", lg: "16" }, gridTemplateColumns: { base: "1fr", lg: "1.08fr 0.92fr" }, alignItems: "center" })}>
        <div className={css({ order: { base: 2, lg: 1 }, animation: "riseIn 1s cubic-bezier(.2,.7,.2,1) both", _motionOff: { animation: "none" } })}>
          {section.eyebrow && <Kicker>{section.eyebrow}</Kicker>}
          <h1 className={css(headingStyle, { fontSize: "clamp(3rem, 7.4vw, 7.6rem)", lineHeight: "0.94", letterSpacing: "-0.025em", maxW: "13ch" })}>
            {words.join(" ")}
            {last && (
              <>
                {" "}
                <em className={css({ fontStyle: "italic", color: "site.accent", fontWeight: "inherit" })}>{last}</em>
              </>
            )}
          </h1>
          {section.subheading && (
            <p className={css({ mt: { base: "7", md: "9" }, color: "site.muted", fontSize: { base: "md", md: "lg" }, lineHeight: "1.75", maxW: "42ch" })}>{section.subheading}</p>
          )}
          <div className={css({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: { base: "6", md: "10" }, mt: { base: "9", md: "12" } })}>
            {section.ctaLabel && (
              <a href={links.menu} className={css(siteButton.raw({ size: "lg" }), smallCaps, { fontSize: "12px", px: "9", py: "5", color: "site.onPrimary" })}>
                {section.ctaLabel}
              </a>
            )}
            {section.secondaryCtaLabel && <TextLink href={hasAbout ? links.section("about") : links.menu}>{section.secondaryCtaLabel}</TextLink>}
          </div>
        </div>

        <div className={css({ order: { base: 1, lg: 2 }, position: "relative", justifySelf: { base: "stretch", lg: "end" }, w: { base: "full", lg: "min(100%, 38rem)" }, pl: { base: "10", md: "16" }, pr: { base: "6", md: "12" } })}>
          {section.image && (
            <div className={css({ position: "relative", animation: "fadeIn 1.4s ease both", _motionOff: { animation: "none" } })}>
              <div aria-hidden className={css({ position: "absolute", inset: { base: "-10px", md: "-16px" }, borderWidth: "1px", borderColor: "site.accent", borderRadius: "999px 999px 0 0", opacity: 0.7 })} />
              <div className={css({ position: "relative", aspectRatio: { base: "4 / 4.4", md: "4 / 5.2" }, overflow: "hidden", borderRadius: "999px 999px 0 0", bg: "site.surface" })}>
                <img
                  src={resized(section.image, 1100)}
                  alt=""
                  fetchPriority="high"
                  className={cx(coverImage, css({ animation: "kenBurns 2.4s cubic-bezier(.2,.7,.2,1) both", _motionOff: { animation: "none" } }))}
                />
              </div>
            </div>
          )}
          {inset && (
            <div
              className={css({
                position: "absolute",
                left: "0",
                bottom: { base: "-8", md: "-10" },
                w: { base: "38%", md: "42%" },
                aspectRatio: "1",
                overflow: "hidden",
                borderWidth: { base: "6px", md: "10px" },
                borderColor: "site.bg",
                boxShadow: "0 30px 60px -30px rgba(0,0,0,.45)",
                animation: "riseIn 1.1s .35s cubic-bezier(.2,.7,.2,1) both",
                _motionOff: { animation: "none" },
              })}
            >
              <img src={resized(inset, 500, 500)} alt="" className={coverImage} />
            </div>
          )}
          <p
            aria-hidden
            className={css(smallCaps, {
              position: "absolute",
              right: "0",
              top: "50%",
              writingMode: "vertical-rl",
              transform: "translateY(-50%)",
              color: "site.muted",
              whiteSpace: "nowrap",
            })}
          >
            {site.name} <span className={css({ color: "site.accent", mx: "3" })}>◆</span> {section.badgeText || site.tagline}
          </p>
        </div>
      </div>

      {facts.length > 0 && (
        <ul className={css({ maxW: "84rem", mx: "auto", mt: { base: "16", md: "20" }, display: "grid", gridTemplateColumns: { base: "1fr", md: "repeat(3, 1fr)" }, borderTopWidth: "1px", borderColor: "site.border" })}>
          {facts.map((f, i) => (
            <li
              key={f.label}
              className={cx(
                css({ display: "flex", flexDir: { base: "row", md: "column" }, justifyContent: "space-between", gap: "2", pt: { base: "4", md: "6" }, pb: { base: "4", md: "0" }, borderColor: "site.border", md: { pl: "8", _first: { pl: "0" } } }),
                i > 0 ? css({ borderTopWidth: { base: "1px", md: "0" }, borderLeftWidth: { base: "0", md: "1px" } }) : undefined,
                i === 2 ? css({ hideBelow: "md" }) : undefined,
              )}
            >
              <span className={mutedLabel}>{f.label}</span>
              {f.href ? (
                <a href={f.href} className={css(headingStyle, { fontSize: { base: "lg", md: "2xl" }, _hover: { color: "site.accent" } })}>
                  {f.value}
                </a>
              ) : (
                <span className={css(headingStyle, { fontSize: { base: "lg", md: "2xl" } })}>{f.value}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ----------------------------------------------------------------- about */

/** Numbered heading and signature beside a drop-cap story; a wide captioned photo below. */
export function ChapterAbout({ section }: { section: SectionOf<"about"> }) {
  return (
    <section id="about" className={sectionWrap}>
      <div className={sectionInner}>
        <div className={css({ display: "grid", gap: { base: "8", lg: "20" }, gridTemplateColumns: { base: "1fr", lg: "0.85fr 1.15fr" }, alignItems: "start" })}>
          <div data-reveal>
            {section.eyebrow && <Kicker>{section.eyebrow}</Kicker>}
            <h2 className={css(headingStyle, { fontSize: "clamp(2.3rem, 4.6vw, 4.4rem)", lineHeight: "1.02" })}>{section.heading}</h2>
            {section.signature && (
              <p className={css(headingStyle, { fontStyle: "italic", fontSize: { base: "xl", md: "2xl" }, color: "site.accent", mt: { base: "6", md: "10" } })}>— {section.signature}</p>
            )}
          </div>
          <div data-reveal style={{ transitionDelay: "120ms" }} className={css({ pt: { lg: "14" } })}>
            {section.body.split(/\n\s*\n/).map((para, i) => (
              <p
                key={i}
                className={cx(
                  css({ color: "site.muted", fontSize: { base: "md", md: "lg" }, lineHeight: "1.85", whiteSpace: "pre-line", maxW: "60ch", "&:not(:first-child)": { mt: "5" } }),
                  i === 0
                    ? css({
                        _firstLetter: {
                          float: "left",
                          fontFamily: "siteHeading",
                          fontSize: "5.4em",
                          lineHeight: "0.8",
                          pr: "3",
                          pt: "1.5",
                          color: "site.accent",
                        },
                      })
                    : undefined,
                )}
              >
                {para}
              </p>
            ))}
          </div>
        </div>
        {section.image && (
          <figure data-reveal className={css({ mt: { base: "12", md: "20" } })}>
            <div className={css({ display: "grid", gap: { base: "3", md: "5" }, gridTemplateColumns: section.image2 ? { base: "1fr", md: "2.2fr 1fr" } : "1fr" })}>
              <div className={css({ aspectRatio: { base: "4 / 3", md: "16 / 8" }, overflow: "hidden" })}>
                <img src={resized(section.image, 1600)} alt="" loading="lazy" className={coverImage} />
              </div>
              {section.image2 && (
                <div className={css({ overflow: "hidden", hideBelow: "md" })}>
                  <img src={resized(section.image2, 700)} alt="" loading="lazy" className={coverImage} />
                </div>
              )}
            </div>
            <figcaption className={css({ display: "flex", justifyContent: "space-between", gap: "4", mt: "4", pt: "4", borderTopWidth: "1px", borderColor: "site.border" })}>
              <span className={label}>{section.badge || "The house"}</span>
              <span className={mutedLabel}>{section.eyebrow || "Our story"}</span>
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ menu */

type MenuPick = (item: SahlItem, categoryId: string) => void;

/** One dish on the printed menu: centred name, italic description, price and Add. */
export function CourseItem({ item, index, onOpen, onAdd }: { item: SahlItem; index: number; onOpen: () => void; onAdd: () => void }) {
  const { store } = useSite();
  return (
    <li data-reveal style={{ transitionDelay: `${(index % 2) * 80}ms` }} className={css({ position: "relative", textAlign: "center", opacity: item.available ? 1 : 0.5, display: "flex", flexDir: "column", alignItems: "center" })}>
      <button
        type="button"
        onClick={onOpen}
        disabled={!item.available}
        className={css(headingStyle, {
          fontSize: { base: "xl", md: "2xl" },
          lineHeight: "1.2",
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          gap: "2.5",
          transition: "color .25s",
          _hover: { color: "site.accent" },
          _after: { content: '""', position: "absolute", inset: "0", zIndex: "0" },
          _focusVisible: { outline: "none", _after: { outline: "1px solid", outlineColor: "site.accent", outlineOffset: "6px" } },
          _disabled: { cursor: "default" },
        })}
      >
        <FoodTypeMark type={item.food_type} />
        {item.title}
      </button>
      {item.description && (
        <p className={css(headingStyle, { fontStyle: "italic", fontWeight: "400", color: "site.muted", fontSize: { base: "md", md: "lg" }, lineHeight: "1.45", mt: "1.5", maxW: "38ch", lineClamp: "2", letterSpacing: "0" })}>{item.description}</p>
      )}
      <div className={css({ display: "flex", alignItems: "center", justifyContent: "center", gap: "4", mt: "3", minH: "8" })}>
        <span className={css(smallCaps, { fontSize: "12px", color: "site.accent", fontVariantNumeric: "tabular-nums" })}>{formatPrice(item.price, store.currency)}</span>
        <OrderControl item={item} look="list" onAdd={onAdd} onOpen={onOpen} />
      </div>
      <div className={css({ mt: "1.5" })}>
        <OptionsHint item={item} onOpen={onOpen} />
      </div>
    </li>
  );
}

/** Course heading: a roman numeral over the category name, between hairlines. */
export function CourseTitle({ index, name, count }: { index: number; name: string; count?: number }) {
  return (
    <div className={css({ textAlign: "center", mb: { base: "7", md: "10" } })}>
      <p className={css(headingStyle, { fontStyle: "italic", fontSize: "2xl", color: "site.accent", lineHeight: "1" })}>{toRoman(index)}</p>
      <h3
        className={css(smallCaps, {
          fontSize: { base: "12px", md: "13px" },
          letterSpacing: "0.34em",
          color: "site.text",
          mt: "3",
          display: "flex",
          alignItems: "center",
          gap: "5",
          _before: { content: '""', flex: "1", h: "1px", bg: "site.border" },
          _after: { content: '""', flex: "1", h: "1px", bg: "site.border" },
        })}
      >
        {name}
        {count !== undefined && <span className={css({ color: "site.muted", letterSpacing: "0.1em" })}>({count})</span>}
      </h3>
    </div>
  );
}

export const courseLayout = css({ display: "grid", columnGap: "16", rowGap: { base: "9", md: "12" }, gridTemplateColumns: { base: "1fr", md: "repeat(2, 1fr)" } });

/** A framed card, like a printed menu: a hairline frame with a second one inside it. */
const menuCard = css({
  position: "relative",
  maxW: "6xl",
  mx: "auto",
  bg: "site.surface",
  px: { base: "5", sm: "8", md: "16" },
  py: { base: "12", md: "20" },
  boxShadow: "0 0 0 1px var(--colors-site-border), 0 50px 100px -60px rgba(0,0,0,.45)",
  _before: { content: '""', position: "absolute", inset: { base: "8px", md: "14px" }, borderWidth: "1px", borderColor: "site.border", pointerEvents: "none" },
});

/** Home page menu: the first courses as a printed menu card, with a link to the full menu. */
export function CourseTeaser({ section, menu, onOpen, onAdd, dialog }: { section: SectionOf<"menu">; menu: SahlCategory[]; onOpen: MenuPick; onAdd: MenuPick; dialog: ReactNode }) {
  const links = useSiteLinks();
  const { site } = useSite();
  const courses = menu
    .map((c) => ({ ...c, itemsData: c.itemsData.filter((i) => i.available).slice(0, 3) }))
    .filter((c) => c.itemsData.length)
    .slice(0, 4);
  return (
    <section id="menu" className={sectionWrap}>
      <div className={menuCard}>
        <div data-reveal className={css({ textAlign: "center", mb: { base: "12", md: "16" } })}>
          {section.eyebrow && <p className={cx(label, css({ mb: "4" }))}>{section.eyebrow}</p>}
          <h2 className={css(headingStyle, { fontSize: "clamp(2.6rem, 6vw, 5rem)", lineHeight: "1" })}>{section.heading}</h2>
          <p className={cx(mutedLabel, css({ mt: "5" }))}>{site.tagline || "Served nightly"}</p>
        </div>
        <div className={css({ display: "grid", gap: { base: "14", md: "16" }, columnGap: "20", gridTemplateColumns: { base: "1fr", md: "repeat(2, 1fr)" } })}>
          {courses.map((c, ci) => (
            // An odd last course spans the card, its dishes side by side.
            <div key={c._id} className={courses.length % 2 === 1 && ci === courses.length - 1 && ci > 0 ? css({ gridColumn: { md: "1 / -1" } }) : undefined}>
              <CourseTitle index={ci} name={c.name} />
              <ul className={courses.length % 2 === 1 && ci === courses.length - 1 && ci > 0 ? cx(courseLayout, css({ gridTemplateColumns: { lg: "repeat(3, 1fr)" } })) : css({ display: "grid", rowGap: { base: "8", md: "10" } })}>
                {c.itemsData.map((item, i) => (
                  <CourseItem key={item._id} item={item} index={i} onOpen={() => onOpen(item, c._id)} onAdd={() => onAdd(item, c._id)} />
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className={css({ display: "flex", justifyContent: "center", mt: { base: "14", md: "16" } })}>
          <TextLink href={links.menu}>View the full menu</TextLink>
        </div>
      </div>
      {dialog}
    </section>
  );
}

/* --------------------------------------------------------------- gallery */

/** Tall captioned photos in a row that scrolls sideways, with arrows. The Gallery page shows them in staggered columns. */
export function FilmstripGallery({ section, page = false }: { section: SectionOf<"gallery">; page?: boolean }) {
  const images = section.images.filter((i) => i.src);
  const strip = useRef<HTMLUListElement>(null);
  if (images.length === 0) return null;
  const caption = (alt: string, i: number) => (
    <figcaption className={css({ display: "flex", alignItems: "baseline", gap: "3", mt: "4" })}>
      <span className={label}>No. {pad(i + 1)}</span>
      <span className={css(headingStyle, { fontSize: { base: "lg", md: "xl" }, fontStyle: "italic" })}>{alt}</span>
    </figcaption>
  );

  if (page) {
    return (
      <section id="gallery" className={sectionWrap}>
        <ul className={cx(sectionInner, css({ display: "grid", gridTemplateColumns: { base: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" }, columnGap: { base: "5", md: "8" }, rowGap: { base: "8", md: "12" }, lg: { "& > li:nth-child(3n+2)": { mt: "16" } } }))}>
          {images.map((img, i) => (
            <li key={i} data-reveal style={{ transitionDelay: `${(i % 3) * 90}ms` }}>
              <figure>
                <div className={css({ overflow: "hidden", "& img": { transition: "transform 1.2s cubic-bezier(.2,.7,.2,1)" }, "&:hover img": { transform: "scale(1.05)" } })}>
                  <img src={resized(img.src, 900)} alt={img.alt} loading="lazy" className={css({ w: "full", display: "block", aspectRatio: "3 / 4", objectFit: "cover" })} />
                </div>
                {caption(img.alt, i)}
              </figure>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  const scroll = (dir: 1 | -1) => {
    const el = strip.current;
    if (!el) return;
    const card = el.querySelector("li");
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 320) + 24), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <section id="gallery" className={css({ py: { base: "16", md: "28" }, overflow: "hidden" })}>
      <div className={css({ px: { base: "5", md: "8" } })}>
      <div className={cx(sectionInner, css({ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "6", mb: { base: "8", md: "12" } }))}>
        <div data-reveal>
          <Kicker>Gallery</Kicker>
          {section.heading && <h2 className={css(headingStyle, { fontSize: "clamp(2.3rem, 4.6vw, 4.2rem)" })}>{section.heading}</h2>}
        </div>
        {images.length > 2 && (
          <div className={css({ hideBelow: "md" })}>
            <ArrowButtons onPrev={() => scroll(-1)} onNext={() => scroll(1)} label="photo" />
          </div>
        )}
      </div>
      </div>
      <ul
        ref={strip}
        className={css({
          display: "flex",
          gap: { base: "4", md: "6" },
          overflowX: "auto",
          scrollSnapType: "x mandatory",
          scrollbarWidth: "none",
          "&::-webkit-scrollbar": { display: "none" },
          px: { base: "5", md: "max(2rem, calc((100vw - 80rem) / 2))" },
          scrollPaddingInline: { base: "5", md: "max(2rem, calc((100vw - 80rem) / 2))" },
        })}
      >
        {images.map((img, i) => (
          <li key={i} data-reveal style={{ transitionDelay: `${(i % 4) * 90}ms` }} className={css({ flex: { base: "0 0 74%", sm: "0 0 46%", md: "0 0 34%", lg: "0 0 27%" }, scrollSnapAlign: "start", _even: { pt: { md: "14" } } })}>
            <figure>
              <div className={css({ aspectRatio: "3 / 4", overflow: "hidden", "& img": { transition: "transform 1.2s cubic-bezier(.2,.7,.2,1)" }, "&:hover img": { transform: "scale(1.06)" } })}>
                <img src={resized(img.src, 800)} alt={img.alt} loading="lazy" className={coverImage} />
              </div>
              {caption(img.alt, i)}
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* --------------------------------------------------------------- reviews */

/** One large italic quote at a time, beside a counter and arrows. No photo. */
export function PressReviews({ section }: { section: SectionOf<"testimonials"> }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = section.items.length;
  useEffect(() => {
    if (paused || count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 7000);
    return () => clearInterval(t);
  }, [paused, count]);
  const go = (d: number) => setIndex((i) => (i + d + count) % count);
  return (
    <section
      aria-roledescription="carousel"
      aria-label={section.heading || "Reviews"}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      className={css({ px: { base: "5", md: "8" }, pt: { base: "16", md: "28" }, pb: { base: "4", md: "8" } })}
    >
      <div className={cx(sectionInner, css({ display: "grid", gap: { base: "10", lg: "20" }, gridTemplateColumns: { base: "1fr", lg: "0.7fr 2fr" }, borderTopWidth: "1px", borderColor: "site.border", pt: { base: "10", md: "14" } }))}>
        <div data-reveal className={css({ display: "flex", flexDir: { base: "row", lg: "column" }, justifyContent: "space-between", alignItems: { base: "flex-end", lg: "flex-start" }, gap: "8" })}>
          <div>
            <p className={label}>{section.heading || "Kind words"}</p>
            <p aria-hidden className={css(headingStyle, { fontSize: { base: "5xl", md: "7xl" }, mt: { base: "4", md: "8" }, lineHeight: "1", fontVariantNumeric: "lining-nums tabular-nums" })}>
              {pad(index + 1)}
              <span className={css({ color: "site.muted", fontSize: "0.4em", ml: "2" })}>/ {pad(count)}</span>
            </p>
          </div>
          {count > 1 && <ArrowButtons onPrev={() => go(-1)} onNext={() => go(1)} label="review" />}
        </div>
        <div className={css({ display: "grid" })}>
          {section.items.map((t, i) => (
            <figure
              key={i}
              aria-hidden={i !== index}
              className={cx(
                css({ gridArea: "1 / 1", transition: "opacity .9s ease, transform .9s cubic-bezier(.2,.7,.2,1), filter .9s", alignSelf: "center" }),
                i === index ? css({ opacity: 1, transform: "none" }) : css({ opacity: 0, transform: "translateX(24px)", filter: "blur(4px)", pointerEvents: "none" }),
              )}
            >
              <blockquote className={css(headingStyle, { fontStyle: "italic", fontWeight: "400", fontSize: "clamp(1.75rem, 3.5vw, 3.3rem)", lineHeight: "1.22", letterSpacing: "-0.01em", textIndent: { md: "-0.42em" } })}>
                <span aria-hidden className={css({ color: "site.accent" })}>“</span>
                {t.quote}
                <span aria-hidden className={css({ color: "site.accent" })}>”</span>
              </blockquote>
              <figcaption className={cx(mutedLabel, css({ display: "flex", alignItems: "center", gap: "4", mt: { base: "7", md: "10" }, _before: { content: '""', w: "10", h: "1px", bg: "site.accent" } }))}>{t.author}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Reviews page: every quote, two columns, between hairlines. */
export function PressReviewsGrid({ section }: { section: SectionOf<"testimonials"> }) {
  return (
    <section className={sectionWrap}>
      <ul className={cx(sectionInner, css({ display: "grid", columnGap: "16", gridTemplateColumns: { base: "1fr", md: "repeat(2, 1fr)" }, borderTopWidth: "1px", borderColor: "site.border" }))}>
        {section.items.map((t, i) => (
          <li key={i} data-reveal style={{ transitionDelay: `${(i % 2) * 90}ms` }} className={css({ py: { base: "8", md: "12" }, borderBottomWidth: "1px", borderColor: "site.border" })}>
            <p className={label}>No. {pad(i + 1)}</p>
            <blockquote className={css(headingStyle, { fontStyle: "italic", fontWeight: "400", fontSize: { base: "2xl", md: "3xl" }, lineHeight: "1.3", mt: "4" })}>“{t.quote}”</blockquote>
            <p className={cx(mutedLabel, css({ mt: "5" }))}>{t.author}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* --------------------------------------------------------------- booking */

/** The booking form on a framed card, like a printed invitation. Without a way to book, a framed call to action. */
export function InvitationBooking({ section }: { section: SectionOf<"cta"> }) {
  const { site } = useSite();
  const links = useSiteLinks();
  const contact = sectionFor(site, "contact");
  const frame = css({
    position: "relative",
    maxW: "6xl",
    mx: "auto",
    px: { base: "6", md: "14" },
    py: { base: "12", md: "16" },
    bg: "site.surface",
    boxShadow: "0 0 0 1px var(--colors-site-accent), 0 50px 100px -60px rgba(0,0,0,.45)",
    _before: { content: '""', position: "absolute", inset: { base: "6px", md: "10px" }, borderWidth: "1px", borderColor: "color-mix(in srgb, var(--colors-site-accent) 45%, transparent)", pointerEvents: "none" },
  });

  if (!canReserve(site)) {
    return (
      <section className={sectionWrap}>
        <div data-reveal className={cx(frame, css({ textAlign: "center", display: "flex", flexDir: "column", alignItems: "center" }))}>
          <p className={label}>{site.name}</p>
          <h2 className={css(headingStyle, { fontSize: "clamp(2.2rem, 5vw, 4.2rem)", mt: "5", maxW: "18ch" })}>{section.heading}</h2>
          {section.text && <p className={css({ color: "site.muted", mt: "5", maxW: "48ch", lineHeight: "1.7" })}>{section.text}</p>}
          {section.ctaLabel && <TextLink href={links.menu} className={css({ mt: "10" })}>{section.ctaLabel}</TextLink>}
        </div>
      </section>
    );
  }

  return (
    <section id="book" className={sectionWrap}>
      <div className={cx(frame, css({ display: "grid", gap: { base: "10", lg: "16" }, gridTemplateColumns: { base: "1fr", lg: "0.85fr 1.15fr" } }))}>
        <div data-reveal>
          <p className={label}>Reservations</p>
          <h2 className={css(headingStyle, { fontSize: "clamp(2.2rem, 4.4vw, 3.8rem)", mt: "5", lineHeight: "1.04" })}>{section.heading}</h2>
          {section.text && <p className={css({ color: "site.muted", mt: "5", lineHeight: "1.75", maxW: "44ch" })}>{section.text}</p>}
          {contact && contact.hours.length > 0 && (
            <dl className={css({ mt: "10", display: "grid", gap: "5" })}>
              {contact.hours.map((h) => (
                <div key={h.days}>
                  <dt className={mutedLabel}>{h.days}</dt>
                  <dd className={css(headingStyle, { fontSize: "2xl", mt: "1" })}>{h.time}</dd>
                </div>
              ))}
            </dl>
          )}
          {contact?.phone && (
            <p className={css({ mt: "8", color: "site.muted", fontSize: "sm" })}>
              Or call{" "}
              <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className={css({ color: "site.text", borderBottomWidth: "1px", borderColor: "site.accent" })}>
                {contact.phone}
              </a>
            </p>
          )}
        </div>
        <div data-reveal style={{ transitionDelay: "120ms" }} className={css({ borderTopWidth: { base: "1px", lg: "0" }, borderLeftWidth: { base: "0", lg: "1px" }, borderColor: "site.border", pt: { base: "10", lg: "0" }, pl: { lg: "16" } })}>
          <ReservationForm />
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- contact */

/** Address, reservations and hours in three ruled columns, and a framed map below. */
export function ColumnsContact({ section }: { section: SectionOf<"contact"> }) {
  const { site } = useSite();
  const wa = section.whatsapp.replace(/[^\d]/g, "");
  const showMap = section.showMap !== false && section.address.trim().length > 0;
  const mapQuery = encodeURIComponent(`${site.name}, ${section.address.replace(/\n/g, ", ")}`);
  const col = css({ textAlign: "center", py: { base: "8", md: "4" }, px: { md: "8" }, display: "flex", flexDir: "column", alignItems: "center", gap: "4" });
  const small = css(smallCaps, { color: "site.text", borderBottomWidth: "1px", borderColor: "site.accent", pb: "1", _hover: { color: "site.accent" } });
  return (
    <section id="contact" className={sectionWrap}>
      <div className={sectionInner}>
        {section.heading && (
          <div data-reveal className={css({ textAlign: "center", mb: { base: "8", md: "14" } })}>
            <p className={label}>Contact</p>
            <h2 className={css(headingStyle, { fontSize: "clamp(2.3rem, 5vw, 4.4rem)", mt: "4" })}>{section.heading}</h2>
          </div>
        )}
        <div className={css({ display: "grid", gridTemplateColumns: { base: "1fr", md: "repeat(3, 1fr)" }, borderTopWidth: "1px", borderBottomWidth: "1px", borderColor: "site.border", py: { md: "10" } })}>
          <div data-reveal className={col}>
            <p className={mutedLabel}>Address</p>
            <p className={css(headingStyle, { fontSize: { base: "xl", md: "2xl" }, lineHeight: "1.35", whiteSpace: "pre-line" })}>{section.address}</p>
            {section.address && (
              <a href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noreferrer" className={small}>
                Directions
              </a>
            )}
          </div>
          <div data-reveal style={{ transitionDelay: "90ms" }} className={cx(col, css({ borderColor: "site.border", borderTopWidth: { base: "1px", md: "0" }, borderLeftWidth: { base: "0", md: "1px" } }))}>
            <p className={mutedLabel}>Reservations</p>
            {section.phone && (
              <a href={`tel:${section.phone.replace(/\s/g, "")}`} className={css(headingStyle, { fontSize: { base: "2xl", md: "3xl" }, _hover: { color: "site.accent" } })}>
                {section.phone}
              </a>
            )}
            <div className={css({ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "5" })}>
              {wa && (
                <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className={small}>
                  WhatsApp
                </a>
              )}
              {section.email && (
                <a href={`mailto:${section.email}`} className={small}>
                  Email
                </a>
              )}
            </div>
            <SocialLinks social={site.social} />
          </div>
          <div data-reveal style={{ transitionDelay: "180ms" }} className={cx(col, css({ borderColor: "site.border", borderTopWidth: { base: "1px", md: "0" }, borderLeftWidth: { base: "0", md: "1px" } }))}>
            <p className={mutedLabel}>Hours</p>
            <dl className={css({ display: "grid", gap: "3" })}>
              {section.hours.map((h, i) => (
                <div key={i}>
                  <dt className={css({ color: "site.muted", fontSize: "sm" })}>{h.days}</dt>
                  <dd className={css(headingStyle, { fontSize: "xl" })}>{h.time}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        {showMap && (
          <div data-reveal className={css({ mt: { base: "10", md: "14" }, p: { base: "2", md: "3" }, boxShadow: "inset 0 0 0 1px var(--colors-site-border)" })}>
            <iframe
              title={`Map to ${site.name}`}
              src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className={css({ display: "block", w: "full", h: { base: "260px", md: "340px" }, border: "0", filter: "grayscale(1) contrast(1.05)" })}
            />
          </div>
        )}
      </div>
    </section>
  );
}

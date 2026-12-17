import type { ReactNode } from "react";
import { css, cx } from "styled-system/css";
import { FoodTypeMark } from "~/components/FoodTypeMark";
import { formatPrice } from "~/lib/sahl/pricing";
import type { SahlItem } from "~/lib/sahl/types";
import { resized } from "~/lib/site/images";
import { canReserve, sectionFor } from "~/lib/site/pages";
import type { SectionOf } from "~/lib/site/schema";
import { useOrdering, useSite, useSiteLinks } from "../context";
import { ReservationForm } from "../Reservation";
import { SocialLinks } from "../Social";
import { coverImage, eyebrow, headingStyle, panelCard, sectionInner, sectionWrap, siteButton } from "../ui";
import { OptionsHint, OrderControl } from "./MenuOrder";

/**
 * Section layouts that belong to one template's look each, so no two
 * templates share a layout by default (every template can still pick any):
 * - Slice (bold, loud): stickers, scatter, bubbles, poster
 * - Brew (lab, grotesk, ruled): tiles, coupon, squares, tickets, split, ticket
 * - Garden (fresh, soft, rounded): pills, rows menu, rows offers, overlap, masonry, avatars, panel, mapcard
 * - Pour (candy): sticker offers, marquee gallery, blob, chips
 */

const tilts = [-3, 2.5, -1.5, 3, -2.5, 1.5, -2, 2];
const tilt = (i: number) => tilts[i % tilts.length]!;
const initials = (name: string) =>
  name
    .split(/[\s,]+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("") || "★";

function Heading({ kicker, title, center, className }: { kicker?: string; title?: string; center?: boolean; className?: string }) {
  if (!kicker && !title) return null;
  return (
    <div data-reveal className={cx(css({ mb: { base: "8", md: "12" } }), center ? css({ textAlign: "center" }) : undefined, className)}>
      {kicker && <p className={eyebrow}>{kicker}</p>}
      {title && <h2 className={css(headingStyle, { fontSize: "clamp(2.1rem, 4.5vw, 3.75rem)" })}>{title}</h2>}
    </div>
  );
}

function contactBits(site: ReturnType<typeof useSite>["site"], section: SectionOf<"contact">) {
  const wa = section.whatsapp.replace(/[^\d]/g, "");
  const mapQuery = encodeURIComponent(`${site.name}, ${section.address.replace(/\n/g, ", ")}`);
  const showMap = section.showMap !== false && section.address.trim().length > 0;
  return { wa, mapQuery, showMap, tel: `tel:${section.phone.replace(/\s/g, "")}`, directions: `https://www.google.com/maps/search/?api=1&query=${mapQuery}`, embed: `https://www.google.com/maps?q=${mapQuery}&output=embed` };
}

function Map({ src, title, className }: { src: string; title: string; className?: string }) {
  return <iframe title={title} src={src} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className={cx(css({ display: "block", w: "full", border: "0" }), className)} />;
}

/* ============================================================ highlights */

/** Slice: round, tilted stickers in the brand and accent colours. */
export function StickersHighlights({ section }: { section: SectionOf<"highlights"> }) {
  return (
    <section className={css({ px: { base: "5", md: "8" }, py: { base: "14", md: "20" } })}>
      <ul className={css({ maxW: "6xl", mx: "auto", display: "grid", gridTemplateColumns: { base: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }, gap: { base: "5", md: "8" }, justifyItems: "center" })}>
        {section.items.map((item, i) => (
          <li
            key={i}
            data-reveal
            className={cx(
              css({
                w: { base: "40", md: "52" },
                aspectRatio: "1",
                rounded: "full",
                display: "flex",
                flexDir: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                p: "5",
                boxShadow: "0 18px 40px -20px rgba(0,0,0,.45)",
                transition: "transform .45s cubic-bezier(.2,.9,.2,1.4)",
                _hover: { transform: "rotate(0deg) scale(1.06)!" },
              }),
              i % 2 ? css({ bg: "site.accent", color: "light-dark(var(--colors-site-text), var(--colors-site-bg))" }) : css({ bg: "site.primary", color: "site.onPrimary" }),
            )}
            style={{ transform: `rotate(${tilt(i) * 2}deg)`, transitionDelay: `${i * 80}ms` }}
          >
            <span className={css(headingStyle, { fontSize: { base: "3xl", md: "5xl" }, lineHeight: "1" })}>{item.title}</span>
            <span className={css({ fontSize: { base: "xs", md: "sm" }, fontWeight: "700", mt: "2", lineHeight: "1.3", maxW: "14ch" })}>{item.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Brew: a ruled grid of tiles, one filled with the brand colour. */
export function TilesHighlights({ section }: { section: SectionOf<"highlights"> }) {
  return (
    <section className={css({ px: { base: "5", md: "8" }, py: { base: "12", md: "16" } })}>
      <ul className={css({ maxW: "84rem", mx: "auto", display: "grid", gridTemplateColumns: { base: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" }, gap: "3" })}>
        {section.items.map((item, i) => (
          <li
            key={i}
            data-reveal
            style={{ transitionDelay: `${i * 80}ms` }}
            className={cx(
              css({ rounded: "site", p: { base: "5", md: "7" }, minH: { base: "36", md: "52" }, display: "flex", flexDir: "column", justifyContent: "space-between", gap: "4" }),
              i === 1 ? css({ bg: "site.primary", color: "site.onPrimary" }) : css({ bg: "site.surface", boxShadow: "inset 0 0 0 1px var(--colors-site-border)" }),
            )}
          >
            <span className={css({ fontSize: "xs", fontWeight: "700", letterSpacing: "0.14em", textTransform: "uppercase", opacity: 0.7 })}>0{i + 1}</span>
            <div>
              <p className={css(headingStyle, { fontSize: { base: "3xl", md: "6xl" }, lineHeight: "0.95", letterSpacing: "-0.04em" })}>{item.title}</p>
              <p className={css({ fontSize: { base: "xs", md: "sm" }, mt: "2", opacity: 0.75 })}>{item.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Garden: soft rounded pills with a leaf dot. */
export function PillsHighlights({ section }: { section: SectionOf<"highlights"> }) {
  return (
    <section className={css({ px: { base: "5", md: "8" }, py: { base: "10", md: "14" } })}>
      <ul className={css({ maxW: "7xl", mx: "auto", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: { base: "3", md: "4" } })}>
        {section.items.map((item, i) => (
          <li
            key={i}
            data-reveal
            style={{ transitionDelay: `${i * 80}ms` }}
            className={css({ display: "flex", alignItems: "center", gap: "4", pl: "2", pr: { base: "5", md: "7" }, py: "2", rounded: "full", bg: "site.surface", boxShadow: "0 0 0 1px var(--colors-site-border), 0 10px 30px -22px rgba(0,0,0,.35)" })}
          >
            <span aria-hidden className={css({ w: { base: "11", md: "14" }, h: { base: "11", md: "14" }, rounded: "full", display: "grid", placeItems: "center", bg: "color-mix(in srgb, var(--colors-site-primary) 14%, transparent)", color: "site.primary", flexShrink: 0 })}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
              </svg>
            </span>
            <span>
              <span className={css(headingStyle, { display: "block", fontSize: { base: "lg", md: "xl" } })}>{item.title}</span>
              <span className={css({ display: "block", fontSize: "sm", color: "site.muted" })}>{item.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ================================================================ offers */

function OfferCta({ className }: { className?: string }) {
  const links = useSiteLinks();
  const ordering = useOrdering();
  return (
    <a href={links.menu} className={cx(css({ fontWeight: "700", fontSize: "sm", display: "inline-flex", alignItems: "center", gap: "2", _hover: { gap: "3" }, transition: "gap .2s" }), className)}>
      {ordering ? "Order with this" : "See the menu"} <span aria-hidden>→</span>
    </a>
  );
}

/** Brew: tear-off coupons with a dashed cut line and punched notches. */
export function CouponOffers({ section }: { section: SectionOf<"offers"> }) {
  return (
    <section id="offers" className={sectionWrap}>
      <div className={sectionInner}>
        <Heading title={section.heading} />
        <ul className={css({ display: "grid", gap: "5", gridTemplateColumns: { base: "1fr", lg: "repeat(2, 1fr)" } })}>
          {section.items.map((o, i) => (
            <li key={i} data-reveal style={{ transitionDelay: `${i * 90}ms` }} className={css({ position: "relative", display: "grid", gridTemplateColumns: { base: "1fr", sm: "1fr auto" }, bg: "site.surface", rounded: "site", boxShadow: "inset 0 0 0 1px var(--colors-site-border)" })}>
              <div className={css({ p: { base: "6", md: "8" }, display: "flex", gap: "5", alignItems: "center" })}>
                {o.image && (
                  <div className={css({ w: { base: "20", md: "24" }, h: { base: "20", md: "24" }, flexShrink: 0, rounded: "full", overflow: "hidden" })}>
                    <img src={resized(o.image, 240, 240)} alt="" loading="lazy" className={coverImage} />
                  </div>
                )}
                <div>
                  <h3 className={css(headingStyle, { fontSize: { base: "xl", md: "2xl" } })}>{o.title}</h3>
                  <p className={css({ color: "site.muted", fontSize: "sm", mt: "1.5" })}>{o.description}</p>
                  <OfferCta className={css({ mt: "3", color: "site.primary" })} />
                </div>
              </div>
              <div
                className={css({
                  position: "relative",
                  display: "flex",
                  flexDir: { base: "row", sm: "column" },
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "2",
                  px: { base: "6", sm: "8" },
                  py: { base: "5", sm: "6" },
                  borderTopWidth: { base: "2px", sm: "0" },
                  borderLeftWidth: { base: "0", sm: "2px" },
                  borderStyle: "dashed",
                  borderColor: "site.border",
                  _before: { content: '""', position: "absolute", w: "6", h: "6", rounded: "full", bg: "site.bg", top: { base: "-3", sm: "-3" }, left: { base: "-3", sm: "-3" }, boxShadow: "inset 0 0 0 1px var(--colors-site-border)" },
                  _after: { content: '""', position: "absolute", w: "6", h: "6", rounded: "full", bg: "site.bg", bottom: { base: "auto", sm: "-3" }, top: { base: "-3", sm: "auto" }, right: { base: "-3", sm: "auto" }, left: { base: "auto", sm: "-3" }, boxShadow: "inset 0 0 0 1px var(--colors-site-border)" },
                })}
              >
                <span className={css({ fontSize: "10px", fontWeight: "700", letterSpacing: "0.16em", textTransform: "uppercase", color: "site.muted" })}>{o.code ? "Code" : "In store"}</span>
                <span className={css({ fontFamily: "ui-monospace, monospace", fontSize: { base: "lg", md: "xl" }, fontWeight: "700", letterSpacing: "0.06em" })}>{o.code || "Ask us"}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Pour: round stickers with the photo, tilted, the code on a tag. */
export function StickerOffers({ section }: { section: SectionOf<"offers"> }) {
  return (
    <section id="offers" className={cx(sectionWrap, css({ overflow: "hidden" }))}>
      <div className={sectionInner}>
        <Heading title={section.heading} center />
        <ul className={css({ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: { base: "10", md: "14" } })}>
          {section.items.map((o, i) => (
            <li key={i} data-reveal style={{ transitionDelay: `${i * 100}ms` }} className={css({ w: { base: "17rem", md: "21rem" }, display: "flex", flexDir: "column", alignItems: "center", textAlign: "center" })}>
              <div
                className={css({ position: "relative", w: "full", aspectRatio: "1", rounded: "full", p: "3", bg: "site.surface", boxShadow: "0 30px 60px -30px rgba(0,0,0,.45), inset 0 0 0 3px var(--colors-site-primary)", transition: "transform .5s cubic-bezier(.2,.9,.2,1.3)", _hover: { transform: "rotate(0deg) scale(1.04)!" } })}
                style={{ transform: `rotate(${tilt(i) * 2}deg)` }}
              >
                <div className={css({ w: "full", h: "full", rounded: "full", overflow: "hidden", bg: "site.primary" })}>{o.image && <img src={resized(o.image, 600, 600)} alt="" loading="lazy" className={coverImage} />}</div>
                {o.code && (
                  <span className={css({ position: "absolute", right: "-2", bottom: "6", px: "4", py: "2", rounded: "full", bg: "site.accent", color: "light-dark(var(--colors-site-text), var(--colors-site-bg))", fontWeight: "800", fontSize: "sm", letterSpacing: "0.06em", boxShadow: "0 10px 24px -10px rgba(0,0,0,.5)", transform: "rotate(-8deg)" })}>{o.code}</span>
                )}
              </div>
              <h3 className={css(headingStyle, { fontSize: { base: "2xl", md: "3xl" }, mt: "7" })}>{o.title}</h3>
              <p className={css({ color: "site.muted", mt: "2", maxW: "32ch" })}>{o.description}</p>
              <OfferCta className={css({ mt: "4", px: "5", py: "2.5", rounded: "full", bg: "site.primary", color: "site.onPrimary" })} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Garden: alternating rows, a rounded photo beside the offer. */
export function RowsOffers({ section }: { section: SectionOf<"offers"> }) {
  return (
    <section id="offers" className={sectionWrap}>
      <div className={css({ maxW: "6xl", mx: "auto" })}>
        <Heading title={section.heading} center />
        <ul className={css({ display: "grid", gap: { base: "10", md: "14" } })}>
          {section.items.map((o, i) => (
            <li key={i} data-reveal className={css({ display: "grid", gap: { base: "5", md: "12" }, gridTemplateColumns: { base: "1fr", md: "1.1fr 1fr" }, alignItems: "center" })}>
              <div className={cx(css({ aspectRatio: "16 / 10", rounded: "calc(var(--radii-site) * 1.4)", overflow: "hidden", bg: "site.surface" }), i % 2 ? css({ order: { md: 2 } }) : undefined)}>
                {o.image && <img src={resized(o.image, 1000)} alt="" loading="lazy" className={coverImage} />}
              </div>
              <div>
                <span className={css({ display: "inline-block", px: "3", py: "1", rounded: "full", fontSize: "xs", fontWeight: "700", bg: "color-mix(in srgb, var(--colors-site-primary) 14%, transparent)", color: "site.primary" })}>{o.code ? `Code ${o.code}` : "This week"}</span>
                <h3 className={css(headingStyle, { fontSize: "clamp(1.8rem, 3.2vw, 2.6rem)", mt: "4" })}>{o.title}</h3>
                <p className={css({ color: "site.muted", fontSize: { base: "md", md: "lg" }, mt: "3", maxW: "40ch", lineHeight: "1.6" })}>{o.description}</p>
                <OfferCta className={css({ mt: "5", color: "site.primary" })} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ================================================================== menu */

/** Garden: rounded horizontal cards, a soft photo on the left, two columns. */
export function RowItem({ item, index, onOpen, onAdd }: { item: SahlItem; index: number; onOpen: () => void; onAdd: () => void }) {
  const { store } = useSite();
  return (
    <li data-reveal style={{ transitionDelay: `${(index % 2) * 80}ms` }}>
      <article
        className={css({
          position: "relative",
          display: "flex",
          gap: { base: "4", md: "5" },
          p: { base: "3", md: "3.5" },
          rounded: "calc(var(--radii-site) * 1.1)",
          bg: "site.surface",
          opacity: item.available ? 1 : 0.6,
          boxShadow: "0 0 0 1px var(--colors-site-border)",
          transition: "box-shadow .35s, transform .35s cubic-bezier(.2,.7,.2,1)",
          _hover: { boxShadow: "0 0 0 1px var(--colors-site-border), 0 24px 50px -30px rgba(0,0,0,.35)", transform: { md: "translateY(-3px)" } },
          "& img": { transition: "transform .9s cubic-bezier(.2,.7,.2,1)" },
          "&:hover img": { transform: "scale(1.07)" },
        })}
      >
        <div className={css({ w: { base: "24", md: "36" }, flexShrink: 0, aspectRatio: "1", rounded: "calc(var(--radii-site) * .8)", overflow: "hidden", bg: "color-mix(in srgb, var(--colors-site-primary) 12%, var(--colors-site-surface))" })}>
          {item.img_url ? (
            <img src={resized(item.img_url, 320, 320)} alt="" loading="lazy" className={coverImage} />
          ) : (
            <span className={css(headingStyle, { w: "full", h: "full", display: "grid", placeItems: "center", fontSize: "3xl", color: "site.primary" })}>{item.title.slice(0, 2)}</span>
          )}
        </div>
        <div className={css({ flex: "1", minW: "0", display: "flex", flexDir: "column", gap: "1.5", py: { md: "1" }, pr: { md: "2" } })}>
          <div className={css({ display: "flex", alignItems: "center", gap: "2" })}>
            <FoodTypeMark type={item.food_type} />
            <button
              type="button"
              onClick={onOpen}
              disabled={!item.available}
              className={css(headingStyle, { fontSize: { base: "lg", md: "xl" }, lineHeight: "1.2", textAlign: "left", cursor: "pointer", _after: { content: '""', position: "absolute", inset: "0", zIndex: "0" }, _focusVisible: { outline: "none", _after: { outline: "2px solid", outlineColor: "site.primary", outlineOffset: "2px", rounded: "calc(var(--radii-site) * 1.1)" } }, _disabled: { cursor: "default" } })}
            >
              {item.title}
            </button>
          </div>
          {item.description && <p className={css({ color: "site.muted", fontSize: "sm", lineClamp: "2" })}>{item.description}</p>}
          <div className={css({ alignSelf: "flex-start", maxW: "full" })}>
            <OptionsHint item={item} onOpen={onOpen} tone="chip" />
          </div>
          <div className={css({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "3", mt: "auto", pt: "1" })}>
            <span className={css({ fontWeight: "700", fontSize: { base: "md", md: "lg" }, color: "site.primary" })}>{formatPrice(item.price, store.currency)}</span>
            <OrderControl item={item} look="soft" onAdd={onAdd} onOpen={onOpen} />
          </div>
        </div>
      </article>
    </li>
  );
}
export const rowsLayout = css({ display: "grid", gap: { base: "3", md: "5" }, gridTemplateColumns: { base: "1fr", lg: "repeat(2, 1fr)" } });

/* ================================================================= about */

/** Garden: a large rounded photo with the story on a soft card overlapping it. */
export function OverlapAbout({ section }: { section: SectionOf<"about"> }) {
  const links = useSiteLinks();
  return (
    <section id="about" className={sectionWrap}>
      <div className={cx(sectionInner, css({ position: "relative", display: "grid", gridTemplateColumns: { base: "1fr", lg: "repeat(12, 1fr)" }, alignItems: "center" }))}>
        <div data-reveal className={css({ gridColumn: { lg: "5 / -1" }, gridRow: { lg: "1" }, position: "relative" })}>
          <div className={css({ aspectRatio: { base: "4 / 3", lg: "16 / 11" }, rounded: "calc(var(--radii-site) * 1.6)", overflow: "hidden" })}>
            {section.image && <img src={resized(section.image, 1400)} alt="" loading="lazy" className={coverImage} />}
          </div>
          {section.image2 && (
            <div className={css({ position: "absolute", right: { base: "4", md: "8" }, bottom: { base: "-8", md: "-10" }, w: { base: "28", md: "44" }, aspectRatio: "1", rounded: "full", overflow: "hidden", borderWidth: { base: "5px", md: "8px" }, borderColor: "site.bg", boxShadow: "0 20px 40px -20px rgba(0,0,0,.4)" })}>
              <img src={resized(section.image2, 400, 400)} alt="" loading="lazy" className={coverImage} />
            </div>
          )}
          {section.badge && (
            <span className={css({ position: "absolute", left: { base: "4", md: "6" }, top: { base: "4", md: "6" }, px: "4", py: "2", rounded: "full", bg: "site.surface", fontWeight: "700", fontSize: "sm", boxShadow: "0 10px 24px -14px rgba(0,0,0,.4)" })}>{section.badge}</span>
          )}
        </div>
        <div
          data-reveal
          style={{ transitionDelay: "120ms" }}
          className={css({ gridColumn: { lg: "1 / 7" }, gridRow: { lg: "1" }, position: "relative", zIndex: "1", mt: { base: "-10", lg: "0" }, mx: { base: "3", lg: "0" }, bg: "site.surface", rounded: "calc(var(--radii-site) * 1.2)", p: { base: "7", md: "12" }, boxShadow: "0 40px 80px -40px rgba(0,0,0,.35), 0 0 0 1px var(--colors-site-border)" })}
        >
          {section.eyebrow && <p className={eyebrow}>{section.eyebrow}</p>}
          <h2 className={css(headingStyle, { fontSize: "clamp(2rem, 3.8vw, 3.2rem)", lineHeight: "1.08" })}>{section.heading}</h2>
          <p className={css({ color: "site.muted", fontSize: { base: "md", md: "lg" }, lineHeight: "1.75", whiteSpace: "pre-line", mt: "5" })}>{section.body}</p>
          <div className={css({ display: "flex", alignItems: "center", gap: "5", mt: "7", flexWrap: "wrap" })}>
            <a href={links.menu} className={siteButton({})}>
              See the menu
            </a>
            {section.signature && <span className={css({ fontFamily: "var(--fonts-site-accent, inherit)", fontSize: "2xl", color: "site.primary" })}>{section.signature}</span>}
          </div>
        </div>
      </div>
    </section>
  );
}

/* =============================================================== gallery */

function galleryImages(section: SectionOf<"gallery">) {
  return section.images.filter((i) => i.src);
}

/** Slice: tilted instant-photo cards that straighten on hover. */
export function ScatterGallery({ section }: { section: SectionOf<"gallery"> }) {
  const images = galleryImages(section);
  if (!images.length) return null;
  return (
    <section id="gallery" className={cx(sectionWrap, css({ overflow: "hidden" }))}>
      <div className={sectionInner}>
        <Heading title={section.heading} center />
        <ul className={css({ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: { base: "4", md: "6" } })}>
          {images.map((img, i) => (
            <li key={i} data-reveal style={{ transitionDelay: `${(i % 4) * 70}ms` }} className={css({ w: { base: "calc(50% - 0.5rem)", md: "15rem", lg: "17rem" } })}>
              <figure
                className={css({ bg: "white", color: "#1a1a1a", p: { base: "2", md: "3" }, pb: { base: "3", md: "4" }, rounded: "4px", boxShadow: "0 20px 40px -20px rgba(0,0,0,.45)", transition: "transform .45s cubic-bezier(.2,.9,.2,1.3)", _hover: { transform: "rotate(0deg) scale(1.05)!", zIndex: "1", position: "relative" } })}
                style={{ transform: `rotate(${tilt(i)}deg)` }}
              >
                <div className={css({ aspectRatio: "1", overflow: "hidden" })}>
                  <img src={resized(img.src, 600, 600)} alt={img.alt} loading="lazy" className={coverImage} />
                </div>
                <figcaption className={css({ fontFamily: "var(--fonts-site-accent, inherit)", fontSize: { base: "lg", md: "2xl" }, textAlign: "center", mt: "2", lineHeight: "1.1", truncate: true })}>{img.alt}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Brew: an even grid of squares; the caption slides up on hover. */
export function SquaresGallery({ section }: { section: SectionOf<"gallery"> }) {
  const images = galleryImages(section);
  if (!images.length) return null;
  return (
    <section id="gallery" className={sectionWrap}>
      <div className={css({ maxW: "84rem", mx: "auto" })}>
        <div data-reveal className={css({ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "6", mb: { base: "6", md: "10" }, borderBottomWidth: "1px", borderColor: "site.border", pb: "5" })}>
          <h2 className={css(headingStyle, { fontSize: "clamp(2.1rem, 4.5vw, 3.75rem)" })}>{section.heading}</h2>
          <span className={css({ fontSize: "xs", fontWeight: "700", letterSpacing: "0.14em", textTransform: "uppercase", color: "site.muted", fontVariantNumeric: "tabular-nums" })}>{String(images.length).padStart(2, "0")} frames</span>
        </div>
        <ul className={css({ display: "grid", gridTemplateColumns: { base: "repeat(2, 1fr)", md: "repeat(3, 1fr)", lg: "repeat(4, 1fr)" }, gap: { base: "2", md: "3" } })}>
          {images.map((img, i) => (
            <li key={i} data-reveal style={{ transitionDelay: `${(i % 4) * 70}ms` }} className={css({ position: "relative", aspectRatio: "1", overflow: "hidden", rounded: "min(var(--radii-site), 14px)", "& img": { transition: "transform 1s cubic-bezier(.2,.7,.2,1), filter .6s" }, "&:hover img": { transform: "scale(1.08)", filter: "saturate(1.15)" }, "&:hover figcaption": { transform: "none", opacity: 1 } })}>
              <img src={resized(img.src, 600, 600)} alt={img.alt} loading="lazy" className={coverImage} />
              <figcaption className={css({ position: "absolute", left: "2", right: "2", bottom: "2", px: "3", py: "2", rounded: "full", bg: "rgba(15,12,10,.7)", backdropFilter: "blur(8px)", color: "white", fontSize: "xs", fontWeight: "600", truncate: true, transform: "translateY(120%)", opacity: 0, transition: "all .35s cubic-bezier(.2,.7,.2,1)", "@media (hover: none)": { transform: "none", opacity: 1 } })}>
                {String(i + 1).padStart(2, "0")} · {img.alt}
              </figcaption>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Garden: soft rounded photos in columns of different heights. */
export function MasonryGallery({ section }: { section: SectionOf<"gallery"> }) {
  const images = galleryImages(section);
  if (!images.length) return null;
  const ratios = ["4 / 5", "1", "3 / 4", "4 / 3", "1", "4 / 5", "3 / 4", "1"];
  return (
    <section id="gallery" className={sectionWrap}>
      <div className={sectionInner}>
        <Heading title={section.heading} center />
        <ul className={css({ columnCount: { base: 2, md: 3 }, columnGap: { base: "3", md: "5" } })}>
          {images.map((img, i) => (
            <li key={i} data-reveal style={{ transitionDelay: `${(i % 3) * 80}ms` }} className={css({ breakInside: "avoid", mb: { base: "3", md: "5" }, rounded: "calc(var(--radii-site) * 1.2)", overflow: "hidden", position: "relative", "& img": { transition: "transform 1.1s cubic-bezier(.2,.7,.2,1)" }, "&:hover img": { transform: "scale(1.05)" } })}>
              <img src={resized(img.src, 700)} alt={img.alt} loading="lazy" className={css({ w: "full", display: "block", objectFit: "cover" })} style={{ aspectRatio: ratios[i % ratios.length] }} />
              <span className={css({ position: "absolute", left: "3", bottom: "3", px: "3", py: "1", rounded: "full", bg: "site.surface", color: "site.text", fontSize: "xs", fontWeight: "700", maxW: "calc(100% - 1.5rem)", truncate: true })}>{img.alt}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Pour: two rows of rounded photos gliding in opposite directions. Still for reduced motion. */
export function MarqueeGallery({ section }: { section: SectionOf<"gallery"> }) {
  const images = galleryImages(section);
  if (!images.length) return null;
  const rows = [images, [...images].reverse()];
  return (
    <section id="gallery" className={css({ py: { base: "16", md: "28" }, overflow: "hidden" })}>
      <div className={css({ px: { base: "5", md: "8" } })}>
        <Heading title={section.heading} center className={sectionInner} />
      </div>
      <div className={css({ display: "grid", gap: { base: "3", md: "5" }, transform: "rotate(-2deg)", mx: "-4" })}>
        {rows.map((row, r) => (
          <div key={r} className={css({ display: "flex", w: "max-content", _hover: { "& > ul": { animationPlayState: "paused" } } })}>
            {[0, 1].map((copy) => (
              <ul
                key={copy}
                aria-hidden={copy === 1}
                className={css({ display: "flex", gap: { base: "3", md: "5" }, pr: { base: "3", md: "5" }, animation: "marquee 40s linear infinite", _motionOff: { animation: "none" } })}
                style={{ animationDirection: r ? "reverse" : "normal", animationDuration: `${30 + images.length * 4}s` }}
              >
                {row.map((img, i) => (
                  <li key={i} className={css({ flexShrink: 0, w: { base: "44", md: "72" }, aspectRatio: r ? "4 / 3" : "1", rounded: "calc(var(--radii-site) * 1.2)", overflow: "hidden", boxShadow: "0 16px 40px -24px rgba(0,0,0,.5)" })}>
                    <img src={resized(img.src, 600)} alt={copy ? "" : img.alt} loading="lazy" className={coverImage} />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

/* =============================================================== reviews */

const Stars = ({ className }: { className?: string }) => (
  <span aria-label="5 out of 5 stars" className={cx(css({ letterSpacing: "0.15em", fontSize: "sm" }), className)}>
    ★★★★★
  </span>
);

/** Slice: speech bubbles on the accent colour, tails toward the name. */
export function BubbleReviews({ section, grid = false }: { section: SectionOf<"testimonials">; grid?: boolean }) {
  return (
    <section className={css({ px: { base: "3", md: "5" }, py: "6" })}>
      <div className={css({ maxW: "88rem", mx: "auto", bg: "site.accent", color: "light-dark(var(--colors-site-text), var(--colors-site-bg))", rounded: "calc(var(--radii-site) * 1.5)", px: { base: "5", md: "12" }, py: { base: "14", md: "20" } })}>
        <Heading title={section.heading} center className={css({ maxW: "7xl", mx: "auto" })} />
        <ul className={css({ maxW: "7xl", mx: "auto", display: "grid", gap: { base: "8", md: "6" }, gridTemplateColumns: { base: "1fr", md: "repeat(2, 1fr)", lg: grid ? "repeat(3, 1fr)" : `repeat(${Math.min(3, section.items.length)}, 1fr)` }, alignItems: "start" })}>
          {section.items.map((t, i) => (
            <li key={i} data-reveal style={{ transitionDelay: `${i * 90}ms` }} className={css({ lg: { "&:nth-child(3n+2)": { mt: "10" } } })}>
              <blockquote
                className={css({ position: "relative", bg: "site.surface", color: "site.text", rounded: "calc(var(--radii-site) * 1.1)", p: { base: "6", md: "8" }, fontSize: { base: "md", md: "lg" }, fontWeight: "600", lineHeight: "1.5", boxShadow: "0 20px 40px -24px rgba(0,0,0,.4)", _after: { content: '""', position: "absolute", left: "10", bottom: "-14px", w: "7", h: "7", bg: "site.surface", transform: "rotate(45deg)", rounded: "4px" } })}
              >
                <Stars className={css({ color: "site.primary", display: "block", mb: "3" })} />
                {t.quote}
              </blockquote>
              <p className={css({ display: "flex", alignItems: "center", gap: "3", mt: "6", pl: "6", fontWeight: "800", fontSize: "sm" })}>
                <span className={css({ w: "10", h: "10", rounded: "full", bg: "site.primary", color: "site.onPrimary", display: "grid", placeItems: "center", fontSize: "xs" })}>{initials(t.author)}</span>
                {t.author}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Brew: paper tickets with a dashed tear line, slightly turned. */
export function TicketReviews({ section, grid = false }: { section: SectionOf<"testimonials">; grid?: boolean }) {
  return (
    <section className={cx(sectionWrap, css({ overflow: "hidden" }))}>
      <div className={css({ maxW: "84rem", mx: "auto" })}>
        <div data-reveal className={css({ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "6", mb: { base: "8", md: "12" }, borderBottomWidth: "1px", borderColor: "site.border", pb: "5" })}>
          <h2 className={css(headingStyle, { fontSize: "clamp(2.1rem, 4.5vw, 3.75rem)" })}>{section.heading || "Reviews"}</h2>
          <Stars className={css({ color: "site.primary" })} />
        </div>
        <ul className={css({ display: grid ? "grid" : { base: "flex", lg: "grid" }, gridTemplateColumns: { md: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" }, gap: "6", overflowX: grid ? "visible" : { base: "auto", lg: "visible" }, scrollSnapType: "x mandatory", scrollbarWidth: "none", mx: grid ? "0" : { base: "-5", md: "-8", lg: "0" }, px: grid ? "0" : { base: "5", md: "8", lg: "0" }, py: "3" })}>
          {section.items.map((t, i) => (
            <li key={i} data-reveal className={css({ flex: { base: "0 0 82%", sm: "0 0 55%", lg: "initial" }, scrollSnapAlign: "start" })}>
              <figure className={css({ bg: "site.surface", rounded: "site", boxShadow: "0 0 0 1px var(--colors-site-border), 0 20px 40px -30px rgba(0,0,0,.35)", transition: "transform .4s cubic-bezier(.2,.8,.2,1)", _hover: { transform: "rotate(0deg) translateY(-4px)!" } })} style={{ transform: `rotate(${tilt(i) / 2}deg)` }}>
                <div className={css({ display: "flex", justifyContent: "space-between", px: "6", pt: "5", fontSize: "10px", fontWeight: "700", letterSpacing: "0.16em", textTransform: "uppercase", color: "site.muted", fontFamily: "ui-monospace, monospace" })}>
                  <span>Order #{String(1042 + i * 37)}</span>
                  <span>★ 5.0</span>
                </div>
                <blockquote className={css({ px: "6", pt: "4", pb: "6", fontSize: { base: "md", md: "lg" }, lineHeight: "1.55", fontWeight: "500" })}>“{t.quote}”</blockquote>
                <figcaption className={css({ position: "relative", px: "6", py: "4", borderTopWidth: "2px", borderStyle: "dashed", borderColor: "site.border", fontSize: "sm", fontWeight: "700", display: "flex", justifyContent: "space-between" })}>
                  {t.author}
                  <span aria-hidden className={css({ color: "site.primary" })}>
                    ✓ Verified
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Garden: soft cards with a round initial, the middle one raised. */
export function AvatarReviews({ section, grid = false }: { section: SectionOf<"testimonials">; grid?: boolean }) {
  return (
    <section className={sectionWrap}>
      <div className={sectionInner}>
        <Heading title={section.heading} center />
        <ul className={css({ display: "grid", gap: { base: "4", md: "6" }, gridTemplateColumns: { base: "1fr", md: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" }, alignItems: "start" })}>
          {section.items.map((t, i) => (
            <li
              key={i}
              data-reveal
              style={{ transitionDelay: `${i * 90}ms` }}
              className={cx(
                css({ rounded: "calc(var(--radii-site) * 1.1)", p: { base: "7", md: "9" }, display: "flex", flexDir: "column", gap: "5" }),
                i % 3 === 1 ? css({ bg: "site.primary", color: "site.onPrimary", lg: { mt: grid ? "0" : "-6" } }) : css({ bg: "site.surface", boxShadow: "0 0 0 1px var(--colors-site-border)" }),
              )}
            >
              <div className={css({ display: "flex", alignItems: "center", gap: "4" })}>
                <span className={cx(css(headingStyle, { w: "14", h: "14", rounded: "full", display: "grid", placeItems: "center", fontSize: "lg", flexShrink: 0 }), i % 3 === 1 ? css({ bg: "site.onPrimary", color: "site.primary" }) : css({ bg: "color-mix(in srgb, var(--colors-site-primary) 14%, transparent)", color: "site.primary" }))}>{initials(t.author)}</span>
                <div>
                  <p className={css({ fontWeight: "700" })}>{t.author}</p>
                  <Stars className={css({ fontSize: "xs", opacity: 0.85 })} />
                </div>
              </div>
              <blockquote className={css(headingStyle, { fontWeight: "400", fontSize: { base: "lg", md: "xl" }, lineHeight: "1.45", letterSpacing: "0" })}>{t.quote}</blockquote>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* =================================================================== cta */

/** Brew: half photo, half brand colour, with a big line and a button. */
export function SplitCta({ section }: { section: SectionOf<"cta"> }) {
  const links = useSiteLinks();
  return (
    <section className={css({ px: { base: "3", md: "5" }, py: "6" })}>
      <div data-reveal className={css({ maxW: "88rem", mx: "auto", display: "grid", gridTemplateColumns: { base: "1fr", md: "1fr 1fr" }, rounded: "calc(var(--radii-site) * 1.4)", overflow: "hidden", bg: "site.primary", color: "site.onPrimary" })}>
        <div className={css({ minH: { base: "260px", md: "460px" }, position: "relative" })}>{section.image && <img src={resized(section.image, 1100)} alt="" loading="lazy" className={cx(coverImage, css({ position: "absolute", inset: "0" }))} />}</div>
        <div className={css({ p: { base: "8", md: "14" }, display: "flex", flexDir: "column", justifyContent: "center", alignItems: "flex-start", gap: "5" })}>
          <h2 className={css(headingStyle, { fontSize: "clamp(2.2rem, 4.6vw, 4.2rem)", lineHeight: "0.98", letterSpacing: "-0.04em" })}>{section.heading}</h2>
          {section.text && <p className={css({ fontSize: { base: "md", md: "lg" }, opacity: 0.85, maxW: "42ch" })}>{section.text}</p>}
          {section.ctaLabel && (
            <a href={links.menu} className={css(siteButton.raw({ size: "lg", tone: "inverse" }), { mt: "3" })}>
              {section.ctaLabel} <span aria-hidden>→</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

/** Garden: the booking form on a soft card, a rounded photo beside it. Without booking, a soft call to action. */
export function PanelBooking({ section }: { section: SectionOf<"cta"> }) {
  const { site } = useSite();
  const links = useSiteLinks();
  const contact = sectionFor(site, "contact");
  const reservable = canReserve(site);
  return (
    <section id={reservable ? "book" : undefined} className={sectionWrap}>
      <div className={cx(sectionInner, css({ rounded: "calc(var(--radii-site) * 1.6)", bg: "color-mix(in srgb, var(--colors-site-primary) 12%, var(--colors-site-surface))", p: { base: "3", md: "4" }, display: "grid", gap: { base: "3", md: "4" }, gridTemplateColumns: { base: "1fr", lg: "0.9fr 1.1fr" } }))}>
        <div data-reveal className={css({ position: "relative", rounded: "calc(var(--radii-site) * 1.2)", overflow: "hidden", minH: { base: "240px", lg: "auto" } })}>
          {section.image && <img src={resized(section.image, 1000)} alt="" loading="lazy" className={cx(coverImage, css({ position: "absolute", inset: "0" }))} />}
          {contact && contact.hours.length > 0 && (
            <div className={css({ position: "absolute", left: "4", right: "4", bottom: "4", bg: "site.surface", color: "site.text", rounded: "site", p: "4", display: "grid", gap: "1.5", fontSize: "sm", boxShadow: "0 20px 40px -20px rgba(0,0,0,.45)" })}>
              {contact.hours.slice(0, 3).map((h) => (
                <p key={h.days} className={css({ display: "flex", justifyContent: "space-between", gap: "3" })}>
                  <span className={css({ color: "site.muted" })}>{h.days}</span>
                  <span className={css({ fontWeight: "700" })}>{h.time}</span>
                </p>
              ))}
            </div>
          )}
        </div>
        <div data-reveal style={{ transitionDelay: "100ms" }} className={css({ bg: "site.bg", rounded: "calc(var(--radii-site) * 1.2)", p: { base: "6", md: "10" } })}>
          <p className={eyebrow}>{reservable ? "Reservations" : site.name}</p>
          <h2 className={css(headingStyle, { fontSize: "clamp(2rem, 3.8vw, 3.2rem)" })}>{section.heading}</h2>
          {section.text && <p className={css({ color: "site.muted", mt: "3", mb: "7", lineHeight: "1.65", maxW: "48ch" })}>{section.text}</p>}
          {reservable ? (
            <ReservationForm />
          ) : (
            section.ctaLabel && (
              <a href={links.menu} className={siteButton({ size: "lg" })}>
                {section.ctaLabel}
              </a>
            )
          )}
        </div>
      </div>
    </section>
  );
}

/** Pour: a morphing colour blob with the line, a photo bubble and a button. */
export function BlobCta({ section }: { section: SectionOf<"cta"> }) {
  const links = useSiteLinks();
  return (
    <section className={css({ px: { base: "5", md: "8" }, py: { base: "16", md: "24" }, overflow: "hidden" })}>
      <div className={css({ position: "relative", maxW: "5xl", mx: "auto", display: "grid", placeItems: "center", textAlign: "center", minH: { base: "440px", md: "520px" } })}>
        <div aria-hidden className={css({ position: "absolute", inset: { base: "0 -10%", md: "0" }, bg: "site.primary", animation: "blobMorph 14s ease-in-out infinite", borderRadius: "46% 54% 58% 42% / 44% 46% 54% 56%", _motionOff: { animation: "none" } })} style={{ backgroundImage: "linear-gradient(135deg, var(--colors-site-primary), color-mix(in srgb, var(--colors-site-primary) 50%, var(--colors-site-accent)))" }} />
        {section.image && (
          <div className={css({ position: "absolute", right: { base: "-2", md: "2" }, top: { base: "-6", md: "-4" }, w: { base: "28", md: "44" }, aspectRatio: "1", rounded: "full", overflow: "hidden", borderWidth: "6px", borderColor: "site.bg", boxShadow: "0 20px 40px -16px rgba(0,0,0,.45)", animation: "float 6s ease-in-out infinite", _motionOff: { animation: "none" } })}>
            <img src={resized(section.image, 400, 400)} alt="" loading="lazy" className={coverImage} />
          </div>
        )}
        <div data-reveal className={css({ position: "relative", color: "white", px: "8", maxW: "2xl" })}>
          <h2 className={css(headingStyle, { fontSize: "clamp(2.4rem, 6vw, 4.8rem)", lineHeight: "0.95", fontWeight: "800" })}>{section.heading}</h2>
          {section.text && <p className={css({ fontSize: { base: "md", md: "lg" }, fontWeight: "600", opacity: 0.92, mt: "5" })}>{section.text}</p>}
          {section.ctaLabel && (
            <a href={links.menu} className={css(siteButton.raw({ size: "lg" }), { mt: "8", bg: "white", color: "site.primary", fontWeight: "800" })}>
              {section.ctaLabel}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

/* =============================================================== contact */

/** Slice: a big brand-colour poster with the phone number huge, hours as chips. */
export function PosterContact({ section }: { section: SectionOf<"contact"> }) {
  const { site } = useSite();
  const b = contactBits(site, section);
  return (
    <section id="contact" className={css({ px: { base: "3", md: "5" }, py: "6" })}>
      <div className={css({ maxW: "88rem", mx: "auto", rounded: "calc(var(--radii-site) * 1.5)", bg: "site.primary", color: "site.onPrimary", overflow: "hidden", display: "grid", gridTemplateColumns: { base: "1fr", lg: b.showMap ? "1.15fr 1fr" : "1fr" } })}>
        <div data-reveal className={css({ p: { base: "8", md: "14" } })}>
          {section.heading && <h2 className={css(headingStyle, { fontSize: "clamp(2.4rem, 5.5vw, 4.6rem)", lineHeight: "0.95" })}>{section.heading}</h2>}
          {section.phone && (
            <a href={b.tel} className={css(headingStyle, { display: "block", fontSize: "clamp(1.8rem, 4.2vw, 3.4rem)", mt: "6", _hover: { opacity: 0.85 } })}>
              {section.phone}
            </a>
          )}
          <p className={css({ fontSize: { base: "md", md: "lg" }, fontWeight: "600", mt: "4", whiteSpace: "pre-line", opacity: 0.9 })}>{section.address}</p>
          <div className={css({ display: "flex", flexWrap: "wrap", gap: "2", mt: "8" })}>
            {section.hours.map((h, i) => (
              <span key={i} className={css({ px: "4", py: "2", rounded: "full", bg: "rgba(255,255,255,.16)", fontSize: "sm", fontWeight: "700" })}>
                {h.days} · {h.time}
              </span>
            ))}
          </div>
          <div className={css({ display: "flex", flexWrap: "wrap", gap: "3", mt: "8" })}>
            {section.address && (
              <a href={b.directions} target="_blank" rel="noreferrer" className={siteButton({ tone: "inverse" })}>
                Directions
              </a>
            )}
            {b.wa && (
              <a href={`https://wa.me/${b.wa}`} target="_blank" rel="noreferrer" className={css(siteButton.raw({}), { boxShadow: "inset 0 0 0 1.5px currentColor", bg: "transparent", color: "inherit" })}>
                WhatsApp
              </a>
            )}
            {section.email && (
              <a href={`mailto:${section.email}`} className={css(siteButton.raw({}), { boxShadow: "inset 0 0 0 1.5px currentColor", bg: "transparent", color: "inherit" })}>
                Email
              </a>
            )}
          </div>
          <SocialLinks social={site.social} className={css({ mt: "6" })} />
        </div>
        {b.showMap && (
          <div className={css({ p: { base: "3", lg: "4" }, pt: { base: "0", lg: "4" } })}>
            <Map src={b.embed} title={`Map to ${site.name}`} className={css({ h: { base: "260px", lg: "full" }, minH: { lg: "420px" }, rounded: "calc(var(--radii-site) * 1.1)" })} />
          </div>
        )}
      </div>
    </section>
  );
}

/** Brew: a receipt with dashed rules: address, hours and phone as lines, the map beside it. */
export function TicketContact({ section }: { section: SectionOf<"contact"> }) {
  const { site } = useSite();
  const b = contactBits(site, section);
  const row = css({ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "4", py: "3", borderBottomWidth: "1px", borderStyle: "dashed", borderColor: "site.border", fontSize: "sm" });
  const key = css({ fontFamily: "ui-monospace, monospace", fontSize: "xs", letterSpacing: "0.1em", textTransform: "uppercase", color: "site.muted", flexShrink: 0 });
  return (
    <section id="contact" className={sectionWrap}>
      <div className={css({ maxW: "84rem", mx: "auto", display: "grid", gap: { base: "6", lg: "10" }, gridTemplateColumns: { base: "1fr", lg: b.showMap ? "0.9fr 1.1fr" : "1fr" }, alignItems: "stretch" })}>
        <div data-reveal className={css({ bg: "site.surface", rounded: "site", p: { base: "6", md: "10" }, boxShadow: "0 0 0 1px var(--colors-site-border)", maxW: b.showMap ? "none" : "xl" })}>
          <p className={key}>{site.name}</p>
          {section.heading && <h2 className={css(headingStyle, { fontSize: "clamp(2.2rem, 4.6vw, 3.8rem)", mt: "2", mb: "6", letterSpacing: "-0.04em" })}>{section.heading}</h2>}
          <div className={row}>
            <span className={key}>Address</span>
            <span className={css({ textAlign: "right", whiteSpace: "pre-line", fontWeight: "600" })}>{section.address}</span>
          </div>
          {section.hours.map((h, i) => (
            <div key={i} className={row}>
              <span className={key}>{h.days}</span>
              <span className={css({ fontWeight: "600", fontVariantNumeric: "tabular-nums" })}>{h.time}</span>
            </div>
          ))}
          {section.phone && (
            <div className={row}>
              <span className={key}>Phone</span>
              <a href={b.tel} className={css({ fontWeight: "600", _hover: { color: "site.primary" } })}>
                {section.phone}
              </a>
            </div>
          )}
          {section.email && (
            <div className={row}>
              <span className={key}>Email</span>
              <a href={`mailto:${section.email}`} className={css({ fontWeight: "600" })}>
                {section.email}
              </a>
            </div>
          )}
          <div className={css({ display: "flex", flexWrap: "wrap", gap: "2", mt: "6" })}>
            {section.address && (
              <a href={b.directions} target="_blank" rel="noreferrer" className={siteButton({ size: "sm" })}>
                Get directions
              </a>
            )}
            {b.wa && (
              <a href={`https://wa.me/${b.wa}`} target="_blank" rel="noreferrer" className={siteButton({ size: "sm", tone: "outline" })}>
                WhatsApp
              </a>
            )}
          </div>
          <SocialLinks social={site.social} className={css({ mt: "5" })} />
        </div>
        {b.showMap && (
          <div data-reveal className={css({ rounded: "site", overflow: "hidden", boxShadow: "0 0 0 1px var(--colors-site-border)", minH: "320px" })}>
            <Map src={b.embed} title={`Map to ${site.name}`} className={css({ h: "full", minH: "320px" })} />
          </div>
        )}
      </div>
    </section>
  );
}

/** Garden: a wide rounded map with the details on a soft card floating over it. */
export function MapCardContact({ section }: { section: SectionOf<"contact"> }) {
  const { site } = useSite();
  const b = contactBits(site, section);
  const card: ReactNode = (
    <div data-reveal className={cx(panelCard, css({ rounded: "calc(var(--radii-site) * 1.1)!", boxShadow: "0 30px 70px -30px rgba(0,0,0,.4), 0 0 0 1px var(--colors-site-border)!", w: { base: "full", lg: "26rem" } }))}>
      {section.heading && <h2 className={css(headingStyle, { fontSize: "clamp(2rem, 3.6vw, 2.8rem)" })}>{section.heading}</h2>}
      <p className={css({ mt: "3", whiteSpace: "pre-line", color: "site.muted" })}>{section.address}</p>
      <div className={css({ display: "grid", gap: "2", mt: "5" })}>
        {section.hours.map((h, i) => (
          <p key={i} className={css({ display: "flex", justifyContent: "space-between", gap: "3", px: "4", py: "2.5", rounded: "full", bg: "color-mix(in srgb, var(--colors-site-primary) 10%, transparent)", fontSize: "sm" })}>
            <span>{h.days}</span>
            <span className={css({ fontWeight: "700" })}>{h.time}</span>
          </p>
        ))}
      </div>
      <div className={css({ display: "flex", flexWrap: "wrap", gap: "2", mt: "6" })}>
        {section.phone && (
          <a href={b.tel} className={siteButton({ size: "sm" })}>
            {section.phone}
          </a>
        )}
        {b.wa && (
          <a href={`https://wa.me/${b.wa}`} target="_blank" rel="noreferrer" className={siteButton({ size: "sm", tone: "outline" })}>
            WhatsApp
          </a>
        )}
        {section.email && (
          <a href={`mailto:${section.email}`} className={siteButton({ size: "sm", tone: "outline" })}>
            Email
          </a>
        )}
        {section.address && (
          <a href={b.directions} target="_blank" rel="noreferrer" className={siteButton({ size: "sm", tone: "outline" })}>
            Directions
          </a>
        )}
      </div>
      <SocialLinks social={site.social} className={css({ mt: "5" })} />
    </div>
  );
  if (!b.showMap) {
    return (
      <section id="contact" className={sectionWrap}>
        <div className={css({ maxW: "xl", mx: "auto" })}>{card}</div>
      </section>
    );
  }
  return (
    <section id="contact" className={sectionWrap}>
      <div className={cx(sectionInner, css({ position: "relative" }))}>
        <div className={css({ rounded: "calc(var(--radii-site) * 1.6)", overflow: "hidden", h: { base: "280px", lg: "560px" }, boxShadow: "0 0 0 1px var(--colors-site-border)" })}>
          <Map src={b.embed} title={`Map to ${site.name}`} className={css({ h: "full" })} />
        </div>
        <div className={css({ position: { base: "relative", lg: "absolute" }, top: { lg: "50%" }, left: { lg: "10" }, transform: { lg: "translateY(-50%)" }, mt: { base: "-12", lg: "0" }, px: { base: "3", lg: "0" } })}>{card}</div>
      </div>
    </section>
  );
}

/** Pour: details on colourful rounded cards, tilted a little, and a rounded map. */
export function ChipsContact({ section }: { section: SectionOf<"contact"> }) {
  const { site } = useSite();
  const b = contactBits(site, section);
  const cardBase = css({ rounded: "calc(var(--radii-site) * 1.1)", p: { base: "6", md: "8" }, display: "flex", flexDir: "column", gap: "2", transition: "transform .4s cubic-bezier(.2,.9,.2,1.3)", _hover: { transform: "rotate(0deg) scale(1.03)!" } });
  const label = css({ fontSize: "xs", fontWeight: "800", letterSpacing: "0.12em", textTransform: "uppercase", opacity: 0.75 });
  return (
    <section id="contact" className={sectionWrap}>
      <div className={sectionInner}>
        <Heading title={section.heading} center />
        <div className={css({ display: "grid", gap: { base: "4", md: "6" }, gridTemplateColumns: { base: "1fr", md: "repeat(3, 1fr)" }, mb: { base: "6", md: "10" } })}>
          <div data-reveal className={cx(cardBase, css({ bg: "site.primary", color: "site.onPrimary" }))} style={{ transform: "rotate(-1.5deg)" }}>
            <span className={label}>Find us</span>
            <p className={css(headingStyle, { fontSize: { base: "xl", md: "2xl" }, whiteSpace: "pre-line" })}>{section.address}</p>
            {section.address && (
              <a href={b.directions} target="_blank" rel="noreferrer" className={css({ mt: "auto", pt: "3", fontWeight: "800", fontSize: "sm" })}>
                Directions →
              </a>
            )}
          </div>
          <div data-reveal style={{ transitionDelay: "80ms", transform: "rotate(1deg)" }} className={cx(cardBase, css({ bg: "site.accent", color: "light-dark(var(--colors-site-text), var(--colors-site-bg))" }))}>
            <span className={label}>Open</span>
            {section.hours.map((h, i) => (
              <p key={i} className={css({ display: "flex", justifyContent: "space-between", gap: "3", fontWeight: "700" })}>
                <span className={css({ opacity: 0.8 })}>{h.days}</span>
                <span>{h.time}</span>
              </p>
            ))}
          </div>
          <div data-reveal style={{ transitionDelay: "160ms", transform: "rotate(-1deg)" }} className={cx(cardBase, css({ bg: "site.surface", boxShadow: "inset 0 0 0 2px var(--colors-site-border)" }))}>
            <span className={label}>Say hi</span>
            {section.phone && (
              <a href={b.tel} className={css(headingStyle, { fontSize: { base: "xl", md: "2xl" }, _hover: { color: "site.primary" } })}>
                {section.phone}
              </a>
            )}
            <div className={css({ display: "flex", flexWrap: "wrap", gap: "2", mt: "1" })}>
              {b.wa && (
                <a href={`https://wa.me/${b.wa}`} target="_blank" rel="noreferrer" className={siteButton({ size: "sm" })}>
                  WhatsApp
                </a>
              )}
              {section.email && (
                <a href={`mailto:${section.email}`} className={siteButton({ size: "sm", tone: "outline" })}>
                  Email
                </a>
              )}
            </div>
            <SocialLinks social={site.social} className={css({ mt: "auto", pt: "3" })} />
          </div>
        </div>
        {b.showMap && (
          <div data-reveal className={css({ rounded: "calc(var(--radii-site) * 1.4)", overflow: "hidden", p: "2", bg: "site.surface", boxShadow: "inset 0 0 0 2px var(--colors-site-border)" })}>
            <Map src={b.embed} title={`Map to ${site.name}`} className={css({ h: { base: "260px", md: "360px" }, rounded: "calc(var(--radii-site) * 1.1)" })} />
          </div>
        )}
      </div>
    </section>
  );
}

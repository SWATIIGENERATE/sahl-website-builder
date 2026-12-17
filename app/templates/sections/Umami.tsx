import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { css, cx } from "styled-system/css";
import { FoodTypeMark } from "~/components/FoodTypeMark";
import { CartButton } from "~/features/cart/CartDrawer";
import { formatPrice } from "~/lib/sahl/pricing";
import type { SahlCategory, SahlItem } from "~/lib/sahl/types";
import { resized } from "~/lib/site/images";
import { isPageOn, orderingOn, sectionFor } from "~/lib/site/pages";
import type { SectionOf } from "~/lib/site/schema";
import { BrandMark } from "../Brand";
import { useNavigation, useOrdering, useSite, useSiteLinks, type NavItem } from "../context";
import { CloseIcon, PhoneIcon, SearchIcon } from "../icons";
import { ReservationForm } from "../Reservation";
import { SchemeToggle } from "../SchemeToggle";
import { SocialLinks } from "../Social";
import { coverImage, headingStyle } from "../ui";
import {
  bestDishes,
  categoryPhoto,
  DishControl,
  mapLinks,
  optionsLine,
  pad2,
  telHref,
  useCategoryInView,
  useDishActions,
  useSearchedMenu,
  useTodaysHours,
  waHref,
  type DishControlLook,
} from "./menuKit";

/**
 * Umami: for sushi bars, ramen and noodle houses, dim sum and pan-Asian
 * kitchens (`layout.nav` "noren" and the `ink` section layouts). Ink and
 * washi-paper colours with one vermilion accent, a calm Mincho serif, the
 * links hanging like a noren curtain over the door, a brush ring drawn
 * round the bowl, a square red seal with the restaurant's initial, dishes
 * set out in a lacquered bento box, offers on tall paper slips and the
 * story on a hanging scroll. Motion is slow and quiet: the ring draws
 * itself, steam rises, the curtain sways when you point at it.
 */

const wrap = css({ px: { base: "5", md: "8" }, py: { base: "16", md: "28" } });
const inner = css({ maxW: "76rem", mx: "auto" });
const label = css({ fontSize: "11px", fontWeight: "500", letterSpacing: "0.32em", textTransform: "uppercase", color: "site.primary" });
const ink = "color-mix(in srgb, var(--colors-site-text) 92%, var(--colors-site-primary))";
/** Square-cornered buttons, like a wooden sign. */
const btn = css({ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "2.5", h: "12", px: "7", fontSize: "sm", fontWeight: "500", letterSpacing: "0.12em", textTransform: "uppercase", cursor: "pointer", whiteSpace: "nowrap", transition: "background .25s, color .25s, box-shadow .25s", _focusVisible: { outline: "2px solid", outlineColor: "site.primary", outlineOffset: "3px" } });
const btnRed = cx(btn, css({ bg: "site.primary", color: "site.onPrimary", _hover: { bg: "site.text", color: "site.bg" } }));
const btnLine = cx(btn, css({ boxShadow: "inset 0 0 0 1px currentColor", _hover: { bg: "site.text", color: "site.bg", boxShadow: "none" } }));

/** The square red seal (hanko) with one character, slightly rough at the edges. */
export function Seal({ text, size = 56, className, style }: { text: string; size?: number; className?: string; style?: CSSProperties }) {
  return (
    <span aria-hidden className={cx(css({ display: "grid", placeItems: "center", bg: "site.primary", color: "site.onPrimary", fontFamily: "siteHeading", fontWeight: "700", lineHeight: "1", rounded: "3px", boxShadow: "inset 0 0 0 3px color-mix(in srgb, var(--colors-site-on-primary) 85%, transparent), inset 0 0 0 5px var(--colors-site-primary)", rotate: "-4deg", flexShrink: 0 }), className)} style={{ width: size, height: size, fontSize: size * 0.5, ...style }}>
      {text}
    </span>
  );
}

/** A brush stroke under a heading. */
function Stroke({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 220 14" preserveAspectRatio="none" className={cx(css({ display: "block", w: "5.5rem", h: "3", color: "site.primary" }), className)}>
      <path d="M2 9C40 3 90 4 140 6s60 2 78-1c-30 6-90 8-140 6S20 12 2 9Z" fill="currentColor" />
    </svg>
  );
}

function Title({ kicker, heading, center, light }: { kicker?: string; heading: string; center?: boolean; light?: boolean }) {
  if (!heading && !kicker) return null;
  return (
    <div data-reveal className={cx(css({ mb: { base: "10", md: "14" }, display: "flex", flexDir: "column", gap: "3" }), center ? css({ alignItems: "center", textAlign: "center" }) : undefined)}>
      {kicker && <p className={label}>{kicker}</p>}
      {heading && <h2 className={css(headingStyle, { fontSize: "clamp(2rem, 4.2vw, 3.4rem)", color: light ? "inherit" : "site.text" })}>{heading}</h2>}
      <Stroke />
    </div>
  );
}

/* ================================================================== header */

/** A dark bar with the links hanging below it as noren panels; on phones a full-screen ink sheet. */
export function NorenHeader() {
  const { site } = useSite();
  const links = useSiteLinks();
  const { items, reserve } = useNavigation();
  const [sheet, setSheet] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet]);

  return (
    <header data-scrolled={scrolled} className={css({ position: "sticky", top: "0", zIndex: "30", color: "site.bg" })}>
      <div className={css({ position: "relative", h: "4.5rem", px: { base: "4", md: "8" }, transition: "box-shadow .3s", _scrolled: { boxShadow: "0 10px 30px -20px rgb(0 0 0 / .6)" } })} style={{ background: ink }}>
        <div className={cx(inner, css({ h: "full", display: "flex", alignItems: "center", gap: "5" }))}>
          <a href={links.home} className={css({ display: "flex", alignItems: "center", gap: "3", minW: "0", flexShrink: 0 })}>
            <BrandMark
              where="header"
              logoClass={css({ h: "10", maxW: "36" })}
              name={
                <span className={css({ display: "inline-flex", alignItems: "center", gap: "3", minW: "0" })}>
                  <Seal text={site.name.trim().charAt(0)} size={30} />
                  <span className={css(headingStyle, { fontSize: { base: "lg", md: "xl" }, letterSpacing: "0.08em", truncate: true, maxW: { base: "40vw", md: "none" } })}>{site.name}</span>
                </span>
              }
            />
          </a>
          {/* Noren: each link is a panel of cloth hanging from the top edge, with a slit between panels */}
          <nav aria-label="Main" className={css({ hideBelow: "lg", alignSelf: "stretch", display: "flex", mx: "auto" })}>
            {items.map((l, i) => (
              <a
                key={l.id}
                href={l.href}
                aria-current={l.current ? "page" : undefined}
                className={css({
                  position: "relative",
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "center",
                  minW: "6.5rem",
                  px: "4",
                  pb: "3.5",
                  mx: "1px",
                  h: "calc(100% + 14px)",
                  bg: "color-mix(in srgb, var(--colors-site-bg) 9%, transparent)",
                  color: "site.bg",
                  fontSize: "13px",
                  letterSpacing: "0.16em",
                  transformOrigin: "top center",
                  transition: "background .3s, height .35s cubic-bezier(.2,.7,.2,1)",
                  clipPath: "polygon(0 0, 100% 0, 100% 100%, 54% 100%, 50% 88%, 46% 100%, 0 100%)",
                  _hover: { bg: "site.primary", h: "calc(100% + 22px)" },
                  _motionRich: { _hover: { animation: "inkSway 1.6s ease-in-out" } },
                  "&[aria-current=page]": { bg: "site.primary" },
                  "[data-scrolled=true] &": { h: "100%", pb: "3", clipPath: "none", _hover: { h: "100%" } },
                })}
              >
                <span aria-hidden className={css({ position: "absolute", top: "2.5", left: "50%", translate: "-50% 0", fontSize: "9px", opacity: 0.6, fontFamily: "siteHeading" })}>
                  {pad2(i + 1)}
                </span>
                {l.label}
              </a>
            ))}
          </nav>
          <div className={css({ display: "flex", alignItems: "center", gap: "2", ml: { base: "auto", lg: "0" } })}>
            {reserve && (
              <a href={reserve.href} className={cx(btn, css({ hideBelow: "md", h: "10", px: "4", fontSize: "xs", boxShadow: "inset 0 0 0 1px currentColor", _hover: { bg: "site.primary", boxShadow: "none" } }))}>
                {reserve.label}
              </a>
            )}
            <SchemeToggle className={css({ hideBelow: "sm", boxShadow: "inset 0 0 0 1px color-mix(in srgb, currentColor 40%, transparent)!" })} />
            <CartButton />
            <button type="button" onClick={() => setSheet(true)} aria-label="Open navigation" aria-expanded={sheet} className={css({ hideFrom: "lg", display: "grid", placeItems: "center", w: "10", h: "10", cursor: "pointer", boxShadow: "inset 0 0 0 1px color-mix(in srgb, currentColor 40%, transparent)" })}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <path d="M7 3v18M12 3v18M17 3v18" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      {sheet && <NorenSheet items={items} reserve={reserve} onClose={() => setSheet(false)} />}
    </header>
  );
}

function NorenSheet({ items, reserve, onClose }: { items: NavItem[]; reserve: NavItem | null; onClose: () => void }) {
  const { site, portalRef } = useSite();
  const links = useSiteLinks();
  const contact = sectionFor(site, "contact");
  if (!portalRef?.current) return null;
  const all: NavItem[] = [{ id: "home", label: "Home", href: links.home, current: false }, ...items];
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Navigation" className={css({ position: "fixed", inset: "0", zIndex: "45", color: "site.bg", display: "flex", flexDir: "column", overflowY: "auto", animation: "fadeIn .3s ease", _motionOff: { animation: "none" } })} style={{ background: ink }}>
      <div className={css({ display: "flex", alignItems: "center", justifyContent: "space-between", px: "5", h: "4.5rem", flexShrink: 0 })}>
        <Seal text={site.name.trim().charAt(0)} size={32} />
        <div className={css({ display: "flex", gap: "2" })}>
          <SchemeToggle />
          <button type="button" autoFocus onClick={onClose} aria-label="Close navigation" className={css({ display: "grid", placeItems: "center", w: "10", h: "10", cursor: "pointer", boxShadow: "inset 0 0 0 1px currentColor" })}>
            <CloseIcon size={18} />
          </button>
        </div>
      </div>
      <nav aria-label="Main" className={css({ flex: "1", px: "6", py: "6", display: "grid", alignContent: "center", gap: "1" })}>
        {all.map((l, i) => (
          <a key={l.id} href={l.href} onClick={onClose} aria-current={l.current ? "page" : undefined} className={css({ display: "flex", alignItems: "baseline", gap: "4", py: "3", borderBottomWidth: "1px", borderColor: "color-mix(in srgb, currentColor 14%, transparent)", animation: "popIn .5s cubic-bezier(.2,.7,.2,1) both", _motionOff: { animation: "none" }, "&[aria-current=page]": { color: "site.primary" } })} style={{ animationDelay: `${60 + i * 50}ms` }}>
            <span className={css({ fontFamily: "siteHeading", fontSize: "sm", color: "site.primary", w: "7" })}>{pad2(i + 1)}</span>
            <span className={css(headingStyle, { fontSize: "clamp(1.8rem, 8vw, 2.6rem)" })}>{l.label}</span>
          </a>
        ))}
        {reserve && (
          <a href={reserve.href} onClick={onClose} className={cx(btnRed, css({ mt: "8" }))}>
            {reserve.label}
          </a>
        )}
      </nav>
      {contact?.phone && (
        <a href={telHref(contact.phone)} className={cx(label, css({ display: "flex", alignItems: "center", justifyContent: "center", gap: "2", py: "6", color: "inherit", opacity: 0.7 }))}>
          <PhoneIcon size={13} /> {contact.phone}
        </a>
      )}
    </div>,
    portalRef.current,
  );
}

/* ================================================================== footer */

export function NorenFooter() {
  const { site } = useSite();
  const links = useSiteLinks();
  const { items, reserve } = useNavigation();
  const contact = sectionFor(site, "contact");
  const ordering = orderingOn(site);
  const col = css({ display: "flex", flexDir: "column", gap: "2.5", fontSize: "sm", lineHeight: "1.7" });
  const head = cx(label, css({ mb: "2" }));
  return (
    <footer className={css({ color: "site.bg", px: { base: "5", md: "8" }, pt: { base: "16", md: "20" }, pb: { base: "28", md: "10" }, position: "relative", overflow: "hidden" })} style={{ background: ink }}>
      <div className={cx(inner, css({ position: "relative" }))}>
        <div className={css({ display: "flex", flexDir: { base: "column", md: "row" }, gap: "6", alignItems: { md: "center" }, justifyContent: "space-between", pb: "10", borderBottomWidth: "1px", borderColor: "color-mix(in srgb, currentColor 16%, transparent)" })}>
          <a href={links.home} className={css({ display: "flex", alignItems: "center", gap: "4" })}>
            <Seal text={site.name.trim().charAt(0)} size={52} />
            <BrandMark where="footer" logoClass={css({ h: "14", maxW: "48" })} name={<span className={css(headingStyle, { fontSize: "clamp(2rem, 4vw, 3rem)", letterSpacing: "0.06em" })}>{site.name}</span>} />
          </a>
          <div className={css({ display: "flex", flexWrap: "wrap", gap: "3" })}>
            {ordering && (
              <a href={links.menu} className={btnRed}>
                Order online
              </a>
            )}
            {reserve && (
              <a href={reserve.href} className={btnLine}>
                {reserve.label}
              </a>
            )}
          </div>
        </div>
        <div className={css({ display: "grid", gap: "10", gridTemplateColumns: { base: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" }, py: "10" })}>
          <div className={col}>
            <p className={head}>Visit</p>
            {contact?.address && <p className={css({ whiteSpace: "pre-line" })}>{contact.address}</p>}
            {contact?.phone && <a href={telHref(contact.phone)} className={css({ _hover: { color: "site.primary" } })}>{contact.phone}</a>}
            {contact?.email && <a href={`mailto:${contact.email}`} className={css({ opacity: 0.8, _hover: { color: "site.primary" } })}>{contact.email}</a>}
          </div>
          <div className={col}>
            <p className={head}>Hours</p>
            {contact?.hours.map((h, i) => (
              <p key={i}>
                <span className={css({ opacity: 0.7 })}>{h.days}</span>
                <br />
                {h.time}
              </p>
            ))}
          </div>
          <div className={col}>
            <p className={head}>Explore</p>
            {items.map((l, i) => (
              <a key={l.id} href={l.href} className={css({ display: "flex", gap: "3", _hover: { color: "site.primary" } })}>
                <span className={css({ fontFamily: "siteHeading", opacity: 0.5, fontSize: "xs", pt: "1" })}>{pad2(i + 1)}</span>
                {l.label}
              </a>
            ))}
          </div>
          <div className={col}>
            <p className={head}>Follow</p>
            {site.footer.note && <p className={css({ opacity: 0.8 })}>{site.footer.note}</p>}
            <SocialLinks social={site.social} />
          </div>
        </div>
        <div className={css({ pt: "6", borderTopWidth: "1px", borderColor: "color-mix(in srgb, currentColor 16%, transparent)", display: "flex", flexDir: { base: "column", md: "row" }, justifyContent: "space-between", gap: "3", fontSize: "xs", opacity: 0.7 })}>
          <span>
            © {new Date().getFullYear()} {site.name}
            {site.footer.legal ? ` · ${site.footer.legal}` : ""}
          </span>
          <span className={css({ letterSpacing: "0.2em", textTransform: "uppercase" })}>Ordering by Sahl</span>
        </div>
      </div>
    </footer>
  );
}

/* ==================================================================== hero */

/** Heading on paper, a vertical line of text, the photo in a circle with a brush ring drawn round it, a red seal and rising steam. */
export function InkHero({ section }: { section: SectionOf<"hero"> }) {
  const { site } = useSite();
  const links = useSiteLinks();
  const ordering = useOrdering();
  const contact = sectionFor(site, "contact");
  const today = useTodaysHours(contact);
  const reserveOn = isPageOn(site, "reserve");
  const hasAbout = site.sections.some((s) => s.type === "about" && s.visible);
  return (
    <section id={section.id} className={css({ position: "relative", overflow: "hidden", px: { base: "5", md: "8" }, pt: { base: "10", md: "16" }, pb: { base: "16", md: "24" } })}>
      {/* Faint paper fibres */}
      <div aria-hidden className={css({ position: "absolute", inset: "0", opacity: 0.5, pointerEvents: "none", backgroundImage: "repeating-linear-gradient(115deg, transparent 0 22px, color-mix(in srgb, var(--colors-site-text) 3%, transparent) 22px 23px), repeating-linear-gradient(25deg, transparent 0 37px, color-mix(in srgb, var(--colors-site-text) 2.5%, transparent) 37px 38px)" })} />
      <div className={cx(inner, css({ position: "relative", display: "grid", gap: { base: "12", lg: "8" }, gridTemplateColumns: { base: "1fr", lg: "auto 1.05fr 1fr" }, alignItems: "center" }))}>
        {section.eyebrow && (
          <p data-reveal className={cx(label, css({ hideBelow: "lg", writingMode: "vertical-rl", alignSelf: "stretch", display: "flex", alignItems: "center", gap: "4", fontSize: "12px", color: "site.muted", _after: { content: '""', flex: "1", w: "1px", bg: "site.border" } }))}>
            {section.eyebrow}
          </p>
        )}
        <div>
          {section.eyebrow && <p className={cx(label, css({ hideFrom: "lg", mb: "4" }))}>{section.eyebrow}</p>}
          <h1 data-reveal className={css(headingStyle, { fontSize: "clamp(2.7rem, 6vw, 5.2rem)", lineHeight: "1.08", color: "site.text" })}>
            {section.heading}
          </h1>
          <Stroke className={css({ mt: "6", w: "8rem!" })} />
          {section.subheading && (
            <p data-reveal className={css({ mt: "6", color: "site.muted", fontSize: { base: "md", md: "lg" }, lineHeight: "1.8", maxW: "44ch" })}>
              {section.subheading}
            </p>
          )}
          <div data-reveal className={css({ display: "flex", flexWrap: "wrap", gap: "3", mt: "9" })}>
            <a href={links.menu} className={btnRed}>
              {ordering ? section.ctaLabel || "Order now" : "See the menu"}
            </a>
            {reserveOn ? (
              <a href={links.page("reserve")} className={cx(btnLine, css({ color: "site.text" }))}>
                Book a table
              </a>
            ) : (
              section.secondaryCtaLabel && (
                <a href={hasAbout ? links.page("about") : links.menu} className={cx(btnLine, css({ color: "site.text" }))}>
                  {section.secondaryCtaLabel}
                </a>
              )
            )}
          </div>
          {(today || contact?.address) && (
            <dl data-reveal className={css({ mt: "10", display: "flex", flexWrap: "wrap", gap: "8", fontSize: "sm" })}>
              {today && (
                <div>
                  <dt className={label}>Today</dt>
                  <dd className={css({ mt: "1", color: "site.text" })}>{today}</dd>
                </div>
              )}
              {contact?.address && (
                <div>
                  <dt className={label}>Find us</dt>
                  <dd className={css({ mt: "1", color: "site.text" })}>{contact.address.split("\n")[0]}</dd>
                </div>
              )}
            </dl>
          )}
        </div>
        <div data-reveal className={css({ position: "relative", w: "full", maxW: { base: "24rem", md: "30rem" }, mx: "auto", aspectRatio: "1" })}>
          {/* Steam */}
          <svg aria-hidden viewBox="0 0 120 80" className={css({ position: "absolute", left: "30%", top: "-14%", w: "40%", color: "site.muted", opacity: 0.5, display: "none", _motionRich: { display: "block" } })}>
            {[20, 55, 90].map((x, i) => (
              <path key={x} d={`M${x} 78c-10-14 10-22 0-36s10-22 0-38`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className={css({ animation: "inkSteam 4.5s ease-in-out infinite" })} style={{ animationDelay: `${i * 1.2}s` }} />
            ))}
          </svg>
          {section.image && (
            <div className={css({ position: "absolute", inset: "9%", rounded: "full", overflow: "hidden", boxShadow: "0 40px 60px -30px rgb(0 0 0 / .55)" })}>
              <img src={resized(section.image, 900, 900)} alt="" className={coverImage} />
            </div>
          )}
          {/* The brush ring (enso) */}
          <svg aria-hidden viewBox="0 0 200 200" className={css({ position: "absolute", inset: "0", w: "full", h: "full", color: "site.text", rotate: "-70deg" })}>
            <circle cx="100" cy="100" r="94" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeDasharray="540 600" pathLength="600" className={css({ _motionRich: { strokeDashoffset: "600", animation: "draw 2.2s .3s cubic-bezier(.6,.1,.2,1) forwards" } })} />
            <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="420 600" pathLength="600" opacity=".5" className={css({ _motionRich: { strokeDashoffset: "600", animation: "draw 2.4s .5s cubic-bezier(.6,.1,.2,1) forwards" } })} />
          </svg>
          <Seal text={site.name.trim().charAt(0)} size={64} className={css({ position: "absolute", right: "4%", bottom: "8%" })} />
          {section.badgeText && (
            <p className={cx(label, css({ position: "absolute", left: { base: "-1", md: "-6" }, top: "12%", writingMode: "vertical-rl", bg: "site.bg", color: "site.text", py: "4", px: "2", boxShadow: "0 0 0 1px var(--colors-site-border)" }))}>{section.badgeText}</p>
          )}
        </div>
      </div>
    </section>
  );
}

/* ==================================================================== menu */

const inkControl: DishControlLook = {
  add: css({ display: "inline-flex", alignItems: "center", gap: "1.5", h: "9", px: "3.5", fontSize: "11px", fontWeight: "500", letterSpacing: "0.16em", textTransform: "uppercase", cursor: "pointer", flexShrink: 0, bg: "site.text", color: "site.bg", transition: "background .2s", _hover: { bg: "site.primary", color: "site.onPrimary" } }),
  stepper: css({ display: "inline-flex", alignItems: "center", h: "9", flexShrink: 0, boxShadow: "inset 0 0 0 1px var(--colors-site-text)", bg: "site.bg", color: "site.text" }),
  btn: css({ display: "grid", placeItems: "center", w: "9", h: "9", cursor: "pointer", _hover: { bg: "site.primary", color: "site.onPrimary" } }),
  count: css({ minW: "6", textAlign: "center", fontFamily: "siteHeading", fontWeight: "700" }),
  soldOut: css({ fontSize: "11px", letterSpacing: "0.16em", textTransform: "uppercase", color: "site.muted", whiteSpace: "nowrap" }),
};

const BENTO = 6;
const TABS = 8;

/**
 * Home: category tabs, and the chosen category's dishes laid out in a
 * lacquered bento box (the first dish takes the large compartment).
 * Full menu: a numbered vertical index beside each category, dishes in
 * ruled rows with a square photo, and search.
 */
export function InkMenu({ section, full = false }: { section: SectionOf<"menu">; full?: boolean }) {
  const links = useSiteLinks();
  const { open, quickAdd, dialog } = useDishActions();
  const [query, setQuery] = useState("");
  const { all, categories } = useSearchedMenu(full ? query : "");
  const [tab, setTab] = useState<string | undefined>(undefined);
  const number = (c: SahlCategory) => pad2(all.findIndex((x) => x._id === c._id) + 1);

  if (!full) {
    const chosen = all.find((c) => c._id === tab) ?? all[0];
    if (!chosen) return null;
    const dishes = bestDishes(chosen, BENTO);
    const tabs = all.slice(0, TABS);
    const more = all.length - tabs.length;
    return (
      <section id={section.id} className={wrap}>
        <div className={inner}>
          <Title kicker={section.eyebrow} heading={section.heading} center />
          <div role="tablist" aria-label="Categories" data-reveal className={css({ display: "flex", justifyContent: { md: "center" }, gap: "1", overflowX: "auto", scrollbarWidth: "none", mx: { base: "-5", md: "0" }, px: { base: "5", md: "0" }, mb: { base: "6", md: "8" } })}>
            {tabs.map((c) => (
              <button
                key={c._id}
                type="button"
                role="tab"
                aria-selected={chosen._id === c._id}
                onClick={() => setTab(c._id)}
                className={css({ flexShrink: 0, display: "inline-flex", alignItems: "baseline", gap: "2", px: "4", py: "2.5", cursor: "pointer", fontSize: "sm", color: "site.muted", whiteSpace: "nowrap", borderBottomWidth: "2px", borderColor: "transparent", transition: "color .2s, border-color .2s", _hover: { color: "site.text" }, "&[aria-selected=true]": { color: "site.text", borderColor: "site.primary" } })}
              >
                <span className={css({ fontFamily: "siteHeading", fontSize: "xs", color: "site.primary" })}>{number(c)}</span>
                {c.name}
              </button>
            ))}
            {more > 0 && (
              <a href={links.menu} className={css({ flexShrink: 0, px: "4", py: "2.5", fontSize: "sm", color: "site.primary", whiteSpace: "nowrap" })}>
                +{more} more
              </a>
            )}
          </div>
          {/* The bento box */}
          <div key={chosen._id} data-reveal className={css({ p: { base: "2", md: "3" }, rounded: "6px", boxShadow: "0 40px 60px -40px rgb(0 0 0 / .6)" })} style={{ background: ink }}>
            <ul className={css({ display: "grid", gap: { base: "2", md: "3" }, gridTemplateColumns: { base: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }, gridAutoRows: { base: "11rem", md: "13rem" } })}>
              {dishes.map((item, i) => (
                <BentoCell key={item._id} item={item} big={i === 0 && dishes.length > 2} fill={bentoFill(i, dishes.length)} onOpen={() => open(item, chosen._id)} onAdd={() => quickAdd(item, chosen._id)} />
              ))}
            </ul>
          </div>
          <div className={css({ display: "flex", flexDir: { base: "column", sm: "row" }, alignItems: "center", justifyContent: "space-between", gap: "4", mt: "8" })}>
            <p className={css({ fontSize: "sm", color: "site.muted" })}>
              {chosen.itemsData.length > dishes.length ? `${chosen.itemsData.length - dishes.length} more in ${chosen.name} · ` : ""}
              {all.length} categories
            </p>
            <a href={links.menu} className={btnRed}>
              The full menu
            </a>
          </div>
        </div>
        {dialog}
      </section>
    );
  }

  return (
    <section id="menu-all" className={css({ px: { base: "5", md: "8" }, pb: { base: "24", md: "28" } })}>
      <div className={inner}>
        <InkIndex categories={categories} number={number} query={query} setQuery={setQuery} />
        {categories.length === 0 && <p className={css({ textAlign: "center", color: "site.muted", py: "16" })}>{query.trim() ? `Nothing matches “${query.trim()}”. Try another dish or ingredient.` : "The menu is on its way. Please check back soon."}</p>}
        {categories.map((c) => (
          <div key={c._id} id={`cat-${c._id}`} data-category={c._id} className={css({ display: "grid", gridTemplateColumns: { base: "1fr", md: "11rem minmax(0, 1fr)" }, gap: { base: "4", md: "10" }, py: { base: "8", md: "12" }, borderTopWidth: "1px", borderColor: "site.border", scrollMarginTop: { base: "9rem", md: "8rem" } })}>
            <div className={css({ position: { md: "sticky" }, top: { md: "calc(var(--menu-sticky-top, 4.5rem) + 5rem)", }, alignSelf: "start", display: "flex", flexDir: { base: "row", md: "column" }, alignItems: { base: "baseline", md: "flex-start" }, gap: "3" })}>
              <span className={css(headingStyle, { fontSize: { base: "3xl", md: "5xl" }, color: "transparent", WebkitTextStroke: "1px var(--colors-site-primary)", lineHeight: "1" })}>{number(c)}</span>
              <div>
                <h2 className={css(headingStyle, { fontSize: { base: "2xl", md: "2xl" }, color: "site.text" })}>{c.name}</h2>
                <p className={css({ fontSize: "xs", color: "site.muted", mt: "1" })}>{c.itemsData.length} dishes</p>
              </div>
            </div>
            <ul className={css({ display: "grid", gridTemplateColumns: { base: "1fr", xl: "repeat(2, 1fr)" }, columnGap: "10" })}>
              {c.itemsData.map((item) => (
                <InkRow key={item._id} item={item} onOpen={() => open(item, c._id)} onAdd={() => quickAdd(item, c._id)} />
              ))}
            </ul>
          </div>
        ))}
      </div>
      {dialog}
    </section>
  );
}

/* Column spans that close the gaps in the bento box for any number of dishes.
   Phones use 2 columns (the big cell takes a full row); wider screens use 4
   (the big cell takes 2 x 2, the rest fill 2 x 2 beside it, then full rows). */
const FILL = {
  wideMd: css({ gridColumn: { md: "span 2" } }),
  wideBase: css({ gridColumn: { base: "span 2", md: "auto" } }),
  wide: css({ gridColumn: "span 2" }),
  full: css({ gridColumn: { base: "span 2", md: "span 4" } }),
};
function bentoFill(i: number, n: number): string | undefined {
  if (n === 1) return FILL.full;
  if (n === 2) return FILL.wideMd;
  if (i === 0) return undefined;
  const s = i - 1, m = n - 1;
  const baseWide = m % 2 === 1 && s === m - 1;
  if (s >= 4) return FILL.full;
  if (m === 2) return FILL.wideMd;
  if (m === 3 && s === 2) return baseWide ? FILL.wide : FILL.wideMd;
  return baseWide ? FILL.wideBase : undefined;
}

function BentoCell({ item, big, fill, onOpen, onAdd }: { item: SahlItem; big: boolean; fill?: string; onOpen: () => void; onAdd: () => void }) {
  const { store } = useSite();
  return (
    <li className={cx(css({ position: "relative", overflow: "hidden", rounded: "3px", bg: "site.bg", color: "site.text", display: "flex", flexDir: "column", justifyContent: "flex-end", "& img": { transition: "transform .8s cubic-bezier(.2,.7,.2,1)" }, _hover: { "& img": { transform: "scale(1.06)" } }, opacity: item.available ? 1 : 0.6 }), big ? css({ gridColumn: "span 2", gridRow: { md: "span 2" } }) : fill)}>
      {item.img_url && (
        <>
          <img src={resized(item.img_url, big ? 900 : 500, big ? 900 : 420)} alt="" loading="lazy" className={cx(coverImage, css({ position: "absolute", inset: "0" }))} />
          <div aria-hidden className={css({ position: "absolute", inset: "0", bg: "linear-gradient(to top, rgb(10 8 6 / .88), rgb(10 8 6 / .1) 60%, transparent)" })} />
        </>
      )}
      <div className={cx(css({ position: "relative", p: { base: "3", md: "4" }, display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "3" }), item.img_url ? css({ color: "white" }) : undefined)}>
        <div className={css({ minW: "0" })}>
          <button type="button" onClick={onOpen} className={css(headingStyle, { display: "block", textAlign: "left", cursor: "pointer", fontSize: big ? { base: "xl", md: "3xl" } : { base: "md", md: "lg" }, lineHeight: "1.15", _after: { content: '""', position: "absolute", inset: "0" } })}>
            {item.title}
          </button>
          {big && item.description && <p className={css({ hideBelow: "md", fontSize: "sm", opacity: 0.8, mt: "2", maxW: "38ch", lineClamp: "2" })}>{item.description}</p>}
          <p className={css({ fontSize: "sm", mt: "1", opacity: 0.85, fontVariantNumeric: "tabular-nums" })}>{formatPrice(item.price, store.currency)}</p>
        </div>
        <div className={css({ position: "relative", zIndex: "1" })}>
          <DishControl item={item} look={{ ...inkControl, add: cx(inkControl.add, css({ bg: "site.primary!", color: "site.onPrimary!", px: "2.5!" })) }} onAdd={onAdd} onOpen={onOpen} addLabel="" />
        </div>
      </div>
    </li>
  );
}

function InkRow({ item, onOpen, onAdd }: { item: SahlItem; onOpen: () => void; onAdd: () => void }) {
  const { store } = useSite();
  const options = optionsLine(item);
  return (
    <li data-reveal className={css({ position: "relative", display: "flex", gap: "4", py: "5", borderBottomWidth: "1px", borderColor: "site.border", borderStyle: "dashed", opacity: item.available ? 1 : 0.6 })}>
      {item.img_url && <img src={resized(item.img_url, 200, 200)} alt="" loading="lazy" className={css({ w: { base: "20", md: "24" }, h: { base: "20", md: "24" }, objectFit: "cover", flexShrink: 0, rounded: "3px" })} />}
      <div className={css({ flex: "1", minW: "0", display: "flex", flexDir: "column", gap: "1.5" })}>
        <div className={css({ display: "flex", alignItems: "baseline", gap: "2" })}>
          <FoodTypeMark type={item.food_type} />
          <button type="button" onClick={onOpen} className={css(headingStyle, { textAlign: "left", fontSize: "lg", cursor: "pointer", _hover: { color: "site.primary" }, _after: { content: '""', position: "absolute", inset: "0" } })}>
            {item.title}
          </button>
          <span aria-hidden className={css({ flex: "1", borderBottomWidth: "1px", borderStyle: "dotted", borderColor: "site.muted", opacity: 0.5, minW: "4", translate: "0 -4px" })} />
          <span className={css({ fontFamily: "siteHeading", fontWeight: "600", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" })}>{formatPrice(item.price, store.currency)}</span>
        </div>
        {item.description && <p className={css({ fontSize: "sm", color: "site.muted", lineHeight: "1.6" })}>{item.description}</p>}
        <div className={css({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "3", mt: "1", position: "relative", zIndex: "1" })}>
          {options ? <p className={css({ fontSize: "xs", color: "site.primary", lineClamp: "2" })}>{options}</p> : <span />}
          <DishControl item={item} look={inkControl} onAdd={onAdd} onOpen={onOpen} chooseLabel="Choose" />
        </div>
      </div>
    </li>
  );
}

function InkIndex({ categories, number, query, setQuery }: { categories: SahlCategory[]; number: (c: SahlCategory) => string; query: string; setQuery: (q: string) => void }) {
  const current = useCategoryInView(categories.map((c) => c._id));
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const box = ref.current;
    const el = box?.querySelector<HTMLElement>("[data-current=true]");
    if (box && el) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.offsetWidth / 2, behavior: "smooth" });
  }, [current]);
  return (
    <div className={css({ position: "sticky", top: "var(--menu-sticky-top, 4.5rem)", zIndex: "20", bg: "site.bg", mx: { base: "-5", md: "0" }, px: { base: "5", md: "0" }, py: "3", display: "flex", flexDir: { base: "column", md: "row" }, gap: "3", alignItems: { md: "center" } })}>
      <nav ref={ref} aria-label="Menu categories" className={css({ display: "flex", gap: "1", overflowX: "auto", scrollbarWidth: "none", flex: "1", minW: "0" })}>
        {categories.map((c) => (
          <a key={c._id} href={`#cat-${c._id}`} data-current={current === c._id} className={css({ flexShrink: 0, display: "inline-flex", alignItems: "baseline", gap: "2", px: "3", py: "2", fontSize: "sm", whiteSpace: "nowrap", color: "site.muted", transition: "background .2s, color .2s", _hover: { color: "site.text" }, _current: { bg: "site.text", color: "site.bg" } })}>
            <span className={css({ fontFamily: "siteHeading", fontSize: "xs", color: "site.primary" })}>{number(c)}</span>
            {c.name}
          </a>
        ))}
      </nav>
      <label className={css({ position: "relative", flexShrink: 0, w: { base: "full", md: "60" } })}>
        <span className={css({ srOnly: true })}>Search the menu</span>
        <span className={css({ position: "absolute", left: "3", top: "50%", transform: "translateY(-50%)", color: "site.muted", pointerEvents: "none" })}>
          <SearchIcon size={15} />
        </span>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search the menu" className={css({ w: "full", h: "10", pl: "9", pr: "3", bg: "site.surface", color: "site.text", fontSize: "sm", boxShadow: "inset 0 0 0 1px var(--colors-site-border)", _placeholder: { color: "site.muted" }, _focusVisible: { outline: "none", boxShadow: "inset 0 0 0 1.5px var(--colors-site-primary)" } })} />
      </label>
    </div>
  );
}

/* ============================================================== highlights */

/** Facts between vertical rules, each marked with a small red seal number. */
export function InkHighlights({ section }: { section: SectionOf<"highlights"> }) {
  if (!section.items.length) return null;
  return (
    <section id={section.id} className={css({ px: { base: "5", md: "8" }, py: { base: "12", md: "16" }, borderYWidth: "1px", borderColor: "site.border" })}>
      <ul className={cx(inner, css({ display: "grid", gridTemplateColumns: { base: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(var(--n), 1fr)" } }))} style={{ "--n": section.items.length } as CSSProperties}>
        {section.items.map((it, i) => (
          <li key={i} data-reveal className={css({ display: "flex", gap: "4", py: { base: "5", lg: "2" }, px: { lg: "8" }, borderTopWidth: { base: i ? "1px" : "0", sm: "0" }, borderLeftWidth: { lg: i ? "1px" : "0" }, borderColor: "site.border", "&:first-child": { pl: { lg: "0" } } })} style={{ transitionDelay: `${i * 90}ms` }}>
            <Seal text={String(i + 1)} size={34} />
            <div>
              <p className={css(headingStyle, { fontSize: "xl", color: "site.text" })}>{it.title}</p>
              <p className={css({ fontSize: "sm", color: "site.muted", mt: "1.5", lineHeight: "1.65" })}>{it.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ================================================================== offers */

/** Tall paper slips hanging from a cord, each with a red band and the code stamped at the foot. */
export function InkOffers({ section }: { section: SectionOf<"offers"> }) {
  const links = useSiteLinks();
  const ordering = useOrdering();
  if (!section.items.length) return null;
  return (
    <section id={section.id} className={wrap}>
      <div className={inner}>
        <Title heading={section.heading} center />
        <div className={css({ position: "relative" })}>
          <div aria-hidden className={css({ hideBelow: "md", position: "absolute", left: "0", right: "0", top: "0", h: "1px", bg: "site.text", opacity: 0.4 })} />
          <ul className={css({ display: "grid", gap: { base: "5", md: "6" }, gridTemplateColumns: { base: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(auto-fit, minmax(14rem, 1fr))" }, justifyItems: "center" })}>
            {section.items.map((o, i) => (
              <li key={i} data-reveal className={css({ position: "relative", w: "full", maxW: "17rem", pt: { md: "8" }, transformOrigin: "top center", _motionRich: { animation: "inkSway 7s ease-in-out infinite" } })} style={{ animationDelay: `${i * -1.7}s`, transitionDelay: `${i * 90}ms` }}>
                <span aria-hidden className={css({ hideBelow: "md", position: "absolute", top: "0", left: "50%", w: "1px", h: "8", bg: "site.text", opacity: 0.4 })} />
                <div className={css({ bg: "site.surface", boxShadow: "0 0 0 1px var(--colors-site-border), 0 24px 40px -30px rgb(0 0 0 / .5)", display: "flex", flexDir: "column", minH: "26rem" })}>
                  <div className={css({ h: "3", bg: "site.primary" })} />
                  {o.image && (
                    <div className={css({ aspectRatio: "4 / 3", overflow: "hidden", m: "3", mb: "0" })}>
                      <img src={resized(o.image, 500, 380)} alt="" loading="lazy" className={coverImage} />
                    </div>
                  )}
                  <div className={css({ p: "5", display: "flex", flexDir: "column", gap: "2", flex: "1", textAlign: "center", alignItems: "center" })}>
                    <p className={label}>{pad2(i + 1)}</p>
                    <p className={css(headingStyle, { fontSize: "2xl", color: "site.text" })}>{o.title}</p>
                    <p className={css({ fontSize: "sm", color: "site.muted", lineHeight: "1.6" })}>{o.description}</p>
                    <div className={css({ mt: "auto", pt: "4", display: "flex", flexDir: "column", alignItems: "center", gap: "3" })}>
                      {o.code && <span className={css({ fontFamily: "siteHeading", fontWeight: "700", letterSpacing: "0.18em", color: "site.primary", px: "3", py: "1.5", boxShadow: "inset 0 0 0 1.5px var(--colors-site-primary)", rotate: "-3deg" })}>{o.code}</span>}
                      <a href={links.menu} className={cx(label, css({ color: "site.text", _hover: { color: "site.primary" } }))}>
                        {ordering ? "Order now →" : "See the menu →"}
                      </a>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* =================================================================== about */

/** The photo framed as a hanging scroll (rods top and bottom), the story beside it with the seal and signature. */
export function InkAbout({ section }: { section: SectionOf<"about"> }) {
  const { site } = useSite();
  return (
    <section id={section.id} className={wrap}>
      <div className={cx(inner, css({ display: "grid", gap: { base: "12", lg: "20" }, gridTemplateColumns: { base: "1fr", lg: "0.8fr 1fr" }, alignItems: "center" }))}>
        {section.image && (
          <div data-reveal className={css({ position: "relative", maxW: "26rem", mx: "auto", w: "full" })}>
            <div aria-hidden className={css({ h: "3", mx: "-5", rounded: "full", bg: "site.text" })} />
            <div className={css({ bg: "site.surface", p: "4", pb: "10", boxShadow: "0 30px 50px -30px rgb(0 0 0 / .5)" })}>
              <div className={css({ aspectRatio: "3 / 4", overflow: "hidden" })}>
                <img src={resized(section.image, 800, 1060)} alt="" loading="lazy" className={coverImage} />
              </div>
              {section.badge && <p className={cx(label, css({ textAlign: "center", mt: "5", color: "site.muted" }))}>{section.badge}</p>}
            </div>
            <div aria-hidden className={css({ h: "3", mx: "-5", rounded: "full", bg: "site.text" })} />
            <Seal text={site.name.trim().charAt(0)} size={46} className={css({ position: "absolute", right: "-3", bottom: "14" })} />
          </div>
        )}
        <div data-reveal>
          <Title kicker={section.eyebrow} heading={section.heading} />
          {section.body.split(/\n\n+/).map((p, i) => (
            <p key={i} className={cx(css({ color: "site.muted", lineHeight: "1.95", mt: i ? "5" : "0", fontSize: { base: "md", md: "lg" }, maxW: "56ch" }), i === 0 ? css({ "&::first-letter": { fontFamily: "siteHeading", fontSize: "3.6em", float: "left", lineHeight: "0.9", mr: "3", mt: "1", color: "site.primary" } }) : undefined)}>
              {p}
            </p>
          ))}
          {section.signature && <p className={css(headingStyle, { mt: "8", fontSize: "xl", color: "site.text" })}>{section.signature}</p>}
          {section.image2 && (
            <div className={css({ hideBelow: "md", mt: "10", w: "48", aspectRatio: "1", rounded: "full", overflow: "hidden", boxShadow: "0 0 0 6px var(--colors-site-bg), 0 0 0 7px var(--colors-site-border)" })}>
              <img src={resized(section.image2, 400, 400)} alt="" loading="lazy" className={coverImage} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ================================================================= reviews */

/** One quote at a time in large Mincho between corner brackets, with a counter. Reviews page: every quote in columns. */
export function InkReviews({ section, grid = false }: { section: SectionOf<"testimonials">; grid?: boolean }) {
  const [at, setAt] = useState(0);
  const n = section.items.length;
  if (!n) return null;
  if (grid) {
    return (
      <section id={section.id} className={wrap}>
        <ul className={cx(inner, css({ columns: { base: "1", md: "2", lg: "3" }, columnGap: "8" }))}>
          {section.items.map((r, i) => (
            <li key={i} data-reveal className={css({ breakInside: "avoid", mb: "8", pt: "6", borderTopWidth: "1px", borderColor: "site.border" })}>
              <p className={css(headingStyle, { fontSize: "xl", lineHeight: "1.5", color: "site.text" })}>「{r.quote}」</p>
              <p className={cx(label, css({ mt: "4" }))}>{r.author}</p>
            </li>
          ))}
        </ul>
      </section>
    );
  }
  const r = section.items[at % n]!;
  const arrow = css({ display: "grid", placeItems: "center", w: "11", h: "11", cursor: "pointer", boxShadow: "inset 0 0 0 1px var(--colors-site-border)", transition: "background .2s, color .2s", _hover: { bg: "site.text", color: "site.bg" } });
  return (
    <section id={section.id} className={wrap}>
      <div className={cx(inner, css({ maxW: "56rem", textAlign: "center" }))}>
        <Title heading={section.heading} center />
        <figure key={at} className={css({ animation: "popIn .6s cubic-bezier(.2,.7,.2,1)", _motionOff: { animation: "none" } })}>
          <blockquote className={css(headingStyle, { fontSize: "clamp(1.4rem, 3vw, 2.3rem)", lineHeight: "1.5", color: "site.text" })}>「{r.quote}」</blockquote>
          <figcaption className={cx(label, css({ mt: "6" }))}>{r.author}</figcaption>
        </figure>
        {n > 1 && (
          <div className={css({ display: "flex", alignItems: "center", justifyContent: "center", gap: "5", mt: "10" })}>
            <button type="button" onClick={() => setAt((at - 1 + n) % n)} aria-label="Previous review" className={arrow}>
              ←
            </button>
            <span className={css({ fontFamily: "siteHeading", fontSize: "sm", color: "site.muted", fontVariantNumeric: "tabular-nums" })}>
              {pad2((at % n) + 1)} / {pad2(n)}
            </span>
            <button type="button" onClick={() => setAt((at + 1) % n)} aria-label="Next review" className={arrow}>
              →
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/* ================================================================= gallery */

/** Photos laid like tatami mats: long and square pieces that lock together. */
export function InkGallery({ section }: { section: SectionOf<"gallery"> }) {
  const photos = section.images.filter((i) => i.src);
  if (!photos.length) return null;
  // Eight photos lock into a 4 × 3 grid: one large, six small and one long. Other counts: one large, the rest small.
  const spans = photos.length === 8 ? ["big", "one", "one", "one", "one", "col2", "one", "one"] : ["big"];
  return (
    <section id={section.id} className={wrap}>
      <div className={inner}>
        <Title heading={section.heading} center />
        <ul className={css({ display: "grid", gap: "2", gridTemplateColumns: { base: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }, gridAutoRows: { base: "9rem", md: "12rem" }, gridAutoFlow: "dense", p: "2", bg: "site.border" })}>
          {photos.map((p, i) => (
            <li key={i} data-reveal className={cx(css({ overflow: "hidden", "& img": { transition: "transform .8s cubic-bezier(.2,.7,.2,1), filter .5s" }, _hover: { "& img": { transform: "scale(1.05)" } } }), spans[i] === "col2" ? css({ gridColumn: "span 2" }) : spans[i] === "big" && photos.length > 2 ? css({ gridColumn: "span 2", gridRow: "span 2" }) : undefined)}>
              <img src={resized(p.src, 800)} alt={p.alt} loading="lazy" className={coverImage} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ===================================================================== cta */

/** An ink band with the heading on the left and, with booking on, the booking form on a paper card; otherwise the photo in a circle. */
export function InkCta({ section }: { section: SectionOf<"cta"> }) {
  const { site } = useSite();
  const links = useSiteLinks();
  const ordering = useOrdering();
  const booking = isPageOn(site, "reserve");
  return (
    <section id={section.id} className={css({ color: "site.bg", px: { base: "5", md: "8" }, py: { base: "16", md: "24" }, position: "relative", overflow: "hidden" })} style={{ background: ink }}>
      {section.image && <img src={resized(section.image, 1600)} alt="" loading="lazy" className={cx(coverImage, css({ position: "absolute", inset: "0", opacity: 0.16, filter: "grayscale(1)" }))} />}
      <div className={cx(inner, css({ position: "relative", display: "grid", gap: { base: "10", lg: "16" }, gridTemplateColumns: { base: "1fr", lg: "1fr 1fr" }, alignItems: "center" }))}>
        <div data-reveal>
          <Seal text={site.name.trim().charAt(0)} size={44} className={css({ mb: "8" })} />
          <h2 className={css(headingStyle, { fontSize: "clamp(2.2rem, 4.6vw, 3.8rem)" })}>{section.heading}</h2>
          {section.text && <p className={css({ mt: "5", opacity: 0.8, lineHeight: "1.8", maxW: "44ch" })}>{section.text}</p>}
          <div className={css({ display: "flex", flexWrap: "wrap", gap: "3", mt: "8" })}>
            <a href={links.menu} className={btnRed}>
              {ordering ? section.ctaLabel || "Order now" : "See the menu"}
            </a>
          </div>
        </div>
        {booking ? (
          <div data-reveal className={css({ bg: "site.bg", color: "site.text", p: { base: "5", md: "8" }, boxShadow: "0 0 0 1px var(--colors-site-border)" })}>
            <ReservationForm />
          </div>
        ) : (
          section.image && (
            <div data-reveal className={css({ justifySelf: "center", w: "full", maxW: "22rem", aspectRatio: "1", rounded: "full", overflow: "hidden", boxShadow: "0 0 0 10px color-mix(in srgb, currentColor 10%, transparent)" })}>
              <img src={resized(section.image, 700, 700)} alt="" loading="lazy" className={coverImage} />
            </div>
          )
        )}
      </div>
    </section>
  );
}

/* ================================================================= contact */

/** Details in a ruled table, hours beside them, and a square map stamped with the seal. */
export function InkContact({ section }: { section: SectionOf<"contact"> }) {
  const { site } = useSite();
  const maps = mapLinks(site.name, section.address);
  const rows: { k: string; v: ReactNode }[] = [
    ...(section.address ? [{ k: "Address", v: <span className={css({ whiteSpace: "pre-line" })}>{section.address}</span> }] : []),
    ...(section.phone ? [{ k: "Phone", v: <a href={telHref(section.phone)} className={css({ _hover: { color: "site.primary" } })}>{section.phone}</a> }] : []),
    ...(section.whatsapp ? [{ k: "WhatsApp", v: <a href={waHref(section.whatsapp)} target="_blank" rel="noreferrer" className={css({ _hover: { color: "site.primary" } })}>Message us</a> }] : []),
    ...(section.email ? [{ k: "Email", v: <a href={`mailto:${section.email}`} className={css({ _hover: { color: "site.primary" } })}>{section.email}</a> }] : []),
  ];
  return (
    <section id={section.id} className={wrap}>
      <div className={cx(inner, css({ display: "grid", gap: { base: "10", lg: "16" }, gridTemplateColumns: { base: "1fr", lg: "1fr 1fr" } }))}>
        <div data-reveal>
          <Title heading={section.heading} />
          <dl className={css({ borderTopWidth: "1px", borderColor: "site.text" })}>
            {rows.map((r) => (
              <div key={r.k} className={css({ display: "grid", gridTemplateColumns: "7rem 1fr", gap: "4", py: "4", borderBottomWidth: "1px", borderColor: "site.border" })}>
                <dt className={label}>{r.k}</dt>
                <dd className={css({ color: "site.text" })}>{r.v}</dd>
              </div>
            ))}
            {section.hours.map((h, i) => (
              <div key={i} className={css({ display: "grid", gridTemplateColumns: "7rem 1fr", gap: "4", py: "4", borderBottomWidth: "1px", borderColor: "site.border" })}>
                <dt className={label}>{i === 0 ? "Hours" : ""}</dt>
                <dd className={css({ display: "flex", justifyContent: "space-between", gap: "4", color: "site.text" })}>
                  <span className={css({ color: "site.muted" })}>{h.days}</span>
                  <span>{h.time}</span>
                </dd>
              </div>
            ))}
          </dl>
          <div className={css({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4", mt: "8" })}>
            {section.address && (
              <a href={maps.directions} target="_blank" rel="noreferrer" className={cx(btnLine, css({ color: "site.text" }))}>
                Directions
              </a>
            )}
            <SocialLinks social={site.social} className={css({ color: "site.text" })} />
          </div>
        </div>
        {section.showMap !== false && section.address && (
          <div data-reveal className={css({ position: "relative", minH: "22rem", boxShadow: "0 0 0 1px var(--colors-site-border)", p: "2", bg: "site.surface" })}>
            <iframe title={`Map of ${site.name}`} src={maps.embed} loading="lazy" className={css({ w: "full", h: "full", minH: "22rem", border: "0", filter: "grayscale(.6) contrast(1.05)" })} />
            <Seal text={site.name.trim().charAt(0)} size={52} className={css({ position: "absolute", right: "-4", top: "-4" })} />
          </div>
        )}
      </div>
    </section>
  );
}


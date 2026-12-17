import { useEffect, useRef, useState, type CSSProperties } from "react";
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
 * Smoke: for barbecue joints, smokehouses, steakhouses, grills and bars
 * (`layout.nav` "pit" and the `smoke` section layouts). Charcoal and
 * butcher-paper colours with rust and an ember glow, tall condensed
 * capitals, a ticker over the header, smoke drifting over the hero with a
 * pit thermometer, the menu chalked on a blackboard, offers on torn
 * butcher-paper tickets with a rubber stamp, reviews pinned up like order
 * slips, a film strip of photos and a neon sign over the booking form.
 */

const wrap = css({ px: { base: "4", md: "8" }, py: { base: "16", md: "24" } });
const inner = css({ maxW: "80rem", mx: "auto" });
const caps = css({ fontFamily: "siteHeading", textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: "0.95" });
const tag = css({ fontSize: "11px", fontWeight: "700", letterSpacing: "0.24em", textTransform: "uppercase" });
/** The blackboard and the night parts of the page: near-black whatever the guest's light or dark choice. */
const coal = "#161311";
const chalk = "#efe7da";
const btn = css({ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "2", h: "12", px: "6", fontFamily: "siteHeading", fontSize: "lg", letterSpacing: "0.06em", textTransform: "uppercase", cursor: "pointer", whiteSpace: "nowrap", transition: "transform .15s, box-shadow .15s, background .2s", _hover: { transform: "translate(-2px, -2px)" }, _active: { transform: "none" }, _focusVisible: { outline: "2px solid", outlineColor: "site.accent", outlineOffset: "3px" } });
const btnFire = cx(btn, css({ bg: "site.primary", color: "site.onPrimary", boxShadow: "4px 4px 0 var(--colors-site-text)", _hover: { boxShadow: "6px 6px 0 var(--colors-site-text)" } }));
const btnChalk = cx(btn, css({ color: "inherit", boxShadow: "inset 0 0 0 2px currentColor" }));
const kraft = css({ bg: "color-mix(in srgb, var(--colors-site-accent) 22%, #d9c2a0)", color: "#2a1d14" });
/** Torn top and bottom edges, like paper pulled off a roll. */
const torn = css({ clipPath: "polygon(0 6px, 4% 0, 9% 5px, 15% 1px, 21% 6px, 28% 0, 34% 4px, 41% 1px, 47% 6px, 54% 0, 60% 5px, 67% 1px, 73% 6px, 80% 0, 86% 4px, 92% 1px, 100% 5px, 100% calc(100% - 5px), 94% 100%, 88% calc(100% - 4px), 81% 100%, 75% calc(100% - 6px), 68% 100%, 62% calc(100% - 3px), 55% 100%, 49% calc(100% - 6px), 42% 100%, 36% calc(100% - 4px), 29% 100%, 23% calc(100% - 6px), 16% 100%, 10% calc(100% - 3px), 4% 100%, 0 calc(100% - 6px))" });

function Title({ kicker, heading, light }: { kicker?: string; heading: string; light?: boolean }) {
  if (!heading && !kicker) return null;
  return (
    <div data-reveal className={css({ mb: { base: "8", md: "12" } })}>
      {kicker && <p className={cx(tag, css({ color: "site.primary", mb: "3", display: "flex", alignItems: "center", gap: "3", _before: { content: '""', w: "8", h: "2px", bg: "currentColor" } }))}>{kicker}</p>}
      {heading && <h2 className={cx(caps, css({ fontSize: "clamp(2.6rem, 6vw, 5rem)", color: light ? "inherit" : "site.text" }))}>{heading}</h2>}
    </div>
  );
}

/* ================================================================== header */

/** A ticker strip, then a solid bar: the name in tall capitals, links split by slashes, a stamped booking button. */
export function PitHeader() {
  const { site } = useSite();
  const links = useSiteLinks();
  const { items, reserve } = useNavigation();
  const hero = sectionFor(site, "hero");
  const contact = sectionFor(site, "contact");
  const today = useTodaysHours(contact);
  const [sheet, setSheet] = useState(false);
  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet]);
  const words = [site.tagline, today && `Open today ${today}`, hero?.badgeText, contact?.phone && `Call ${contact.phone}`].filter(Boolean) as string[];

  return (
    <>
      <Ticker words={words.length ? words : [site.name]} />
      <header className={css({ position: "sticky", top: "0", zIndex: "30", h: "4.5rem", bg: "site.bg", color: "site.text", borderBottomWidth: "3px", borderColor: "site.text" })}>
        <div className={cx(inner, css({ h: "full", px: { base: "4", md: "8" }, display: "flex", alignItems: "center", gap: "5" }))}>
          <a href={links.home} className={css({ display: "flex", alignItems: "center", minW: "0", flexShrink: 0 })}>
            <BrandMark where="header" logoClass={css({ h: "11", maxW: "40" })} name={<span className={cx(caps, css({ fontSize: { base: "2xl", md: "3xl" }, truncate: true, maxW: { base: "46vw", md: "none" } }))}>{site.name}</span>} />
          </a>
          <nav aria-label="Main" className={css({ hideBelow: "lg", display: "flex", alignItems: "center", mx: "auto" })}>
            {items.map((l, i) => (
              <span key={l.id} className={css({ display: "inline-flex", alignItems: "center" })}>
                {i > 0 && <span aria-hidden className={css({ color: "site.primary", px: "2", fontSize: "lg" })}>/</span>}
                <a href={l.href} aria-current={l.current ? "page" : undefined} className={cx(caps, css({ fontSize: "xl", px: "1.5", py: "1", transition: "color .2s", _hover: { color: "site.primary" }, "&[aria-current=page]": { color: "site.primary", textDecoration: "underline", textDecorationThickness: "3px", textUnderlineOffset: "6px" } }))}>
                  {l.label}
                </a>
              </span>
            ))}
          </nav>
          <div className={css({ display: "flex", alignItems: "center", gap: "2", ml: { base: "auto", lg: "0" } })}>
            {reserve && (
              <a href={reserve.href} className={cx(btn, css({ hideBelow: "md", h: "10", px: "4", fontSize: "md", rotate: "-2deg", boxShadow: "inset 0 0 0 2px var(--colors-site-primary)", color: "site.primary", _hover: { bg: "site.primary", color: "site.onPrimary" } }))}>
                {reserve.label}
              </a>
            )}
            <SchemeToggle className={css({ hideBelow: "sm", rounded: "0!", boxShadow: "inset 0 0 0 2px currentColor!" })} />
            <CartButton />
            <button type="button" onClick={() => setSheet(true)} aria-label="Open navigation" aria-expanded={sheet} className={css({ hideFrom: "lg", display: "grid", placeItems: "center", w: "10", h: "10", cursor: "pointer", boxShadow: "inset 0 0 0 2px currentColor" })}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
                <path d="M3 6h18M3 12h18M3 18h18" />
              </svg>
            </button>
          </div>
        </div>
        {sheet && <PitSheet items={items} reserve={reserve} onClose={() => setSheet(false)} />}
      </header>
    </>
  );
}

function Ticker({ words }: { words: string[] }) {
  const line = words.join("  ✦  ") + "  ✦  ";
  return (
    <div aria-hidden className={css({ overflow: "hidden", bg: "site.primary", color: "site.onPrimary", h: "8", display: "flex", alignItems: "center", whiteSpace: "nowrap" })}>
      <div className={cx(tag, css({ display: "flex", w: "max-content", _motionRich: { animation: "marquee 38s linear infinite" } }))}>
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} className={css({ pr: "2" })}>
            {line}
          </span>
        ))}
      </div>
    </div>
  );
}

function PitSheet({ items, reserve, onClose }: { items: NavItem[]; reserve: NavItem | null; onClose: () => void }) {
  const { site, portalRef } = useSite();
  const links = useSiteLinks();
  const contact = sectionFor(site, "contact");
  if (!portalRef?.current) return null;
  const all: NavItem[] = [{ id: "home", label: "Home", href: links.home, current: false }, ...items];
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Navigation" className={css({ position: "fixed", inset: "0", zIndex: "45", display: "flex", flexDir: "column", overflowY: "auto", animation: "fadeIn .25s ease", _motionOff: { animation: "none" } })} style={{ background: coal, color: chalk }}>
      <div className={css({ display: "flex", alignItems: "center", justifyContent: "space-between", px: "4", h: "4.5rem", flexShrink: 0, borderBottomWidth: "3px", borderColor: "site.primary" })}>
        <span className={cx(caps, css({ fontSize: "2xl", truncate: true }))}>{site.name}</span>
        <button type="button" autoFocus onClick={onClose} aria-label="Close navigation" className={css({ display: "grid", placeItems: "center", w: "10", h: "10", cursor: "pointer", boxShadow: "inset 0 0 0 2px currentColor" })}>
          <CloseIcon size={18} />
        </button>
      </div>
      <nav aria-label="Main" className={css({ flex: "1", px: "4", py: "6", display: "grid", alignContent: "center" })}>
        {all.map((l, i) => (
          <a key={l.id} href={l.href} onClick={onClose} aria-current={l.current ? "page" : undefined} className={cx(caps, css({ fontSize: "clamp(2.8rem, 14vw, 4.5rem)", py: "1", animation: "popIn .45s cubic-bezier(.2,.7,.2,1) both", _motionOff: { animation: "none" }, _hover: { color: "site.primary" }, "&[aria-current=page]": { color: "site.primary" } }))} style={{ animationDelay: `${i * 50}ms` }}>
            {l.label}
          </a>
        ))}
      </nav>
      <div className={css({ display: "grid", gap: "2", p: "4", flexShrink: 0 })}>
        {reserve && (
          <a href={reserve.href} onClick={onClose} className={btnFire}>
            {reserve.label}
          </a>
        )}
        {contact?.phone && (
          <a href={telHref(contact.phone)} className={btnChalk}>
            <PhoneIcon size={16} /> {contact.phone}
          </a>
        )}
        <SchemeToggle className={css({ justifySelf: "center", mt: "2" })} />
      </div>
    </div>,
    portalRef.current,
  );
}

/* ================================================================== footer */

export function PitFooter() {
  const { site } = useSite();
  const links = useSiteLinks();
  const { items, reserve } = useNavigation();
  const contact = sectionFor(site, "contact");
  const ordering = orderingOn(site);
  const head = cx(tag, css({ color: "site.accent", mb: "3" }));
  return (
    <footer className={css({ px: { base: "4", md: "8" }, pt: { base: "14", md: "20" }, pb: { base: "28", md: "8" }, overflow: "hidden" })} style={{ background: coal, color: chalk }}>
      <div className={inner}>
        <div className={css({ display: "grid", gap: "10", gridTemplateColumns: { base: "1fr", sm: "repeat(2, 1fr)", lg: "1.3fr 1fr 1fr 1fr" } })}>
          <div>
            <p className={cx(caps, css({ fontSize: "clamp(2.2rem, 4vw, 3.2rem)", color: "site.accent" }))}>{site.footer.note || "Low and slow, since day one"}</p>
            <div className={css({ display: "flex", flexWrap: "wrap", gap: "3", mt: "6" })}>
              {ordering && (
                <a href={links.menu} className={cx(btnFire, css({ boxShadow: "4px 4px 0 var(--colors-site-accent)!" }))}>
                  Order now
                </a>
              )}
              {reserve && (
                <a href={reserve.href} className={btnChalk}>
                  {reserve.label}
                </a>
              )}
            </div>
          </div>
          <div className={css({ fontSize: "sm", lineHeight: "1.8" })}>
            <p className={head}>The pit</p>
            {contact?.address && <p className={css({ whiteSpace: "pre-line", opacity: 0.85 })}>{contact.address}</p>}
            {contact?.phone && (
              <a href={telHref(contact.phone)} className={css({ display: "block", fontWeight: "700", mt: "2", _hover: { color: "site.accent" } })}>
                {contact.phone}
              </a>
            )}
            {contact?.email && (
              <a href={`mailto:${contact.email}`} className={css({ display: "block", opacity: 0.85, _hover: { color: "site.accent" } })}>
                {contact.email}
              </a>
            )}
          </div>
          <div className={css({ fontSize: "sm", lineHeight: "1.8" })}>
            <p className={head}>Fire's lit</p>
            {contact?.hours.map((h, i) => (
              <p key={i} className={css({ display: "flex", justifyContent: "space-between", gap: "3", borderBottomWidth: "1px", borderStyle: "dashed", borderColor: "rgb(239 231 218 / .2)", py: "1" })}>
                <span className={css({ opacity: 0.75 })}>{h.days}</span>
                <span>{h.time}</span>
              </p>
            ))}
          </div>
          <div>
            <p className={head}>Explore</p>
            <ul className={css({ display: "grid", gap: "1" })}>
              {items.map((l) => (
                <li key={l.id}>
                  <a href={l.href} className={cx(caps, css({ fontSize: "xl", _hover: { color: "site.primary" } }))}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <SocialLinks social={site.social} className={css({ mt: "5" })} />
          </div>
        </div>
        {/* The name, huge and outlined, like letters burnt into a board */}
        <a href={links.home} aria-label={site.name} className={css({ display: "block", mt: { base: "12", md: "16" } })}>
          <BrandMark where="footer" logoClass={css({ h: "20", maxW: "64" })} name={<span aria-hidden className={cx(caps, css({ display: "block", fontSize: "clamp(3.5rem, 15vw, 13rem)", lineHeight: "0.85", color: "transparent", WebkitTextStroke: "1.5px var(--colors-site-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "clip" }))}>{site.name}</span>} />
        </a>
        <div className={css({ mt: "6", pt: "5", borderTopWidth: "1px", borderColor: "rgb(239 231 218 / .2)", display: "flex", flexDir: { base: "column", md: "row" }, gap: "3", justifyContent: "space-between", fontSize: "xs", opacity: 0.7 })}>
          <span>
            © {new Date().getFullYear()} {site.name}
            {site.footer.legal ? ` · ${site.footer.legal}` : ""}
          </span>
          <span className={tag}>Ordering by Sahl</span>
        </div>
      </div>
    </footer>
  );
}

/* ==================================================================== hero */

/** A full-bleed photo with smoke drifting over it, a giant stacked heading, a pit thermometer, and today's hours, phone and address along the bottom. */
export function SmokeHero({ section }: { section: SectionOf<"hero"> }) {
  const { site } = useSite();
  const links = useSiteLinks();
  const ordering = useOrdering();
  const contact = sectionFor(site, "contact");
  const today = useTodaysHours(contact);
  const reserveOn = isPageOn(site, "reserve");
  const hasAbout = site.sections.some((s) => s.type === "about" && s.visible);
  const words = section.heading.trim().split(/\s+/);
  // Three lines at most: the last line in the ember colour.
  const per = Math.ceil(words.length / Math.min(3, words.length || 1));
  const lines = Array.from({ length: Math.ceil(words.length / per) }, (_, i) => words.slice(i * per, i * per + per).join(" "));
  const info = [today && { k: "Open today", v: today }, contact?.phone && { k: "Call", v: contact.phone, href: telHref(contact.phone) }, contact?.address && { k: "Find us", v: contact.address.split("\n")[0]! }].filter(Boolean) as { k: string; v: string; href?: string }[];

  return (
    <section id={section.id} className={css({ position: "relative", minH: { base: "88svh", md: "calc(100svh - 6.5rem)" }, display: "flex", flexDir: "column", overflow: "hidden", color: chalk })} style={{ background: coal }}>
      {section.image && <img src={resized(section.image, 2000)} alt="" className={cx(coverImage, css({ position: "absolute", inset: "0", opacity: 0.62, _motionRich: { animation: "kenBurns 2.4s cubic-bezier(.2,.7,.2,1) both" } }))} />}
      <div aria-hidden className={css({ position: "absolute", inset: "0", bg: "linear-gradient(to top, #161311 4%, rgb(22 19 17 / .55) 45%, rgb(22 19 17 / .25))" })} />
      {/* Smoke */}
      <div aria-hidden className={css({ position: "absolute", inset: "0", pointerEvents: "none", display: "none", _motionRich: { display: "block" } })}>
        {[12, 38, 64, 84].map((x, i) => (
          <span key={x} className={css({ position: "absolute", bottom: "-20%", w: "38vmax", h: "38vmax", rounded: "full", bg: "radial-gradient(closest-side, rgb(230 220 205 / .16), transparent)", filter: "blur(18px)", animation: "smokeRise 14s linear infinite" })} style={{ left: `${x - 18}%`, animationDelay: `${i * -3.5}s` }} />
        ))}
      </div>
      <div className={cx(inner, css({ position: "relative", flex: "1", w: "full", display: "flex", flexDir: "column", justifyContent: "flex-end", px: { base: "4", md: "8" }, pt: "16", pb: { base: "8", md: "10" } }))}>
        {section.eyebrow && <p data-reveal className={cx(tag, css({ color: "site.accent", mb: "4" }))}>{section.eyebrow}</p>}
        <h1 data-reveal className={cx(caps, css({ fontSize: "clamp(3.4rem, 10.5vw, 9.5rem)", lineHeight: "0.86", maxW: "14ch" }))}>
          {lines.map((l, i) => (
            <span key={i} className={cx(css({ display: "block" }), i === lines.length - 1 && lines.length > 1 ? css({ color: "site.primary" }) : undefined)}>
              {l}
            </span>
          ))}
        </h1>
        <div className={css({ display: "flex", flexDir: { base: "column", md: "row" }, alignItems: { md: "flex-end" }, justifyContent: "space-between", gap: "8", mt: "8" })}>
          <div>
            {section.subheading && (
              <p data-reveal className={css({ maxW: "46ch", fontSize: { base: "md", md: "lg" }, lineHeight: "1.6", opacity: 0.9 })}>
                {section.subheading}
              </p>
            )}
            <div data-reveal className={css({ display: "flex", flexWrap: "wrap", gap: "4", mt: "7" })}>
              <a href={links.menu} className={cx(btnFire, css({ boxShadow: "4px 4px 0 var(--colors-site-accent)!", _hover: { boxShadow: "6px 6px 0 var(--colors-site-accent)!" } }))}>
                {ordering ? section.ctaLabel || "Order now" : "See the menu"}
              </a>
              {reserveOn ? (
                <a href={links.page("reserve")} className={btnChalk}>
                  Book a table
                </a>
              ) : (
                section.secondaryCtaLabel && (
                  <a href={hasAbout ? links.page("about") : links.menu} className={btnChalk}>
                    {section.secondaryCtaLabel}
                  </a>
                )
              )}
            </div>
          </div>
          {section.badgeText && <Thermometer text={section.badgeText} />}
        </div>
        {info.length > 0 && (
          <dl className={css({ display: "grid", gridTemplateColumns: { base: "1fr", sm: "repeat(var(--n), 1fr)" }, mt: { base: "8", md: "12" }, borderTopWidth: "1px", borderColor: "rgb(239 231 218 / .25)" })} style={{ "--n": info.length } as CSSProperties}>
            {info.map((it, i) => (
              <div key={it.k} className={css({ py: "4", pr: "4", pl: { sm: i ? "5" : "0" }, borderLeftWidth: { sm: i ? "1px" : "0" }, borderColor: "rgb(239 231 218 / .25)" })}>
                <dt className={cx(tag, css({ opacity: 0.6 }))}>{it.k}</dt>
                <dd className={css({ fontWeight: "600", mt: "1", truncate: true })}>{it.href ? <a href={it.href} className={css({ _hover: { color: "site.accent" } })}>{it.v}</a> : it.v}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}

/** A round pit thermometer whose needle swings up to temperature; the dial carries the badge text. */
function Thermometer({ text }: { text: string }) {
  return (
    <div data-reveal className={css({ position: "relative", w: { base: "32", md: "40" }, aspectRatio: "1", flexShrink: 0, alignSelf: { base: "flex-end", md: "auto" } })}>
      <svg viewBox="0 0 200 200" aria-hidden className={css({ w: "full", h: "full" })}>
        <circle cx="100" cy="100" r="96" fill={coal} stroke={chalk} strokeWidth="3" />
        <circle cx="100" cy="100" r="84" fill="none" stroke={chalk} strokeOpacity=".25" />
        {Array.from({ length: 21 }, (_, i) => {
          const a = ((-120 + i * 12) * Math.PI) / 180;
          const r1 = i % 5 ? 74 : 66;
          // Rounded, so the server and the browser write the same numbers.
          const at = (r: number) => ({ x: (100 + Math.sin(a) * r).toFixed(2), y: (100 - Math.cos(a) * r).toFixed(2) });
          return <line key={i} x1={at(r1).x} y1={at(r1).y} x2={at(82).x} y2={at(82).y} stroke={i > 14 ? "var(--colors-site-primary)" : chalk} strokeWidth={i % 5 ? 1.5 : 3} />;
        })}
        <path d="M100 100 L100 30" stroke="var(--colors-site-primary)" strokeWidth="4" strokeLinecap="round" className={css({ transformOrigin: "100px 100px", rotate: "64deg", _motionRich: { animation: "needleUp 2.4s .4s cubic-bezier(.3,1.6,.4,1) both" } })} />
        <circle cx="100" cy="100" r="9" fill="var(--colors-site-primary)" />
      </svg>
      <p className={cx(tag, css({ position: "absolute", left: "50%", bottom: "16%", translate: "-50% 0", textAlign: "center", fontSize: "9px", w: "70%", lineHeight: "1.3", color: chalk }))}>{text}</p>
    </div>
  );
}

/* ==================================================================== menu */

const chalkControl: DishControlLook = {
  add: css({ display: "inline-flex", alignItems: "center", gap: "1.5", h: "9", px: "3", fontFamily: "siteHeading", fontSize: "md", letterSpacing: "0.06em", textTransform: "uppercase", cursor: "pointer", flexShrink: 0, color: chalk, boxShadow: "inset 0 0 0 2px rgb(239 231 218 / .7)", transition: "background .2s, color .2s", _hover: { bg: "site.primary", color: "site.onPrimary", boxShadow: "none" } }),
  stepper: css({ display: "inline-flex", alignItems: "center", h: "9", flexShrink: 0, bg: "site.primary", color: "site.onPrimary" }),
  btn: css({ display: "grid", placeItems: "center", w: "9", h: "9", cursor: "pointer", _hover: { bg: "rgb(0 0 0 / .2)" } }),
  count: css({ minW: "6", textAlign: "center", fontFamily: "siteHeading", fontSize: "lg" }),
  soldOut: css({ fontFamily: "siteHeading", fontSize: "md", textTransform: "uppercase", letterSpacing: "0.06em", color: "site.primary", rotate: "-4deg", boxShadow: "inset 0 0 0 2px currentColor", px: "2", whiteSpace: "nowrap" }),
};

const BOARD_DISHES = 6;
const TABS = 7;

/** The blackboard: a soft chalk haze and a wooden frame. */
const board = css({ position: "relative", color: chalk, boxShadow: "inset 0 0 0 10px #3a2a1e, inset 0 0 0 12px #26190f, 0 30px 60px -30px rgb(0 0 0 / .6)", p: { base: "6", md: "12" } });
const boardBg = { background: `radial-gradient(ellipse at 30% 20%, rgb(255 255 255 / .06), transparent 60%), radial-gradient(ellipse at 80% 90%, rgb(255 255 255 / .04), transparent 50%), ${coal}` };

/**
 * Home: the chalkboard with a tab per category, the chosen category's dishes
 * in two columns with dotted price leaders, and a taped kraft card with that
 * category's photo. Full menu: one board per category, a sticky category bar
 * and search.
 */
export function SmokeMenu({ section, full = false }: { section: SectionOf<"menu">; full?: boolean }) {
  const links = useSiteLinks();
  const { open, quickAdd, dialog } = useDishActions();
  const [query, setQuery] = useState("");
  const { all, categories } = useSearchedMenu(full ? query : "");
  const [tab, setTab] = useState<string | undefined>(undefined);

  if (!full) {
    const chosen = all.find((c) => c._id === tab) ?? all[0];
    if (!chosen) return null;
    const dishes = bestDishes(chosen, BOARD_DISHES);
    const photo = categoryPhoto(chosen);
    const tabs = all.slice(0, TABS);
    const more = all.length - tabs.length;
    return (
      <section id={section.id} className={wrap}>
        <div className={inner}>
          <Title kicker={section.eyebrow} heading={section.heading} />
          <div data-reveal className={board} style={boardBg}>
            <div role="tablist" aria-label="Categories" className={css({ display: "flex", flexWrap: { base: "nowrap", md: "wrap" }, gap: "2", overflowX: { base: "auto", md: "visible" }, scrollbarWidth: "none", mb: { base: "6", md: "10" }, pb: "1" })}>
              {tabs.map((c) => (
                <button key={c._id} type="button" role="tab" aria-selected={chosen._id === c._id} onClick={() => setTab(c._id)} className={cx(caps, css({ flexShrink: 0, fontSize: { base: "lg", md: "xl" }, px: "3", py: "1.5", cursor: "pointer", opacity: 0.6, transition: "opacity .2s", whiteSpace: "nowrap", _hover: { opacity: 1 }, "&[aria-selected=true]": { opacity: 1, color: "site.accent", boxShadow: "inset 0 -3px 0 var(--colors-site-accent)" } }))}>
                  {c.name}
                </button>
              ))}
              {more > 0 && (
                <a href={links.menu} className={cx(caps, css({ flexShrink: 0, fontSize: { base: "lg", md: "xl" }, px: "3", py: "1.5", color: "site.primary", whiteSpace: "nowrap" }))}>
                  +{more} more
                </a>
              )}
            </div>
            <div key={chosen._id} className={css({ display: "grid", gap: { base: "8", lg: "12" }, gridTemplateColumns: { base: "1fr", lg: "minmax(0, 1fr) 17rem" }, alignItems: "start", animation: "fadeIn .4s ease", _motionOff: { animation: "none" } })}>
              <ul className={css({ display: "grid", gridTemplateColumns: { base: "1fr", md: "repeat(2, 1fr)" }, columnGap: "10", rowGap: "7" })}>
                {dishes.map((item) => (
                  <ChalkItem key={item._id} item={item} onOpen={() => open(item, chosen._id)} onAdd={() => quickAdd(item, chosen._id)} />
                ))}
              </ul>
              {photo && (
                <figure className={cx(kraft, css({ hideBelow: "lg", position: "relative", p: "3", pb: "5", rotate: "3deg", boxShadow: "0 20px 30px -16px rgb(0 0 0 / .7)" }))}>
                  <span aria-hidden className={css({ position: "absolute", top: "-3", left: "50%", translate: "-50% 0", w: "20", h: "6", bg: "rgb(239 231 218 / .55)", rotate: "-4deg" })} />
                  <img src={resized(photo, 520, 600)} alt="" loading="lazy" className={css({ w: "full", aspectRatio: "6 / 7", objectFit: "cover" })} />
                  <figcaption className={cx(caps, css({ mt: "3", textAlign: "center", fontSize: "2xl" }))}>{chosen.name}</figcaption>
                </figure>
              )}
            </div>
            <div className={css({ display: "flex", flexDir: { base: "column", sm: "row" }, alignItems: { sm: "center" }, justifyContent: "space-between", gap: "4", mt: { base: "8", md: "12" }, pt: "6", borderTopWidth: "1px", borderStyle: "dashed", borderColor: "rgb(239 231 218 / .25)" })}>
              <p className={cx(tag, css({ opacity: 0.7 }))}>{chosen.itemsData.length > dishes.length ? `${chosen.itemsData.length - dishes.length} more ${chosen.name} on the full menu` : `${all.length} categories on the full menu`}</p>
              <a href={links.menu} className={cx(btnFire, css({ boxShadow: "4px 4px 0 var(--colors-site-accent)!" }))}>
                Full menu
              </a>
            </div>
          </div>
        </div>
        {dialog}
      </section>
    );
  }

  return (
    <section id="menu-all" className={css({ px: { base: "4", md: "8" }, pb: { base: "24", md: "28" } })}>
      <div className={inner}>
        <BoardNav categories={categories} query={query} setQuery={setQuery} />
        {categories.length === 0 && <p className={css({ textAlign: "center", color: "site.muted", py: "16" })}>{query.trim() ? `Nothing matches “${query.trim()}”. Try another dish or ingredient.` : "The menu is on its way. Please check back soon."}</p>}
        <div className={css({ display: "grid", gap: { base: "6", md: "10" } })}>
          {categories.map((c, i) => (
            <div key={c._id} id={`cat-${c._id}`} data-category={c._id} className={cx(board, css({ scrollMarginTop: { base: "10rem", md: "8.5rem" } }))} style={boardBg}>
              <div className={css({ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "4", mb: { base: "6", md: "8" } })}>
                <h2 className={cx(caps, css({ fontSize: "clamp(2rem, 4vw, 3.2rem)", color: "site.accent" }))}>{c.name}</h2>
                <span className={cx(caps, css({ fontSize: "xl", opacity: 0.4 }))}>{pad2(i + 1)}</span>
              </div>
              <ul className={css({ display: "grid", gridTemplateColumns: { base: "1fr", md: "repeat(2, 1fr)" }, columnGap: "12", rowGap: "7" })}>
                {c.itemsData.map((item) => (
                  <ChalkItem key={item._id} item={item} onOpen={() => open(item, c._id)} onAdd={() => quickAdd(item, c._id)} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      {dialog}
    </section>
  );
}

function ChalkItem({ item, onOpen, onAdd }: { item: SahlItem; onOpen: () => void; onAdd: () => void }) {
  const { store } = useSite();
  const options = optionsLine(item);
  return (
    <li className={css({ position: "relative", display: "flex", gap: "4", opacity: item.available ? 1 : 0.55 })}>
      {item.img_url && <img src={resized(item.img_url, 160, 160)} alt="" loading="lazy" className={css({ w: { base: "16", md: "20" }, h: { base: "16", md: "20" }, rounded: "full", objectFit: "cover", flexShrink: 0, boxShadow: "0 0 0 2px rgb(239 231 218 / .5)" })} />}
      <div className={css({ flex: "1", minW: "0" })}>
        <div className={css({ display: "flex", alignItems: "baseline", gap: "2" })}>
          <FoodTypeMark type={item.food_type} />
          <button type="button" onClick={onOpen} className={cx(caps, css({ textAlign: "left", fontSize: { base: "xl", md: "2xl" }, cursor: "pointer", _hover: { color: "site.accent" }, _after: { content: '""', position: "absolute", inset: "0" } }))}>
            {item.title}
          </button>
          <span aria-hidden className={css({ flex: "1", minW: "4", borderBottomWidth: "2px", borderStyle: "dotted", borderColor: "rgb(239 231 218 / .35)", translate: "0 -5px" })} />
          <span className={cx(caps, css({ fontSize: { base: "xl", md: "2xl" }, color: "site.accent", whiteSpace: "nowrap" }))}>{formatPrice(item.price, store.currency)}</span>
        </div>
        {item.description && <p className={css({ fontSize: "sm", opacity: 0.75, mt: "1.5", lineHeight: "1.55" })}>{item.description}</p>}
        <div className={css({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "3", mt: "3", position: "relative", zIndex: "1" })}>
          {options ? <p className={css({ fontSize: "xs", color: "site.accent", opacity: 0.9, lineClamp: "2" })}>{options}</p> : <span />}
          <DishControl item={item} look={chalkControl} onAdd={onAdd} onOpen={onOpen} chooseLabel="Build it" />
        </div>
      </div>
    </li>
  );
}

function BoardNav({ categories, query, setQuery }: { categories: SahlCategory[]; query: string; setQuery: (q: string) => void }) {
  const current = useCategoryInView(categories.map((c) => c._id));
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const box = ref.current;
    const el = box?.querySelector<HTMLElement>("[data-current=true]");
    if (box && el) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.offsetWidth / 2, behavior: "smooth" });
  }, [current]);
  return (
    <div className={css({ position: "sticky", top: "var(--menu-sticky-top, 4.5rem)", zIndex: "20", bg: "site.bg", mx: { base: "-4", md: "0" }, px: { base: "4", md: "0" }, py: "3", mb: "4", display: "flex", flexDir: { base: "column", md: "row" }, gap: "3", alignItems: { md: "center" }, borderBottomWidth: "3px", borderColor: "site.text" })}>
      <nav ref={ref} aria-label="Menu categories" className={css({ display: "flex", gap: "1", overflowX: "auto", scrollbarWidth: "none", flex: "1", minW: "0" })}>
        {categories.map((c) => (
          <a key={c._id} href={`#cat-${c._id}`} data-current={current === c._id} className={cx(caps, css({ flexShrink: 0, fontSize: "lg", px: "3", py: "1.5", whiteSpace: "nowrap", color: "site.muted", _hover: { color: "site.text" }, _current: { bg: "site.primary", color: "site.onPrimary" } }))}>
            {c.name}
          </a>
        ))}
      </nav>
      <label className={css({ position: "relative", flexShrink: 0, w: { base: "full", md: "60" } })}>
        <span className={css({ srOnly: true })}>Search the menu</span>
        <span className={css({ position: "absolute", left: "3", top: "50%", transform: "translateY(-50%)", color: "site.muted", pointerEvents: "none" })}>
          <SearchIcon size={16} />
        </span>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search the menu" className={css({ w: "full", h: "10", pl: "9", pr: "3", bg: "site.surface", color: "site.text", fontSize: "sm", boxShadow: "inset 0 0 0 2px var(--colors-site-text)", _placeholder: { color: "site.muted" }, _focusVisible: { outline: "none", boxShadow: "inset 0 0 0 2px var(--colors-site-primary)" } })} />
      </label>
    </div>
  );
}

/* ============================================================== highlights */

/** Big stencil facts on the ember colour, split by heavy rules. */
export function SmokeHighlights({ section }: { section: SectionOf<"highlights"> }) {
  if (!section.items.length) return null;
  return (
    <section id={section.id} className={css({ bg: "site.primary", color: "site.onPrimary", px: { base: "4", md: "8" }, py: { base: "10", md: "14" } })}>
      <ul className={cx(inner, css({ display: "grid", gridTemplateColumns: { base: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(var(--n), 1fr)" } }))} style={{ "--n": section.items.length } as CSSProperties}>
        {section.items.map((it, i) => (
          <li key={i} data-reveal className={css({ py: { base: "5", lg: "2" }, px: { lg: "6" }, borderTopWidth: { base: i ? "3px" : "0", sm: "0" }, borderLeftWidth: { lg: i ? "3px" : "0" }, borderColor: "rgb(0 0 0 / .25)", "&:first-child": { pl: { lg: "0" } } })} style={{ transitionDelay: `${i * 80}ms` }}>
            <p className={cx(caps, css({ fontSize: "clamp(2rem, 3.6vw, 3rem)" }))}>{it.title}</p>
            <p className={css({ fontSize: "sm", opacity: 0.9, mt: "2", lineHeight: "1.55", maxW: "30ch" })}>{it.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ================================================================== offers */

/** Torn butcher-paper tickets with the photo, the deal and a rubber-stamped code. */
export function SmokeOffers({ section }: { section: SectionOf<"offers"> }) {
  const links = useSiteLinks();
  const ordering = useOrdering();
  if (!section.items.length) return null;
  return (
    <section id={section.id} className={wrap}>
      <div className={inner}>
        <Title heading={section.heading} />
        <ul className={css({ display: "grid", gap: { base: "6", md: "8" }, gridTemplateColumns: { base: "1fr", md: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" } })}>
          {section.items.map((o, i) => (
            <li key={i} data-reveal className={cx(kraft, torn, css({ position: "relative", p: { base: "6", md: "7" }, pt: "8", display: "flex", flexDir: "column", gap: "3", rotate: i % 2 ? "1deg" : "-1deg", transition: "rotate .3s", _hover: { rotate: "0deg" } }))}>
              {o.image && <img src={resized(o.image, 600, 360)} alt="" loading="lazy" className={css({ w: "full", aspectRatio: "5 / 3", objectFit: "cover", filter: "sepia(.15) contrast(1.05)" })} />}
              <p className={cx(caps, css({ fontSize: "clamp(1.8rem, 3vw, 2.4rem)" }))}>{o.title}</p>
              <p className={css({ fontSize: "sm", lineHeight: "1.6", opacity: 0.85 })}>{o.description}</p>
              <div className={css({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "3", mt: "auto", pt: "3" })}>
                {o.code ? <span className={cx(caps, css({ fontSize: "xl", color: "#a3301a", px: "3", py: "1", boxShadow: "inset 0 0 0 2.5px #a3301a", rotate: "-6deg", opacity: 0.9, mixBlendMode: "multiply" }))}>{o.code}</span> : <span />}
                <a href={links.menu} className={cx(caps, css({ fontSize: "lg", textDecoration: "underline", textDecorationThickness: "2px", textUnderlineOffset: "4px", _hover: { color: "#a3301a" } }))}>
                  {ordering ? "Order it" : "See the menu"}
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* =================================================================== about */

/** A taped instant photo over a wide one, the story in big type, and the pitmaster's name. */
export function SmokeAbout({ section }: { section: SectionOf<"about"> }) {
  return (
    <section id={section.id} className={wrap}>
      <div className={cx(inner, css({ display: "grid", gap: { base: "12", lg: "16" }, gridTemplateColumns: { base: "1fr", lg: "1.1fr 1fr" }, alignItems: "center" }))}>
        {section.image && (
          <div data-reveal className={css({ position: "relative", pb: { md: "12" }, pr: { md: "12" } })}>
            <div className={css({ aspectRatio: "4 / 3", overflow: "hidden", boxShadow: "8px 8px 0 var(--colors-site-text)" })}>
              <img src={resized(section.image, 1100)} alt="" loading="lazy" className={cx(coverImage, css({ filter: "contrast(1.05) saturate(.9)" }))} />
            </div>
            {section.image2 && (
              <figure className={css({ hideBelow: "md", position: "absolute", right: "0", bottom: "0", w: "44%", bg: "#f4efe6", p: "2.5", pb: "8", rotate: "5deg", boxShadow: "0 20px 30px -16px rgb(0 0 0 / .6)" })}>
                <span aria-hidden className={css({ position: "absolute", top: "-3", left: "30%", w: "16", h: "6", bg: "rgb(230 210 170 / .8)", rotate: "-8deg" })} />
                <img src={resized(section.image2, 500, 500)} alt="" loading="lazy" className={css({ w: "full", aspectRatio: "1", objectFit: "cover" })} />
              </figure>
            )}
            {section.badge && <p className={cx(caps, css({ position: "absolute", left: "-2", top: "6", bg: "site.primary", color: "site.onPrimary", px: "3", py: "1.5", fontSize: "xl", rotate: "-4deg" }))}>{section.badge}</p>}
          </div>
        )}
        <div data-reveal>
          <Title kicker={section.eyebrow} heading={section.heading} />
          {section.body.split(/\n\n+/).map((p, i) => (
            <p key={i} className={cx(css({ lineHeight: "1.75", mt: i ? "5" : "0", color: i ? "site.muted" : "site.text" }), i === 0 ? css({ fontSize: { base: "lg", md: "xl" }, fontWeight: "500" }) : css({ fontSize: "md" }))}>
              {p}
            </p>
          ))}
          {section.signature && (
            <p className={cx(caps, css({ mt: "8", fontSize: "2xl", display: "flex", alignItems: "center", gap: "3", _before: { content: '""', w: "10", h: "3px", bg: "site.primary" } }))}>{section.signature}</p>
          )}
        </div>
      </div>
    </section>
  );
}

/* ================================================================= reviews */

/** Order slips pinned up in a row, each a little crooked. Reviews page: every slip in a grid. */
export function SmokeReviews({ section, grid = false }: { section: SectionOf<"testimonials">; grid?: boolean }) {
  if (!section.items.length) return null;
  const items = grid ? section.items : section.items.slice(0, 6);
  return (
    <section id={section.id} className={wrap}>
      <div className={inner}>
        <Title heading={section.heading} />
        <ul className={css({ display: "grid", gap: { base: "6", md: "8" }, gridTemplateColumns: { base: "1fr", md: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" }, alignItems: "start" })}>
          {items.map((r, i) => (
            <li key={i} data-reveal className={cx(torn, css({ position: "relative", bg: "#f6f1e7", color: "#231a14", p: "6", pt: "9", boxShadow: "0 16px 30px -20px rgb(0 0 0 / .6)", transition: "rotate .3s", _hover: { rotate: "0deg!" } }))} style={{ rotate: `${[-1.5, 1, -0.5, 1.5, -1, 0.5][i % 6]}deg` }}>
              <span aria-hidden className={css({ position: "absolute", top: "3", left: "50%", translate: "-50% 0", w: "3.5", h: "3.5", rounded: "full", bg: "site.primary", boxShadow: "0 2px 3px rgb(0 0 0 / .4)" })} />
              <p className={cx(tag, css({ display: "flex", justifyContent: "space-between", opacity: 0.6, pb: "3", mb: "4", borderBottomWidth: "1px", borderStyle: "dashed", borderColor: "currentColor" }))}>
                <span>Slip #{pad2(i + 1)}</span>
                <span aria-label="5 stars">★★★★★</span>
              </p>
              <p className={css({ fontSize: "md", lineHeight: "1.65" })}>“{r.quote}”</p>
              <p className={cx(caps, css({ mt: "5", fontSize: "xl", color: "#a3301a" }))}>{r.author}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ================================================================= gallery */

/** A strip of film with sprocket holes; photos scroll sideways and lift on hover. */
export function SmokeGallery({ section }: { section: SectionOf<"gallery"> }) {
  const photos = section.images.filter((i) => i.src);
  if (!photos.length) return null;
  const holes = { backgroundImage: `radial-gradient(circle at 50% 50%, ${chalk} 0 3.5px, transparent 4px)`, backgroundSize: "22px 100%", backgroundRepeat: "repeat-x" } as CSSProperties;
  return (
    <section id={section.id} className={css({ py: { base: "16", md: "24" } })}>
      <div className={cx(inner, css({ px: { base: "4", md: "8" } }))}>
        <Title heading={section.heading} />
      </div>
      <div className={css({ py: "3" })} style={{ background: coal }}>
        <div aria-hidden className={css({ h: "3", opacity: 0.6 })} style={holes} />
        <ul className={css({ display: "flex", gap: "2", overflowX: "auto", scrollSnapType: "x mandatory", scrollbarWidth: "none", px: "2", py: "2" })}>
          {photos.map((p, i) => (
            <li key={i} className={css({ flexShrink: 0, w: { base: "72vw", sm: "22rem", md: "26rem" }, aspectRatio: "4 / 3", overflow: "hidden", scrollSnapAlign: "start", transition: "transform .3s", _hover: { transform: "translateY(-6px)" } })}>
              <img src={resized(p.src, 900, 680)} alt={p.alt} loading="lazy" className={cx(coverImage, css({ filter: "contrast(1.08) saturate(.9)" }))} />
            </li>
          ))}
        </ul>
        <div aria-hidden className={css({ h: "3", opacity: 0.6 })} style={holes} />
      </div>
    </section>
  );
}

/* ===================================================================== cta */

/** A neon sign over the dark wall; with booking on, the form sits on a butcher-paper ticket beside it. */
export function SmokeCta({ section }: { section: SectionOf<"cta"> }) {
  const { site } = useSite();
  const links = useSiteLinks();
  const ordering = useOrdering();
  const booking = isPageOn(site, "reserve");
  return (
    <section id={section.id} className={css({ position: "relative", overflow: "hidden", px: { base: "4", md: "8" }, py: { base: "16", md: "24" }, color: chalk })} style={{ background: coal }}>
      {section.image && <img src={resized(section.image, 1800)} alt="" loading="lazy" className={cx(coverImage, css({ position: "absolute", inset: "0", opacity: 0.22 }))} />}
      <div className={cx(inner, css({ position: "relative", display: "grid", gap: { base: "10", lg: "16" }, gridTemplateColumns: { base: "1fr", lg: booking ? "1fr 1fr" : "1fr" }, alignItems: "center", textAlign: booking ? "left" : "center" }))}>
        <div data-reveal>
          <h2 className={cx(caps, css({ fontSize: "clamp(2.8rem, 7vw, 6rem)", color: "#fff3e0", textShadow: "0 0 6px var(--colors-site-accent), 0 0 18px var(--colors-site-accent), 0 0 42px var(--colors-site-primary)", _motionRich: { animation: "neonFlicker 6s linear infinite" } }))}>{section.heading}</h2>
          {section.text && <p className={cx(css({ mt: "6", opacity: 0.85, lineHeight: "1.7", maxW: "46ch" }), booking ? undefined : css({ mx: "auto" }))}>{section.text}</p>}
          <div className={cx(css({ display: "flex", flexWrap: "wrap", gap: "4", mt: "8" }), booking ? undefined : css({ justifyContent: "center" }))}>
            <a href={links.menu} className={cx(btnFire, css({ boxShadow: "4px 4px 0 var(--colors-site-accent)!" }))}>
              {ordering ? section.ctaLabel || "Order now" : "See the menu"}
            </a>
          </div>
        </div>
        {booking && (
          <div data-reveal className={cx(torn, css({ bg: "#f6f1e7", color: "#231a14", p: { base: "6", md: "8" }, pt: "10", "& input, & select, & textarea": { bg: "#fffaf1!" } }))}>
            <ReservationForm />
          </div>
        )}
      </div>
    </section>
  );
}

/* ================================================================= contact */

/** "Find the pit": the address huge, hours chalked on a small board, and a smoky map. */
export function SmokeContact({ section }: { section: SectionOf<"contact"> }) {
  const { site } = useSite();
  const maps = mapLinks(site.name, section.address);
  return (
    <section id={section.id} className={wrap}>
      <div className={cx(inner, css({ display: "grid", gap: { base: "10", lg: "14" }, gridTemplateColumns: { base: "1fr", lg: "1.1fr 1fr" } }))}>
        <div data-reveal>
          <Title heading={section.heading} />
          {section.address && <p className={cx(caps, css({ fontSize: "clamp(1.8rem, 3.4vw, 2.8rem)", whiteSpace: "pre-line", color: "site.text" }))}>{section.address}</p>}
          <div className={css({ display: "flex", flexWrap: "wrap", gap: "4", mt: "8" })}>
            {section.phone && (
              <a href={telHref(section.phone)} className={btnFire}>
                <PhoneIcon size={16} /> {section.phone}
              </a>
            )}
            {section.whatsapp && (
              <a href={waHref(section.whatsapp)} target="_blank" rel="noreferrer" className={cx(btnChalk, css({ color: "site.text" }))}>
                WhatsApp
              </a>
            )}
            {section.address && (
              <a href={maps.directions} target="_blank" rel="noreferrer" className={cx(btnChalk, css({ color: "site.text" }))}>
                Directions
              </a>
            )}
          </div>
          {section.email && (
            <a href={`mailto:${section.email}`} className={css({ display: "inline-block", mt: "5", color: "site.muted", _hover: { color: "site.primary" } })}>
              {section.email}
            </a>
          )}
          {section.hours.length > 0 && (
            <div className={cx(board, css({ mt: "10", p: { base: "6", md: "8" } }))} style={boardBg}>
              <p className={cx(caps, css({ fontSize: "2xl", color: "site.accent", mb: "4" }))}>Hours</p>
              <ul className={css({ display: "grid", gap: "2" })}>
                {section.hours.map((h, i) => (
                  <li key={i} className={css({ display: "flex", alignItems: "baseline", gap: "3" })}>
                    <span className={cx(caps, css({ fontSize: "xl" }))}>{h.days}</span>
                    <span aria-hidden className={css({ flex: "1", borderBottomWidth: "2px", borderStyle: "dotted", borderColor: "rgb(239 231 218 / .35)" })} />
                    <span className={css({ fontWeight: "600", whiteSpace: "nowrap" })}>{h.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <SocialLinks social={site.social} className={css({ mt: "6", color: "site.text" })} />
        </div>
        {section.showMap !== false && section.address && (
          <div data-reveal className={css({ minH: "24rem", boxShadow: "8px 8px 0 var(--colors-site-primary)", outline: "3px solid var(--colors-site-text)" })}>
            <iframe title={`Map of ${site.name}`} src={maps.embed} loading="lazy" className={css({ w: "full", h: "full", minH: "24rem", border: "0", filter: "grayscale(1) contrast(1.1) sepia(.25)" })} />
          </div>
        )}
      </div>
    </section>
  );
}

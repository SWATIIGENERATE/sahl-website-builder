import { useEffect, useRef, useState } from "react";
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
import { CheckIcon, CloseIcon, PhoneIcon, SearchIcon } from "../icons";
import { ReservationForm } from "../Reservation";
import { SchemeToggle } from "../SchemeToggle";
import { SocialLinks } from "../Social";
import { coverImage, headingStyle, siteButton } from "../ui";
import {
  bestDishes,
  categoryPhoto,
  DishControl,
  initials,
  mapLinks,
  mixedPicks,
  optionsLine,
  telHref,
  useCategoryInView,
  useDishActions,
  useSearchedMenu,
  useTodaysHours,
  waHref,
  type DishControlLook,
} from "./menuKit";

/**
 * Basket: a simple, delivery-first look for everyday restaurants and cloud
 * kitchens (`layout.nav` "dash" and the `dash` section layouts). Clean white
 * cards on a light grey page, one fresh brand colour, round category photos
 * like a food app, a search-first header and big friendly Add buttons.
 * Nothing moves much: soft hovers and fade-ins only, so it stays fast and
 * calm on any phone.
 */

const wrap = css({ px: { base: "4", md: "8" }, py: { base: "12", md: "20" } });
const inner = css({ maxW: "80rem", mx: "auto" });
const pill = css({ display: "inline-flex", alignItems: "center", gap: "2", px: "3", py: "1.5", rounded: "full", fontSize: "xs", fontWeight: "600", bg: "color-mix(in srgb, var(--colors-site-primary) 12%, transparent)", color: "site.primary" });
const softCard = css({ bg: "site.surface", rounded: "20px", boxShadow: "0 1px 2px rgb(0 0 0 / .04), 0 0 0 1px var(--colors-site-border)" });
const roundBtn = css({ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "2", rounded: "full", fontWeight: "600", cursor: "pointer", whiteSpace: "nowrap", transition: "transform .2s, background .2s, box-shadow .2s", _hover: { transform: "translateY(-1px)" }, _active: { transform: "scale(.97)" }, _focusVisible: { outline: "2px solid", outlineColor: "site.primary", outlineOffset: "2px" } });
const primaryBtn = cx(roundBtn, css({ bg: "site.primary", color: "site.onPrimary", px: "6", h: "12", fontSize: "sm", _hover: { boxShadow: "0 10px 24px -10px var(--colors-site-primary)" } }));
const ghostBtn = cx(roundBtn, css({ bg: "site.surface", color: "site.text", px: "6", h: "12", fontSize: "sm", boxShadow: "inset 0 0 0 1px var(--colors-site-border)", _hover: { boxShadow: "inset 0 0 0 1px var(--colors-site-text)" } }));

function SectionTitle({ eyebrow, heading, action }: { eyebrow?: string; heading: string; action?: React.ReactNode }) {
  if (!heading && !eyebrow) return null;
  return (
    <div data-reveal className={css({ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "4", mb: { base: "6", md: "8" } })}>
      <div>
        {eyebrow && <p className={css({ fontSize: "sm", fontWeight: "600", color: "site.primary", mb: "1.5" })}>{eyebrow}</p>}
        {heading && <h2 className={css(headingStyle, { fontSize: "clamp(1.6rem, 3.2vw, 2.4rem)", color: "site.text" })}>{heading}</h2>}
      </div>
      {action}
    </div>
  );
}

/* ================================================================== header */

export function DashHeader() {
  const { site, store } = useSite();
  const links = useSiteLinks();
  const { items, reserve } = useNavigation();
  const contact = sectionFor(site, "contact");
  const today = useTodaysHours(contact);
  const ordering = orderingOn(site);
  const [sheet, setSheet] = useState(false);
  const types = store.orderTypes.map((t) => typeLabel[t]).join(" · ");

  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet]);

  const navLink = css({ px: "3", py: "2", rounded: "full", fontSize: "sm", fontWeight: "500", color: "site.muted", whiteSpace: "nowrap", transition: "color .2s, background .2s", _hover: { color: "site.text", bg: "color-mix(in srgb, var(--colors-site-text) 6%, transparent)" }, "&[aria-current=page]": { color: "site.primary", bg: "color-mix(in srgb, var(--colors-site-primary) 10%, transparent)" } });

  return (
    <>
      {/* Info strip: scrolls away */}
      <div className={css({ hideBelow: "md", bg: "site.text", color: "site.bg", fontSize: "xs", px: "8" })}>
        <div className={cx(inner, css({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "6", h: "9" }))}>
          <span className={css({ display: "inline-flex", alignItems: "center", gap: "2" })}>
            <span aria-hidden className={css({ w: "2", h: "2", rounded: "full", bg: "site.primary", boxShadow: "0 0 0 3px color-mix(in srgb, var(--colors-site-primary) 35%, transparent)" })} />
            {today ? `Open today · ${today}` : site.tagline}
          </span>
          <span className={css({ display: "flex", alignItems: "center", gap: "5", opacity: 0.85 })}>
            {ordering && types && <span>{types}</span>}
            {contact?.phone && (
              <a href={telHref(contact.phone)} className={css({ display: "inline-flex", alignItems: "center", gap: "1.5", _hover: { opacity: 1, textDecoration: "underline" } })}>
                <PhoneIcon size={12} /> {contact.phone}
              </a>
            )}
          </span>
        </div>
      </div>
      <header className={css({ position: "sticky", top: "0", zIndex: "30", bg: "site.surface", color: "site.text", boxShadow: "0 1px 0 var(--colors-site-border)" })}>
        <div className={cx(inner, css({ display: "flex", alignItems: "center", gap: { base: "3", md: "5" }, h: "4.5rem", px: { base: "4", md: "8" } }))}>
          <a href={links.home} className={css({ display: "flex", alignItems: "center", gap: "2.5", minW: "0", flexShrink: 0, maxW: { base: "48vw", md: "none" } })}>
            <BrandMark
              where="header"
              logoClass={css({ h: "10", maxW: "40" })}
              name={
                <span className={css({ display: "inline-flex", alignItems: "center", gap: "2.5", minW: "0" })}>
                  {!site.logo && (
                    <span aria-hidden className={css({ display: "grid", placeItems: "center", w: "9", h: "9", rounded: "12px", bg: "site.primary", color: "site.onPrimary", fontWeight: "800", fontSize: "lg", flexShrink: 0 })}>
                      {site.name.trim().charAt(0)}
                    </span>
                  )}
                  <span className={css(headingStyle, { fontSize: { base: "lg", md: "xl" }, truncate: true })}>{site.name}</span>
                </span>
              }
            />
          </a>

          {/* Search: goes to the full menu, where guests can search every dish */}
          <a href={links.menu} className={css({ hideBelow: "md", flex: "1", maxW: "md", display: "flex", alignItems: "center", gap: "2.5", h: "11", px: "4", rounded: "full", bg: "site.bg", color: "site.muted", fontSize: "sm", boxShadow: "inset 0 0 0 1px var(--colors-site-border)", transition: "box-shadow .2s", _hover: { boxShadow: "inset 0 0 0 1.5px var(--colors-site-primary)" } })}>
            <SearchIcon size={16} />
            <span className={css({ truncate: true })}>Search for a dish or category</span>
          </a>

          <nav aria-label="Main" className={css({ hideBelow: "xl", display: "flex", alignItems: "center", gap: "1", ml: "auto" })}>
            {items.map((l) => (
              <a key={l.id} href={l.href} aria-current={l.current ? "page" : undefined} className={navLink}>
                {l.label}
              </a>
            ))}
          </nav>

          <div className={css({ display: "flex", alignItems: "center", gap: "2", ml: { base: "auto", xl: "0" } })}>
            {reserve && (
              <a href={reserve.href} className={cx(ghostBtn, css({ hideBelow: "lg", h: "10!", px: "4!" }))}>
                {reserve.label}
              </a>
            )}
            <SchemeToggle className={css({ hideBelow: "sm", w: "10!", h: "10!", boxShadow: "inset 0 0 0 1px var(--colors-site-border)!" })} />
            <CartButton />
            <button type="button" onClick={() => setSheet(true)} aria-label="Open navigation" aria-expanded={sheet} className={css({ hideFrom: "xl", display: "grid", placeItems: "center", w: "10", h: "10", rounded: "full", cursor: "pointer", boxShadow: "inset 0 0 0 1px var(--colors-site-border)" })}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M4 7h16M4 12h16M4 17h10" />
              </svg>
            </button>
          </div>
        </div>
        {sheet && <DashSheet items={items} reserve={reserve} onClose={() => setSheet(false)} />}
      </header>
    </>
  );
}

const typeLabel: Record<string, string> = { DELIVERY: "Delivery", PICKUP: "Pickup", DINE_IN: "Dine in", DRIVE_THROUGH: "Drive through" };

/** Mobile navigation: a bottom sheet with big tappable rows. */
function DashSheet({ items, reserve, onClose }: { items: NavItem[]; reserve: NavItem | null; onClose: () => void }) {
  const { site, portalRef } = useSite();
  const links = useSiteLinks();
  const contact = sectionFor(site, "contact");
  if (!portalRef?.current) return null;
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Navigation" className={css({ position: "fixed", inset: "0", zIndex: "45", display: "flex", flexDir: "column", justifyContent: "flex-end" })}>
      <button type="button" aria-label="Close navigation" onClick={onClose} className={css({ position: "absolute", inset: "0", bg: "rgb(0 0 0 / .45)", animation: "fadeIn .25s ease", cursor: "default" })} />
      <div className={css({ position: "relative", bg: "site.surface", color: "site.text", roundedTop: "24px", px: "5", pt: "3", pb: "8", maxH: "88dvh", overflowY: "auto", animation: "sheetUp .35s cubic-bezier(.2,.7,.2,1)", _motionOff: { animation: "none" } })}>
        <div aria-hidden className={css({ w: "10", h: "1", rounded: "full", bg: "site.border", mx: "auto", mb: "4" })} />
        <div className={css({ display: "flex", alignItems: "center", justifyContent: "space-between", mb: "3" })}>
          <span className={css(headingStyle, { fontSize: "xl", truncate: true })}>{site.name}</span>
          <div className={css({ display: "flex", gap: "2" })}>
            <SchemeToggle className={css({ boxShadow: "inset 0 0 0 1px var(--colors-site-border)!" })} />
            <button type="button" autoFocus onClick={onClose} aria-label="Close navigation" className={css({ display: "grid", placeItems: "center", w: "10", h: "10", rounded: "full", cursor: "pointer", bg: "site.bg" })}>
              <CloseIcon size={18} />
            </button>
          </div>
        </div>
        <a href={links.menu} onClick={onClose} className={css({ display: "flex", alignItems: "center", gap: "2.5", h: "12", px: "4", mb: "3", rounded: "full", bg: "site.bg", color: "site.muted", fontSize: "sm" })}>
          <SearchIcon size={16} /> Search the menu
        </a>
        <nav aria-label="Main" className={css({ display: "grid" })}>
          {[{ id: "home", label: "Home", href: links.home, current: false }, ...items].map((l) => (
            <a key={l.id} href={l.href} onClick={onClose} aria-current={l.current ? "page" : undefined} className={css({ display: "flex", alignItems: "center", justifyContent: "space-between", py: "3.5", fontSize: "lg", fontWeight: "600", borderBottomWidth: "1px", borderColor: "site.border", "&[aria-current=page]": { color: "site.primary" } })}>
              {l.label}
              <span aria-hidden className={css({ color: "site.muted" })}>›</span>
            </a>
          ))}
        </nav>
        <div className={css({ display: "grid", gap: "2", mt: "5" })}>
          {reserve && (
            <a href={reserve.href} onClick={onClose} className={primaryBtn}>
              {reserve.label}
            </a>
          )}
          {contact?.phone && (
            <a href={telHref(contact.phone)} className={ghostBtn}>
              <PhoneIcon size={15} /> Call {contact.phone}
            </a>
          )}
        </div>
      </div>
    </div>,
    portalRef.current,
  );
}

/* ================================================================== footer */

export function DashFooter() {
  const { site } = useSite();
  const links = useSiteLinks();
  const { items, reserve } = useNavigation();
  const contact = sectionFor(site, "contact");
  const ordering = orderingOn(site);
  const head = css({ fontSize: "sm", fontWeight: "700", mb: "3", color: "site.text" });
  const muted = css({ fontSize: "sm", color: "site.muted", lineHeight: "1.7" });
  return (
    <footer className={css({ bg: "site.surface", color: "site.text", borderTopWidth: "1px", borderColor: "site.border", px: { base: "4", md: "8" }, pt: { base: "12", md: "16" }, pb: { base: "28", md: "10" } })}>
      <div className={inner}>
        {ordering && (
          <div className={css({ display: "flex", flexDir: { base: "column", md: "row" }, alignItems: { md: "center" }, justifyContent: "space-between", gap: "5", p: { base: "6", md: "8" }, mb: { base: "10", md: "14" }, rounded: "24px", bg: "site.primary", color: "site.onPrimary" })}>
            <div>
              <p className={css(headingStyle, { fontSize: { base: "2xl", md: "3xl" } })}>Ready when you are</p>
              <p className={css({ opacity: 0.85, mt: "1.5", fontSize: "sm" })}>Order online in a minute, for delivery or pickup. Pay the way you like.</p>
            </div>
            <a href={links.menu} className={cx(roundBtn, css({ bg: "site.onPrimary", color: "site.primary", px: "7", h: "12", fontSize: "sm", alignSelf: { base: "flex-start", md: "auto" } }))}>
              Start your order
            </a>
          </div>
        )}
        <div className={css({ display: "grid", gap: "10", gridTemplateColumns: { base: "1fr", sm: "repeat(2, 1fr)", lg: "1.4fr 1fr 1fr 1fr" } })}>
          <div>
            <a href={links.home} className={css({ display: "inline-flex" })}>
              <BrandMark where="footer" logoClass={css({ h: "12", maxW: "44" })} name={<span className={css(headingStyle, { fontSize: "2xl" })}>{site.name}</span>} />
            </a>
            {(site.footer.note || site.tagline) && <p className={cx(muted, css({ mt: "3", maxW: "34ch" }))}>{site.footer.note || site.tagline}</p>}
            <SocialLinks social={site.social} className={css({ mt: "5", color: "site.muted" })} />
          </div>
          <div>
            <p className={head}>Explore</p>
            <ul className={css({ display: "grid", gap: "1.5" })}>
              {[{ id: "home", label: "Home", href: links.home }, ...items, ...(reserve ? [reserve] : [])].map((l) => (
                <li key={l.id}>
                  <a href={l.href} className={cx(muted, css({ _hover: { color: "site.primary" } }))}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className={head}>Visit or call</p>
            {contact?.address && <p className={cx(muted, css({ whiteSpace: "pre-line" }))}>{contact.address}</p>}
            {contact?.phone && (
              <a href={telHref(contact.phone)} className={cx(muted, css({ display: "block", mt: "2", fontWeight: "600", color: "site.text", _hover: { color: "site.primary" } }))}>
                {contact.phone}
              </a>
            )}
            {contact?.email && (
              <a href={`mailto:${contact.email}`} className={cx(muted, css({ display: "block", _hover: { color: "site.primary" } }))}>
                {contact.email}
              </a>
            )}
          </div>
          <div>
            <p className={head}>Opening hours</p>
            <ul className={css({ display: "grid", gap: "1.5" })}>
              {contact?.hours.map((h, i) => (
                <li key={i} className={muted}>
                  <span className={css({ color: "site.text", fontWeight: "500" })}>{h.days}</span>
                  <br />
                  {h.time}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className={css({ mt: { base: "10", md: "14" }, pt: "6", borderTopWidth: "1px", borderColor: "site.border", display: "flex", flexDir: { base: "column", md: "row" }, gap: "3", justifyContent: "space-between", alignItems: { md: "center" }, fontSize: "xs", color: "site.muted" })}>
          <span>
            © {new Date().getFullYear()} {site.name}
            {site.footer.legal ? ` · ${site.footer.legal}` : ""}
          </span>
          <span className={css({ display: "flex", gap: "5" })}>
            <span>Online ordering by Sahl</span>
            <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })} className={css({ cursor: "pointer", fontWeight: "600", color: "site.text", _hover: { color: "site.primary" } })}>
              Back to top ↑
            </button>
          </span>
        </div>
      </div>
    </footer>
  );
}

/* ==================================================================== hero */

/** Big friendly heading with the last word underlined, order types, real menu numbers, and a live dish card over a round plate photo. */
export function DashHero({ section }: { section: SectionOf<"hero"> }) {
  const { site, store, menu } = useSite();
  const links = useSiteLinks();
  const ordering = useOrdering();
  const contact = sectionFor(site, "contact");
  const today = useTodaysHours(contact);
  const { open, quickAdd, dialog } = useDishActions();
  const [type, setType] = useState(store.orderTypes[0] ?? "DELIVERY");
  const dishes = menu.reduce((n, c) => n + c.itemsData.length, 0);
  const featured = mixedPicks(menu, 1)[0];
  const words = section.heading.trim().split(/\s+/);
  const last = words.pop() ?? "";
  const hasAbout = site.sections.some((s) => s.type === "about" && s.visible);

  return (
    <section id={section.id} className={css({ px: { base: "4", md: "8" }, pt: { base: "8", md: "14" }, pb: { base: "12", md: "20" }, overflow: "hidden" })}>
      <div className={cx(inner, css({ display: "grid", gap: { base: "10", lg: "12" }, gridTemplateColumns: { base: "1fr", lg: "1.05fr 1fr" }, alignItems: "center" }))}>
        <div>
          {section.eyebrow && (
            <p data-reveal className={pill}>
              <span aria-hidden className={css({ w: "1.5", h: "1.5", rounded: "full", bg: "currentColor" })} />
              {section.eyebrow}
            </p>
          )}
          <h1 data-reveal className={css(headingStyle, { fontSize: "clamp(2.5rem, 5.6vw, 4.6rem)", mt: "4", color: "site.text" })}>
            {words.join(" ")}{" "}
            <span className={css({ position: "relative", display: "inline-block", color: "site.primary", whiteSpace: "nowrap" })}>
              {last}
              <svg aria-hidden viewBox="0 0 200 16" preserveAspectRatio="none" className={css({ position: "absolute", left: "0", right: "0", bottom: "-0.12em", w: "full", h: "0.28em", color: "site.accent" })}>
                <path d="M3 11C50 4 120 3 197 8" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeDasharray="220" strokeDashoffset="0" className={css({ _motionRich: { strokeDashoffset: "220", animation: "draw 1s .4s cubic-bezier(.2,.7,.2,1) forwards" } })} />
              </svg>
            </span>
          </h1>
          {section.subheading && (
            <p data-reveal className={css({ color: "site.muted", fontSize: { base: "md", md: "lg" }, lineHeight: "1.65", mt: "5", maxW: "50ch" })}>
              {section.subheading}
            </p>
          )}

          {/* Order card */}
          <div data-reveal className={cx(softCard, css({ mt: "8", p: "2", display: "flex", flexDir: { base: "column", sm: "row" }, gap: "2", maxW: "36rem" }))}>
            {ordering && store.orderTypes.length > 1 && (
              <div role="radiogroup" aria-label="How would you like your order?" className={css({ display: "flex", gap: "1", p: "1", rounded: "full", bg: "site.bg", flex: "1" })}>
                {store.orderTypes.slice(0, 3).map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="radio"
                    aria-checked={type === t}
                    onClick={() => setType(t)}
                    className={css({ flex: "1", h: "10", px: "3", rounded: "full", fontSize: "sm", fontWeight: "600", cursor: "pointer", color: "site.muted", whiteSpace: "nowrap", transition: "background .2s, color .2s", "&[aria-checked=true]": { bg: "site.surface", color: "site.text", boxShadow: "0 1px 3px rgb(0 0 0 / .12)" } })}
                  >
                    {typeLabel[t]}
                  </button>
                ))}
              </div>
            )}
            <a href={links.menu} className={cx(primaryBtn, css({ flex: { sm: "none" } }))}>
              {section.ctaLabel || "Order now"}
            </a>
          </div>
          {section.secondaryCtaLabel && (
            <a data-reveal href={hasAbout ? links.page("about") : links.menu} className={css({ display: "inline-block", mt: "4", fontSize: "sm", fontWeight: "600", color: "site.text", textDecoration: "underline", textUnderlineOffset: "4px", textDecorationColor: "var(--colors-site-border)", _hover: { textDecorationColor: "var(--colors-site-primary)" } })}>
              {section.secondaryCtaLabel}
            </a>
          )}

          <dl data-reveal className={css({ display: "flex", flexWrap: "wrap", gap: { base: "5", md: "8" }, mt: "9" })}>
            {[
              { k: "Dishes", v: String(dishes) },
              { k: "Categories", v: String(menu.filter((c) => c.itemsData.length).length) },
              ...(today ? [{ k: "Open today", v: today }] : []),
            ].map((s) => (
              <div key={s.k}>
                <dt className={css({ fontSize: "xs", color: "site.muted" })}>{s.k}</dt>
                <dd className={css({ fontWeight: "700", fontSize: { base: "lg", md: "xl" }, color: "site.text", fontVariantNumeric: "tabular-nums" })}>{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div data-reveal className={css({ position: "relative", maxW: { base: "26rem", md: "32rem" }, w: "full", mx: "auto", aspectRatio: "1" })}>
          <div aria-hidden className={css({ position: "absolute", inset: "4%", rounded: "full", bg: "color-mix(in srgb, var(--colors-site-primary) 14%, var(--colors-site-bg))" })} />
          <div aria-hidden className={css({ position: "absolute", inset: "-2%", rounded: "full", borderWidth: "2px", borderStyle: "dashed", borderColor: "color-mix(in srgb, var(--colors-site-primary) 30%, transparent)", _motionRich: { animation: "spin 60s linear infinite" } })} />
          {section.image && (
            <div className={css({ position: "absolute", inset: "11%", rounded: "full", overflow: "hidden", boxShadow: "0 30px 60px -24px rgb(0 0 0 / .45)" })}>
              <img src={resized(section.image, 900, 900)} alt="" className={cx(coverImage, css({ _motionRich: { animation: "kenBurns 1.6s cubic-bezier(.2,.7,.2,1) both" } }))} />
            </div>
          )}
          {section.badgeText && (
            <p className={cx(softCard, css({ position: "absolute", top: { base: "2%", md: "6%" }, left: { base: "-2%", md: "-6%" }, display: "flex", alignItems: "center", gap: "2.5", px: "4", py: "3", fontSize: "sm", fontWeight: "700", boxShadow: "0 14px 30px -14px rgb(0 0 0 / .3)", _motionRich: { animation: "float 6s ease-in-out infinite" } }))}>
              <span aria-hidden className={css({ display: "grid", placeItems: "center", w: "8", h: "8", rounded: "full", bg: "site.accent", color: "site.text" })}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="13" r="8" />
                  <path d="M12 9v4l2.5 2.5M9 2h6" />
                </svg>
              </span>
              {section.badgeText}
            </p>
          )}
          {featured && (
            <div className={cx(softCard, css({ position: "absolute", bottom: { base: "0", md: "4%" }, right: { base: "-2%", md: "-4%" }, w: { base: "15rem", md: "17rem" }, p: "3", display: "flex", alignItems: "center", gap: "3", boxShadow: "0 20px 40px -18px rgb(0 0 0 / .35)" }))}>
              {featured.item.img_url && <img src={resized(featured.item.img_url, 160, 160)} alt="" className={css({ w: "14", h: "14", rounded: "14px", objectFit: "cover", flexShrink: 0 })} />}
              <div className={css({ minW: "0", flex: "1" })}>
                <p className={css({ fontSize: "10px", fontWeight: "700", color: "site.primary", textTransform: "uppercase", letterSpacing: "0.08em" })}>Popular</p>
                <p className={css({ fontWeight: "700", fontSize: "sm", truncate: true })}>{featured.item.title}</p>
                <p className={css({ fontSize: "sm", color: "site.muted" })}>{formatPrice(featured.item.price, store.currency)}</p>
              </div>
              <DishControl item={featured.item} look={dashControl} onAdd={() => quickAdd(featured.item, featured.categoryId)} onOpen={() => open(featured.item, featured.categoryId)} addLabel="" />
            </div>
          )}
        </div>
      </div>
      {dialog}
    </section>
  );
}

/* ==================================================================== menu */

const dashControl: DishControlLook = {
  add: css({ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "1", minW: "10", h: "10", px: "3", rounded: "full", bg: "site.primary", color: "site.onPrimary", fontSize: "sm", fontWeight: "700", cursor: "pointer", flexShrink: 0, transition: "transform .2s", _hover: { transform: "scale(1.06)" }, _active: { transform: "scale(.94)" } }),
  stepper: css({ display: "inline-flex", alignItems: "center", h: "10", rounded: "full", bg: "site.primary", color: "site.onPrimary", flexShrink: 0, animation: "popIn .25s cubic-bezier(.2,.7,.2,1)" }),
  btn: css({ display: "grid", placeItems: "center", w: "9", h: "10", cursor: "pointer", rounded: "full", _hover: { bg: "rgb(255 255 255 / .15)" } }),
  count: css({ minW: "5", textAlign: "center", fontWeight: "700", fontSize: "sm", fontVariantNumeric: "tabular-nums" }),
  soldOut: css({ fontSize: "xs", fontWeight: "600", color: "site.muted", px: "3", py: "1.5", rounded: "full", bg: "site.bg", whiteSpace: "nowrap" }),
};

/** Home teaser size, and categories shown as round photos before "+n more". */
const TEASER_DISHES = 8;
const RAIL_MAX = 14;

/**
 * Home: round category photos you can tap to filter (any number scroll
 * sideways; "All" mixes the best of every category), then dish cards.
 * Full menu: a sticky category sidebar on large screens, sticky chips
 * and search on smaller ones, every category as a card grid.
 */
export function DashMenu({ section, full = false }: { section: SectionOf<"menu">; full?: boolean }) {
  const { menu } = useSite();
  const links = useSiteLinks();
  const { open, quickAdd, dialog } = useDishActions();
  const [query, setQuery] = useState("");
  const { all, categories } = useSearchedMenu(full ? query : "");
  const [picked, setPicked] = useState<string>("all");

  if (!full) {
    const chosen = all.find((c) => c._id === picked);
    const dishes = chosen ? bestDishes(chosen, TEASER_DISHES).map((item) => ({ item, categoryId: chosen._id })) : mixedPicks(menu, TEASER_DISHES);
    const rail = all.slice(0, RAIL_MAX);
    const more = all.length - rail.length;
    const left = chosen ? chosen.itemsData.length - dishes.length : 0;
    return (
      <section id={section.id} className={wrap}>
        <div className={inner}>
          <SectionTitle
            eyebrow={section.eyebrow}
            heading={section.heading}
            action={
              <a href={links.menu} className={cx(ghostBtn, css({ hideBelow: "md", h: "10!" }))}>
                Full menu
              </a>
            }
          />
          <div role="tablist" aria-label="Categories" data-reveal className={css({ display: "flex", gap: { base: "3", md: "5" }, overflowX: "auto", scrollbarWidth: "none", mx: { base: "-4", md: "0" }, px: { base: "4", md: "0" }, pb: "2", mb: { base: "6", md: "8" }, scrollSnapType: "x proximity" })}>
            <CategoryBubble label="All" active={picked === "all"} onClick={() => setPicked("all")} />
            {rail.map((c) => (
              <CategoryBubble key={c._id} label={c.name} photo={categoryPhoto(c)} count={c.itemsData.length} active={picked === c._id} onClick={() => setPicked(c._id)} />
            ))}
            {more > 0 && (
              <a href={links.menu} className={css({ flexShrink: 0, display: "flex", flexDir: "column", alignItems: "center", gap: "2", w: { base: "4.5rem", md: "5.5rem" }, scrollSnapAlign: "start" })}>
                <span className={css({ display: "grid", placeItems: "center", w: { base: "16", md: "20" }, h: { base: "16", md: "20" }, rounded: "full", bg: "site.surface", boxShadow: "inset 0 0 0 1px var(--colors-site-border)", fontWeight: "700", color: "site.primary" })}>+{more}</span>
                <span className={css({ fontSize: "xs", fontWeight: "600", color: "site.muted" })}>More</span>
              </a>
            )}
          </div>
          <ul key={picked} className={dishGrid}>
            {dishes.map(({ item, categoryId }) => (
              <DishCard key={item._id} item={item} onOpen={() => open(item, categoryId)} onAdd={() => quickAdd(item, categoryId)} />
            ))}
          </ul>
          <div className={css({ display: "flex", flexDir: "column", alignItems: "center", gap: "2", mt: { base: "8", md: "10" } })}>
            {left > 0 && chosen && <p className={css({ fontSize: "sm", color: "site.muted" })}>{left} more in {chosen.name}</p>}
            <a href={links.menu} className={primaryBtn}>
              See the full menu
            </a>
          </div>
        </div>
        {dialog}
      </section>
    );
  }

  return (
    <section id="menu-all" className={css({ px: { base: "4", md: "8" }, pb: { base: "24", md: "28" } })}>
      <div className={cx(inner, css({ display: { base: "block", lg: "grid" }, gridTemplateColumns: { lg: "15rem minmax(0, 1fr)" }, gap: { lg: "10" }, alignItems: "start" }))}>
        <FullSidebar categories={categories} />
        <div className={css({ minW: "0" })}>
          <FullTopBar categories={categories} query={query} setQuery={setQuery} />
          {categories.length === 0 && <p className={css({ textAlign: "center", color: "site.muted", py: "16" })}>{query.trim() ? `Nothing matches “${query.trim()}”. Try another dish or ingredient.` : "The menu is on its way. Please check back soon."}</p>}
          {categories.map((c) => (
            <div key={c._id} id={`cat-${c._id}`} data-category={c._id} className={css({ mb: { base: "10", md: "14" }, scrollMarginTop: { base: "10rem", lg: "6.5rem" } })}>
              <h2 className={css(headingStyle, { fontSize: { base: "xl", md: "2xl" }, mb: "4", display: "flex", alignItems: "baseline", gap: "2.5" })}>
                {c.name}
                <span className={css({ fontFamily: "siteBody", fontSize: "sm", fontWeight: "500", color: "site.muted", letterSpacing: "0", textTransform: "none" })}>{c.itemsData.length} items</span>
              </h2>
              <ul className={dishGridFull}>
                {c.itemsData.map((item) => (
                  <DishCard key={item._id} item={item} onOpen={() => open(item, c._id)} onAdd={() => quickAdd(item, c._id)} />
                ))}
              </ul>
            </div>
          ))}
          {all.length > 0 && <p className={css({ textAlign: "center", fontSize: "sm", color: "site.muted" })}>{all.reduce((n, c) => n + c.itemsData.length, 0)} dishes in {all.length} categories</p>}
        </div>
      </div>
      {dialog}
    </section>
  );
}

const dishGrid = css({ display: "grid", gap: { base: "3", md: "5" }, gridTemplateColumns: { base: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" } });
const dishGridFull = css({ display: "grid", gap: { base: "3", md: "4" }, gridTemplateColumns: { base: "1fr", sm: "repeat(2, 1fr)", xl: "repeat(3, 1fr)" } });

function CategoryBubble({ label, photo, count, active, onClick }: { label: string; photo?: string; count?: number; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={css({
        position: "relative",
        flexShrink: 0,
        display: "flex",
        flexDir: "column",
        alignItems: "center",
        gap: "2",
        w: { base: "4.5rem", md: "5.5rem" },
        cursor: "pointer",
        scrollSnapAlign: "start",
        "& [data-ring]": { transition: "box-shadow .2s, transform .2s" },
        _hover: { "& [data-ring]": { transform: "translateY(-2px)" } },
        "&[aria-selected=true] [data-ring]": { boxShadow: "0 0 0 3px var(--colors-site-primary)" },
        "&[aria-selected=true] [data-label]": { color: "site.primary" },
      })}
    >
      <span data-ring className={css({ display: "grid", placeItems: "center", w: { base: "16", md: "20" }, h: { base: "16", md: "20" }, rounded: "full", overflow: "hidden", bg: "site.surface", boxShadow: "0 0 0 1px var(--colors-site-border)", border: "3px solid var(--colors-site-bg)" })}>
        {photo ? (
          <img src={resized(photo, 200, 200)} alt="" loading="lazy" className={coverImage} />
        ) : (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className={css({ color: "site.primary" })} aria-hidden>
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        )}
      </span>
      <span data-label className={css({ fontSize: "xs", fontWeight: "600", color: "site.text", textAlign: "center", lineHeight: "1.25", lineClamp: "2", maxW: "full" })}>{label}</span>
      {count !== undefined && <span className={css({ srOnly: true })}>{count} dishes</span>}
    </button>
  );
}

/** One dish: photo on top (on phones, a compact row with the photo on the right). */
function DishCard({ item, onOpen, onAdd }: { item: SahlItem; onOpen: () => void; onAdd: () => void }) {
  const { store } = useSite();
  const options = optionsLine(item);
  return (
    <li data-reveal className={cx(softCard, css({ position: "relative", display: "flex", flexDir: { base: "row-reverse", sm: "column" }, overflow: "hidden", transition: "box-shadow .25s, transform .25s", _hover: { boxShadow: "0 18px 40px -22px rgb(0 0 0 / .35), 0 0 0 1px var(--colors-site-border)", transform: { sm: "translateY(-3px)" } }, opacity: item.available ? 1 : 0.6 }))}>
      {item.img_url ? (
        <div className={css({ position: "relative", flexShrink: 0, w: { base: "7.5rem", sm: "full" }, aspectRatio: { base: "1", sm: "4 / 3" }, overflow: "hidden", m: { base: "3", sm: "0" }, ml: { base: "0", sm: "0" }, rounded: { base: "14px", sm: "0" } })}>
          <img src={resized(item.img_url, 600, 450)} alt="" loading="lazy" className={coverImage} />
        </div>
      ) : (
        // No photo yet: a soft tile with the dish's first letter, so cards in a row stay even (larger screens only).
        <div aria-hidden className={css({ hideBelow: "sm", aspectRatio: "4 / 3", display: "grid", placeItems: "center", bg: "color-mix(in srgb, var(--colors-site-primary) 9%, var(--colors-site-surface))", color: "site.primary" })}>
          <span className={css(headingStyle, { fontSize: "5xl", opacity: 0.55 })}>{item.title.trim().charAt(0)}</span>
        </div>
      )}
      <div className={css({ display: "flex", flexDir: "column", flex: "1", minW: "0", p: { base: "4", sm: "4" }, gap: "1.5" })}>
        <div className={css({ display: "flex", alignItems: "center", gap: "2" })}>
          <FoodTypeMark type={item.food_type} />
          <button type="button" onClick={onOpen} className={css({ textAlign: "left", fontWeight: "700", fontSize: "md", lineHeight: "1.3", cursor: "pointer", _hover: { color: "site.primary" }, _after: { content: '""', position: "absolute", inset: "0" } })}>
            {item.title}
          </button>
        </div>
        {item.description && <p className={css({ fontSize: "sm", color: "site.muted", lineHeight: "1.5", lineClamp: "2" })}>{item.description}</p>}
        {options && <p className={css({ fontSize: "xs", color: "site.primary", fontWeight: "600", lineClamp: "1" })}>{options}</p>}
        <div className={css({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "3", mt: "auto", pt: "2", position: "relative", zIndex: "1" })}>
          <span className={css({ fontWeight: "800", fontSize: "md", fontVariantNumeric: "tabular-nums" })}>{formatPrice(item.price, store.currency)}</span>
          <DishControl item={item} look={dashControl} onAdd={onAdd} onOpen={onOpen} />
        </div>
      </div>
    </li>
  );
}

function FullSidebar({ categories }: { categories: SahlCategory[] }) {
  const current = useCategoryInView(categories.map((c) => c._id));
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>("[data-current=true]");
    const box = ref.current;
    if (el && box) box.scrollTo({ top: el.offsetTop - box.clientHeight / 2, behavior: "smooth" });
  }, [current]);
  return (
    <aside className={css({ hideBelow: "lg", position: "sticky", top: "calc(var(--menu-sticky-top, 4.5rem) + 1.5rem)", alignSelf: "start", pt: "2" })}>
      <p className={css({ fontSize: "xs", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.08em", color: "site.muted", mb: "3", px: "3" })}>Categories</p>
      <nav ref={ref} aria-label="Menu categories" className={css({ display: "grid", gap: "0.5", maxH: "calc(100dvh - var(--menu-sticky-top, 4.5rem) - 7rem)", overflowY: "auto", scrollbarWidth: "thin", pr: "1" })}>
        {categories.map((c) => (
          <a
            key={c._id}
            href={`#cat-${c._id}`}
            data-current={current === c._id}
            className={css({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "3", px: "3", py: "2.5", rounded: "12px", fontSize: "sm", fontWeight: "500", color: "site.muted", transition: "background .2s, color .2s", _hover: { color: "site.text", bg: "site.surface" }, _current: { bg: "color-mix(in srgb, var(--colors-site-primary) 12%, transparent)", color: "site.primary", fontWeight: "700" } })}
          >
            <span className={css({ lineClamp: "2" })}>{c.name}</span>
            <span className={css({ fontSize: "xs", opacity: 0.7, fontVariantNumeric: "tabular-nums" })}>{c.itemsData.length}</span>
          </a>
        ))}
      </nav>
    </aside>
  );
}

function FullTopBar({ categories, query, setQuery }: { categories: SahlCategory[]; query: string; setQuery: (q: string) => void }) {
  const current = useCategoryInView(categories.map((c) => c._id));
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const box = ref.current;
    const el = box?.querySelector<HTMLElement>("[data-current=true]");
    if (box && el) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.offsetWidth / 2, behavior: "smooth" });
  }, [current]);
  return (
    <div className={css({ position: "sticky", top: "var(--menu-sticky-top, 4.5rem)", zIndex: "20", bg: "site.bg", mx: { base: "-4", md: "0" }, px: { base: "4", md: "0" }, pt: "3", pb: "3", mb: "4", display: "grid", gap: "3" })}>
      <label className={css({ position: "relative", display: "block" })}>
        <span className={css({ srOnly: true })}>Search the menu</span>
        <span className={css({ position: "absolute", left: "4", top: "50%", transform: "translateY(-50%)", color: "site.muted", pointerEvents: "none" })}>
          <SearchIcon size={17} />
        </span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search dishes, like “paneer” or “spicy”"
          className={css({ w: "full", h: "12", pl: "11", pr: "4", rounded: "full", bg: "site.surface", color: "site.text", fontSize: "sm", boxShadow: "inset 0 0 0 1px var(--colors-site-border)", _placeholder: { color: "site.muted" }, _focusVisible: { outline: "none", boxShadow: "inset 0 0 0 2px var(--colors-site-primary)" } })}
        />
      </label>
      <nav ref={ref} aria-label="Menu categories" className={css({ hideFrom: "lg", display: "flex", gap: "2", overflowX: "auto", scrollbarWidth: "none" })}>
        {categories.map((c) => (
          <a key={c._id} href={`#cat-${c._id}`} data-current={current === c._id} className={css({ flexShrink: 0, px: "4", h: "9", display: "inline-flex", alignItems: "center", rounded: "full", fontSize: "sm", fontWeight: "600", bg: "site.surface", color: "site.muted", boxShadow: "inset 0 0 0 1px var(--colors-site-border)", whiteSpace: "nowrap", _current: { bg: "site.primary", color: "site.onPrimary", boxShadow: "none" } })}>
            {c.name}
          </a>
        ))}
      </nav>
    </div>
  );
}

/* ============================================================== highlights */

/** "How it works": numbered cards joined by a dashed line. */
export function DashHighlights({ section }: { section: SectionOf<"highlights"> }) {
  if (!section.items.length) return null;
  return (
    <section id={section.id} className={wrap}>
      <div className={inner}>
        <ol className={css({ position: "relative", display: "grid", gap: { base: "4", md: "5" }, gridTemplateColumns: { base: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(var(--n), 1fr)" } })} style={{ "--n": section.items.length } as React.CSSProperties}>
          {section.items.map((it, i) => (
            <li key={i} data-reveal className={cx(softCard, css({ position: "relative", p: { base: "5", md: "6" }, display: "flex", gap: "4", alignItems: "flex-start" }))} style={{ transitionDelay: `${i * 80}ms` }}>
              <span aria-hidden className={css({ display: "grid", placeItems: "center", w: "11", h: "11", rounded: "14px", flexShrink: 0, fontWeight: "800", bg: i % 2 ? "color-mix(in srgb, var(--colors-site-accent) 28%, transparent)" : "color-mix(in srgb, var(--colors-site-primary) 14%, transparent)", color: i % 2 ? "site.text" : "site.primary" })}>
                {i + 1}
              </span>
              <div>
                <p className={css({ fontWeight: "700", fontSize: "md" })}>{it.title}</p>
                <p className={css({ fontSize: "sm", color: "site.muted", mt: "1", lineHeight: "1.55" })}>{it.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ================================================================== offers */

const offerTones = [
  css({ bg: "site.primary", color: "site.onPrimary" }),
  css({ bg: "site.accent", color: "#1a1a1a" }),
  css({ bg: "site.text", color: "site.bg" }),
];

/** Deal cards in bold colours, a round photo, and the code with a copy button. Swipe on phones. */
export function DashOffers({ section }: { section: SectionOf<"offers"> }) {
  const links = useSiteLinks();
  const ordering = useOrdering();
  const [copied, setCopied] = useState<number | null>(null);
  if (!section.items.length) return null;
  const copy = (code: string, i: number) => {
    navigator.clipboard?.writeText(code).then(() => {
      setCopied(i);
      setTimeout(() => setCopied(null), 1600);
    });
  };
  return (
    <section id={section.id} className={wrap}>
      <div className={inner}>
        <SectionTitle heading={section.heading} />
        <ul className={css({ display: "grid", gridAutoFlow: { base: "column", lg: "row" }, gridAutoColumns: { base: "85%", sm: "60%", lg: "auto" }, gridTemplateColumns: { lg: "repeat(3, 1fr)" }, gap: { base: "3", md: "5" }, overflowX: { base: "auto", lg: "visible" }, scrollSnapType: "x mandatory", scrollbarWidth: "none", mx: { base: "-4", md: "0" }, px: { base: "4", md: "0" } })}>
          {section.items.map((o, i) => (
            <li key={i} data-reveal className={cx(offerTones[i % 3], css({ position: "relative", overflow: "hidden", rounded: "24px", p: { base: "6", md: "7" }, minH: "14rem", display: "flex", flexDir: "column", scrollSnapAlign: "start" }))}>
              {o.image && <img src={resized(o.image, 300, 300)} alt="" loading="lazy" className={css({ position: "absolute", right: "-10", bottom: "-10", w: "40", h: "40", rounded: "full", objectFit: "cover", border: "6px solid rgb(255 255 255 / .25)" })} />}
              <p className={css(headingStyle, { fontSize: { base: "2xl", md: "3xl" }, maxW: "14ch", position: "relative" })}>{o.title}</p>
              <p className={css({ fontSize: "sm", opacity: 0.85, mt: "2", maxW: "30ch", position: "relative" })}>{o.description}</p>
              <div className={css({ mt: "auto", pt: "5", display: "flex", flexWrap: "wrap", gap: "2", position: "relative" })}>
                {o.code && (
                  <button type="button" onClick={() => copy(o.code, i)} className={css({ display: "inline-flex", alignItems: "center", gap: "2", h: "10", px: "4", rounded: "full", bg: "rgb(255 255 255 / .92)", color: "#111", fontSize: "sm", fontWeight: "700", cursor: "pointer", border: "1.5px dashed rgb(0 0 0 / .3)" })} aria-label={`Copy code ${o.code}`}>
                    {copied === i ? <CheckIcon size={15} /> : null}
                    {copied === i ? "Copied" : o.code}
                  </button>
                )}
                <a href={links.menu} className={css({ display: "inline-flex", alignItems: "center", h: "10", px: "4", rounded: "full", fontSize: "sm", fontWeight: "700", boxShadow: "inset 0 0 0 1.5px currentColor" })}>
                  {ordering ? "Order now" : "See the menu"}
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

/** Rounded photo with a small "since" card, and the story beside it. */
export function DashAbout({ section }: { section: SectionOf<"about"> }) {
  return (
    <section id={section.id} className={wrap}>
      <div className={cx(inner, css({ display: "grid", gap: { base: "8", lg: "16" }, gridTemplateColumns: { base: "1fr", lg: "1fr 1fr" }, alignItems: "center" }))}>
        {section.image && (
          <div data-reveal className={css({ position: "relative" })}>
            <div className={css({ aspectRatio: "5 / 4", rounded: "28px", overflow: "hidden" })}>
              <img src={resized(section.image, 1000)} alt="" loading="lazy" className={coverImage} />
            </div>
            {section.image2 && (
              <div className={css({ hideBelow: "md", position: "absolute", right: "-6", bottom: "-8", w: "40%", aspectRatio: "1", rounded: "24px", overflow: "hidden", border: "6px solid var(--colors-site-bg)" })}>
                <img src={resized(section.image2, 500, 500)} alt="" loading="lazy" className={coverImage} />
              </div>
            )}
            {section.badge && <p className={cx(softCard, css({ position: "absolute", left: "4", top: "4", px: "4", py: "2.5", fontWeight: "800", fontSize: "sm", color: "site.primary" }))}>{section.badge}</p>}
          </div>
        )}
        <div data-reveal>
          {section.eyebrow && <p className={pill}>{section.eyebrow}</p>}
          <h2 className={css(headingStyle, { fontSize: "clamp(1.9rem, 3.6vw, 2.9rem)", mt: "4" })}>{section.heading}</h2>
          {section.body.split(/\n\n+/).map((p, i) => (
            <p key={i} className={css({ color: "site.muted", lineHeight: "1.75", mt: "4", fontSize: { base: "md", md: "lg" } })}>
              {p}
            </p>
          ))}
          {section.signature && <p className={css({ mt: "6", fontWeight: "700" })}>— {section.signature}</p>}
        </div>
      </div>
    </section>
  );
}

/* ================================================================= reviews */

/** Review cards with initials and stars. Home: a row that swipes; Reviews page: a grid. */
export function DashReviews({ section, grid = false }: { section: SectionOf<"testimonials">; grid?: boolean }) {
  const ref = useRef<HTMLUListElement>(null);
  if (!section.items.length) return null;
  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * (ref.current.clientWidth * 0.8), behavior: "smooth" });
  const arrow = css({ display: "grid", placeItems: "center", w: "10", h: "10", rounded: "full", cursor: "pointer", bg: "site.surface", boxShadow: "inset 0 0 0 1px var(--colors-site-border)", _hover: { boxShadow: "inset 0 0 0 1.5px var(--colors-site-text)" } });
  return (
    <section id={section.id} className={wrap}>
      <div className={inner}>
        <SectionTitle
          heading={section.heading}
          action={
            !grid && section.items.length > 3 ? (
              <div className={css({ hideBelow: "md", display: "flex", gap: "2" })}>
                <button type="button" onClick={() => scroll(-1)} aria-label="Previous reviews" className={arrow}>
                  ←
                </button>
                <button type="button" onClick={() => scroll(1)} aria-label="More reviews" className={arrow}>
                  →
                </button>
              </div>
            ) : undefined
          }
        />
        <ul ref={ref} className={grid ? css({ display: "grid", gap: "4", gridTemplateColumns: { base: "1fr", md: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" } }) : css({ display: "grid", gridAutoFlow: "column", gridAutoColumns: { base: "85%", sm: "48%", lg: "calc((100% - 2.5rem) / 3)" }, gap: { base: "3", md: "5" }, overflowX: "auto", scrollSnapType: "x mandatory", scrollbarWidth: "none", mx: { base: "-4", md: "0" }, px: { base: "4", md: "0" }, pb: "1" })}>
          {section.items.map((r, i) => (
            <li key={i} data-reveal className={cx(softCard, css({ p: { base: "5", md: "6" }, display: "flex", flexDir: "column", gap: "4", scrollSnapAlign: "start" }))}>
              <span aria-label="5 stars" className={css({ color: "site.accent", letterSpacing: "0.1em" })}>★★★★★</span>
              <p className={css({ lineHeight: "1.65", flex: "1" })}>“{r.quote}”</p>
              <p className={css({ display: "flex", alignItems: "center", gap: "3", fontWeight: "700", fontSize: "sm" })}>
                <span aria-hidden className={css({ display: "grid", placeItems: "center", w: "9", h: "9", rounded: "full", bg: "color-mix(in srgb, var(--colors-site-primary) 14%, transparent)", color: "site.primary", fontSize: "xs" })}>
                  {initials(r.author)}
                </span>
                {r.author}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ================================================================= gallery */

/** Even rounded squares; the first one is wide on large screens. */
export function DashGallery({ section }: { section: SectionOf<"gallery"> }) {
  const photos = section.images.filter((i) => i.src);
  if (!photos.length) return null;
  return (
    <section id={section.id} className={wrap}>
      <div className={inner}>
        <SectionTitle heading={section.heading} />
        <ul className={css({ display: "grid", gap: { base: "2", md: "4" }, gridTemplateColumns: { base: "repeat(2, 1fr)", md: "repeat(4, 1fr)" } })}>
          {photos.map((p, i) => (
            <li key={i} data-reveal className={cx(css({ rounded: "20px", overflow: "hidden", aspectRatio: "1", "& img": { transition: "transform .6s cubic-bezier(.2,.7,.2,1)" }, _hover: { "& img": { transform: "scale(1.05)" } } }), i === 0 && photos.length > 4 ? css({ gridColumn: { md: "span 2" }, aspectRatio: { md: "2 / 1" } }) : undefined)}>
              <img src={resized(p.src, 700)} alt={p.alt} loading="lazy" className={coverImage} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ===================================================================== cta */

/** A big rounded brand panel. With table booking on, the booking form sits on a white card inside it. */
export function DashCta({ section }: { section: SectionOf<"cta"> }) {
  const { site } = useSite();
  const links = useSiteLinks();
  const ordering = useOrdering();
  const contact = sectionFor(site, "contact");
  const booking = isPageOn(site, "reserve");
  return (
    <section id={section.id} className={wrap}>
      <div className={cx(inner, css({ position: "relative", overflow: "hidden", rounded: "32px", bg: "site.primary", color: "site.onPrimary", p: { base: "7", md: "12" }, display: "grid", gap: { base: "8", lg: "12" }, gridTemplateColumns: { base: "1fr", lg: "1fr 1fr" }, alignItems: "center" }))}>
        <div aria-hidden className={css({ position: "absolute", inset: "0", opacity: 0.14, backgroundImage: "radial-gradient(currentColor 1.2px, transparent 1.2px)", backgroundSize: "18px 18px", maskImage: "linear-gradient(120deg, black, transparent 70%)" })} />
        <div data-reveal className={css({ position: "relative" })}>
          <h2 className={css(headingStyle, { fontSize: "clamp(2rem, 4vw, 3.2rem)" })}>{section.heading}</h2>
          {section.text && <p className={css({ mt: "4", opacity: 0.9, lineHeight: "1.65", maxW: "44ch" })}>{section.text}</p>}
          <div className={css({ display: "flex", flexWrap: "wrap", gap: "3", mt: "7" })}>
            {ordering && (
              <a href={links.menu} className={cx(roundBtn, css({ bg: "site.onPrimary", color: "site.primary", px: "7", h: "12", fontSize: "sm" }))}>
                {section.ctaLabel || "Order now"}
              </a>
            )}
            {contact?.phone && (
              <a href={telHref(contact.phone)} className={cx(roundBtn, css({ px: "6", h: "12", fontSize: "sm", boxShadow: "inset 0 0 0 1.5px currentColor" }))}>
                <PhoneIcon size={15} /> Call us
              </a>
            )}
            {!ordering && !contact?.phone && (
              <a href={links.menu} className={cx(roundBtn, css({ bg: "site.onPrimary", color: "site.primary", px: "7", h: "12", fontSize: "sm" }))}>
                See the menu
              </a>
            )}
          </div>
        </div>
        {booking ? (
          <div id="book" data-reveal className={css({ position: "relative", bg: "site.surface", color: "site.text", rounded: "24px", p: { base: "5", md: "7" }, boxShadow: "0 30px 60px -30px rgb(0 0 0 / .5)" })}>
            <ReservationForm />
          </div>
        ) : (
          section.image && (
            <div data-reveal className={css({ position: "relative", justifySelf: "center", w: "full", maxW: "22rem", aspectRatio: "1", rounded: "full", overflow: "hidden", border: "8px solid rgb(255 255 255 / .2)" })}>
              <img src={resized(section.image, 700, 700)} alt="" loading="lazy" className={coverImage} />
            </div>
          )
        )}
      </div>
    </section>
  );
}

/* ================================================================= contact */

/** Three info cards (visit, call, hours) and a rounded map. */
export function DashContact({ section }: { section: SectionOf<"contact"> }) {
  const { site } = useSite();
  const today = useTodaysHours(section);
  const maps = mapLinks(site.name, section.address);
  const cardCls = cx(softCard, css({ p: { base: "5", md: "6" }, display: "flex", flexDir: "column", gap: "2" }));
  const label = css({ fontSize: "xs", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.08em", color: "site.primary" });
  return (
    <section id={section.id} className={wrap}>
      <div className={inner}>
        <SectionTitle heading={section.heading} />
        <div className={css({ display: "grid", gap: { base: "3", md: "5" }, gridTemplateColumns: { base: "1fr", md: "repeat(3, 1fr)" } })}>
          <div data-reveal className={cardCls}>
            <p className={label}>Visit</p>
            <p className={css({ whiteSpace: "pre-line", fontWeight: "600", lineHeight: "1.5" })}>{section.address}</p>
            {section.address && (
              <a href={maps.directions} target="_blank" rel="noreferrer" className={css({ mt: "auto", pt: "2", fontSize: "sm", fontWeight: "700", color: "site.primary" })}>
                Get directions →
              </a>
            )}
          </div>
          <div data-reveal className={cardCls}>
            <p className={label}>Call or message</p>
            {section.phone && (
              <a href={telHref(section.phone)} className={css({ fontWeight: "700", fontSize: "lg", _hover: { color: "site.primary" } })}>
                {section.phone}
              </a>
            )}
            {section.email && (
              <a href={`mailto:${section.email}`} className={css({ fontSize: "sm", color: "site.muted", _hover: { color: "site.primary" } })}>
                {section.email}
              </a>
            )}
            <div className={css({ display: "flex", flexWrap: "wrap", gap: "2", mt: "auto", pt: "2" })}>
              {section.whatsapp && (
                <a href={waHref(section.whatsapp)} target="_blank" rel="noreferrer" className={cx(primaryBtn, css({ h: "10!", px: "4!" }))}>
                  WhatsApp
                </a>
              )}
              <SocialLinks social={site.social} className={css({ color: "site.muted" })} />
            </div>
          </div>
          <div data-reveal className={cardCls}>
            <p className={label}>Opening hours</p>
            <ul className={css({ display: "grid", gap: "1.5" })}>
              {section.hours.map((h, i) => (
                <li key={i} className={css({ display: "flex", justifyContent: "space-between", gap: "4", fontSize: "sm" })}>
                  <span className={css({ color: "site.muted" })}>{h.days}</span>
                  <span className={css({ fontWeight: "600", textAlign: "right" })}>{h.time}</span>
                </li>
              ))}
            </ul>
            {today && <p className={cx(pill, css({ mt: "auto", alignSelf: "flex-start" }))}>Today · {today}</p>}
          </div>
        </div>
        {section.showMap !== false && section.address && (
          <div data-reveal className={css({ mt: { base: "3", md: "5" }, rounded: "24px", overflow: "hidden", h: { base: "64", md: "96" }, boxShadow: "0 0 0 1px var(--colors-site-border)" })}>
            <iframe title={`Map of ${site.name}`} src={maps.embed} loading="lazy" className={css({ w: "full", h: "full", border: "0" })} />
          </div>
        )}
      </div>
    </section>
  );
}

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { css, cx } from "styled-system/css";
import { CartButton } from "~/features/cart/CartDrawer";
import { sectionFor } from "~/lib/site/pages";
import { BrandMark } from "../Brand";
import { SchemeToggle } from "../SchemeToggle";
import { useNavigation, useSite, useSiteLinks } from "../context";
import { CloseIcon } from "../icons";
import { headingStyle, siteButton } from "../ui";
import { smallCaps, toRoman } from "./Editorial";

/**
 * Centred header (the editorial look): the name in the middle of a top row,
 * hours and phone on the left, booking, light/dark and cart on the right,
 * and the links on a ruled row underneath. On phones: menu button, name,
 * cart, and a full-screen menu of large serif links.
 *
 * Overlay works as on the bar header: transparent and white over a hero
 * photo until the page scrolls.
 */
export function CenteredHeader({ solid = false }: { solid?: boolean }) {
  const { site, portalRef } = useSite();
  const links = useSiteLinks();
  const { items, reserve } = useNavigation();
  const [scrolled, setScrolled] = useState(false);
  const [sheet, setSheet] = useState(false);
  const hero = site.sections.find((s) => s.type === "hero" && s.visible);
  // The editorial hero has no photo behind the header, so it always sits on a solid header.
  const overlay = !solid && site.layout.header === "overlay" && !(hero?.type === "hero" && hero.variant === "editorial");
  const contact = sectionFor(site, "contact");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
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

  const name = (
    <BrandMark
      where="header"
      logoClass={css({ h: { base: "9", lg: "14" }, maxW: { base: "40", lg: "56" } })}
      name={
    <span className={css({ display: "flex", flexDir: "column", alignItems: "center" })}>
      <span className={css(headingStyle, { fontSize: { base: "xl", lg: "3xl" }, lineHeight: "1", letterSpacing: "0.04em", truncate: true, maxW: { base: "48", sm: "none" } })}>{site.name}</span>
      {site.tagline && <span className={css(smallCaps, { fontSize: "9px", letterSpacing: "0.38em", opacity: 0.7, mt: "1.5", hideBelow: "lg" })}>{site.tagline}</span>}
    </span>
      }
    />
  );

  const navLink = css(smallCaps, {
    position: "relative",
    opacity: 0.8,
    py: "1",
    whiteSpace: "nowrap",
    transition: "opacity .25s",
    _hover: { opacity: 1 },
    "&[aria-current=page]": { opacity: 1 },
    _after: { content: '""', position: "absolute", left: "50%", bottom: "-3px", w: "1", h: "1", rounded: "full", bg: "site.accent", transform: "translateX(-50%) scale(0)", transition: "transform .3s" },
    "&:hover::after, &[aria-current=page]::after": { transform: "translateX(-50%) scale(1)" },
  });

  return (
    <header
      data-overlay={overlay}
      data-scrolled={scrolled}
      className={css({
        position: "sticky",
        top: "0",
        zIndex: "30",
        color: "site.text",
        bg: "color-mix(in srgb, var(--colors-site-bg) 92%, transparent)",
        backdropFilter: "saturate(1.4) blur(14px)",
        transition: "background .4s, color .4s, box-shadow .4s",
        boxShadow: "0 1px 0 var(--colors-site-border)",
        "&[data-overlay=true]": { mb: { base: "-4.5rem", lg: "-7.75rem" }, bg: "transparent", backdropFilter: "none", color: "white", boxShadow: "0 1px 0 rgba(255,255,255,.18)" },
        "&[data-overlay=true][data-scrolled=true]": { bg: "color-mix(in srgb, var(--colors-site-bg) 92%, transparent)", backdropFilter: "saturate(1.4) blur(14px)", color: "site.text", boxShadow: "0 1px 0 var(--colors-site-border)" },
      })}
    >
      <div className={css({ maxW: "84rem", mx: "auto", px: { base: "4", md: "8" }, h: { base: "4.5rem", lg: "5rem" }, display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: "4" })}>
        <div className={css({ display: "flex", alignItems: "center", gap: "6", minW: "0" })}>
          <button
            type="button"
            onClick={() => setSheet(true)}
            aria-label="Open navigation"
            aria-expanded={sheet}
            className={css({ hideFrom: "lg", display: "flex", alignItems: "center", gap: "2.5", cursor: "pointer", py: "2" })}
          >
            <span aria-hidden className={css({ display: "grid", gap: "1.5", w: "6" })}>
              <span className={css({ h: "1px", bg: "currentColor" })} />
              <span className={css({ h: "1px", bg: "currentColor", w: "4" })} />
            </span>
            <span className={css(smallCaps, { hideBelow: "sm" })}>Menu</span>
          </button>
          {contact?.hours[0] && (
            <span className={css(smallCaps, { hideBelow: "lg", opacity: 0.7, truncate: true })}>
              {contact.hours[0].days} · {contact.hours[0].time}
            </span>
          )}
        </div>
        <a href={links.home} aria-label={site.name} className={css({ display: "flex", justifyContent: "center", minW: "0" })}>
          {name}
        </a>
        <div className={css({ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: { base: "1", sm: "3" } })}>
          {reserve && (
            <a href={reserve.href} aria-current={reserve.current ? "page" : undefined} className={css(smallCaps, { hideBelow: "lg", pb: "1", borderBottomWidth: "1px", borderColor: "site.accent", mr: "2", _hover: { color: "site.accent" } })}>
              {reserve.label}
            </a>
          )}
          <SchemeToggle className={css({ hideBelow: "sm" })} />
          <CartButton />
        </div>
      </div>
      <nav aria-label="Main" className={css({ hideBelow: "lg", h: "2.75rem", borderTopWidth: "1px", borderColor: "color-mix(in srgb, currentColor 14%, transparent)" })}>
        <ul className={css({ h: "full", display: "flex", justifyContent: "center", alignItems: "center", gap: "12" })}>
          {items.map((l) => (
            <li key={l.id}>
              <a href={l.href} aria-current={l.current ? "page" : undefined} className={navLink}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {sheet &&
        portalRef?.current &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Navigation"
            className={css({ position: "fixed", inset: "0", zIndex: "45", hideFrom: "lg", bg: "site.bg", color: "site.text", display: "flex", flexDir: "column", animation: "fadeIn .3s ease", _motionOff: { animation: "none" }, overflowY: "auto" })}
          >
            <div className={css({ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", h: "4.5rem", px: "4", borderBottomWidth: "1px", borderColor: "site.border" })}>
              <SchemeToggle />
              <span className={css(headingStyle, { fontSize: "xl", truncate: true, maxW: "48" })}>{site.name}</span>
              <button
                type="button"
                autoFocus
                onClick={() => setSheet(false)}
                aria-label="Close navigation"
                className={css({ justifySelf: "end", display: "grid", placeItems: "center", w: "10", h: "10", cursor: "pointer", boxShadow: "inset 0 0 0 1px var(--colors-site-border)" })}
              >
                <CloseIcon size={18} />
              </button>
            </div>
            <ul className={css({ flex: "1", display: "flex", flexDir: "column", justifyContent: "center", alignItems: "center", gap: "1", py: "10" })}>
              {[{ id: "home", label: "Home", href: links.home, current: false }, ...items].map((l, i) => (
                <li key={l.id} className={css({ animation: "riseIn .6s cubic-bezier(.2,.7,.2,1) both", _motionOff: { animation: "none" } })} style={{ animationDelay: `${60 + i * 50}ms` }}>
                  <a
                    href={l.href}
                    onClick={() => setSheet(false)}
                    aria-current={l.current ? "page" : undefined}
                    className={cx(css(headingStyle, { display: "flex", alignItems: "baseline", gap: "3", py: "2", fontSize: "clamp(2rem, 9vw, 2.8rem)" }), l.current ? css({ color: "site.accent", fontStyle: "italic" }) : undefined)}
                  >
                    <span className={css(smallCaps, { fontSize: "10px", color: "site.accent", w: "6", textAlign: "right" })}>{toRoman(i)}</span>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className={css({ px: "6", pb: "max(1.5rem, env(safe-area-inset-bottom))", display: "flex", flexDir: "column", alignItems: "center", gap: "4" })}>
              {reserve && (
                <a href={reserve.href} onClick={() => setSheet(false)} className={css(siteButton.raw({ size: "lg" }), smallCaps, { w: "full", maxW: "sm", fontSize: "12px", py: "5", color: "site.onPrimary" })}>
                  {reserve.label}
                </a>
              )}
              {contact?.phone && (
                <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className={css(smallCaps, { color: "site.muted" })}>
                  {contact.phone}
                </a>
              )}
            </div>
          </div>,
          portalRef.current,
        )}
    </header>
  );
}

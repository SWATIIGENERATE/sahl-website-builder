import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { css, cx } from "styled-system/css";
import { CartButton } from "~/features/cart/CartDrawer";
import { orderingOn, sectionFor } from "~/lib/site/pages";
import { BrandMark } from "../Brand";
import { SchemeToggle } from "../SchemeToggle";
import { SocialLinks } from "../Social";
import { useNavigation, useSite, useSiteLinks, type NavItem } from "../context";
import { CloseIcon, PhoneIcon } from "../icons";
import { headingStyle, siteButton } from "../ui";
import { roman, scallopCircle, scallopEdge } from "../velvetShapes";
import { Piping } from "./Velvet";

/**
 * Velvet's header and footer (`layout.nav` "boutique"), like a patisserie
 * shopfront: a fine ribbon along the top, the links on the left, the name
 * in the middle in italics, the actions on the right, and a scalloped edge
 * like an awning or a cake box doily. The footer mirrors it: a scalloped
 * top, a turning seal, the name large in italics, and the details in three
 * ruled columns.
 */

const smallCaps = css({ fontSize: "11px", fontWeight: "600", letterSpacing: "0.22em", textTransform: "uppercase" });

export function BoutiqueHeader() {
  const { site } = useSite();
  const links = useSiteLinks();
  const { items, reserve } = useNavigation();
  const [scrolled, setScrolled] = useState(false);
  const [sheet, setSheet] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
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

  const link = cx(
    smallCaps,
    css({
      position: "relative",
      whiteSpace: "nowrap",
      py: "2",
      opacity: 0.8,
      transition: "opacity .25s",
      _hover: { opacity: 1 },
      "&[aria-current=page]": { opacity: 1, color: "site.primary" },
      _after: { content: '""', position: "absolute", left: "50%", bottom: "0", w: "1", h: "1", rounded: "full", bg: "currentColor", translate: "-50% 0", transform: "scale(0)", transition: "transform .3s cubic-bezier(.2,.7,.2,1.4)" },
      "&:hover::after, &[aria-current=page]::after": { transform: "scale(1)" },
    }),
  );

  return (
    <header data-scrolled={scrolled} className={css({ position: "sticky", top: "0", zIndex: "30", color: "site.text" })}>
      {/* The ribbon */}
      <div aria-hidden className={css({ h: "1", bg: "site.primary" })} />
      <div className={css({ bg: "site.bg", px: { base: "4", md: "8" } })}>
        <div
          className={css({
            maxW: "84rem",
            mx: "auto",
            display: "grid",
            gridTemplateColumns: "1fr auto 1fr",
            alignItems: "center",
            gap: "4",
            h: { base: "16", lg: "24" },
            transition: "height .4s cubic-bezier(.2,.7,.2,1)",
            "[data-scrolled=true] &": { h: { base: "16", lg: "4.5rem" } },
          })}
        >
          <div className={css({ display: "flex", alignItems: "center", gap: "7", minW: "0" })}>
            <button
              type="button"
              onClick={() => setSheet(true)}
              aria-label="Open navigation"
              aria-expanded={sheet}
              className={css({ hideFrom: "xl", display: "flex", alignItems: "center", gap: "3", cursor: "pointer", h: "10" })}
            >
              <span aria-hidden className={css({ display: "grid", gap: "1.5", w: "6" })}>
                <span className={css({ h: "1px", bg: "currentColor" })} />
                <span className={css({ h: "1px", bg: "currentColor", w: "4" })} />
                <span className={css({ h: "1px", bg: "currentColor" })} />
              </span>
              <span className={cx(smallCaps, css({ hideBelow: "md" }))}>Menu</span>
            </button>
            <nav aria-label="Main" className={css({ hideBelow: "xl", display: "flex", alignItems: "center", gap: "7" })}>
              {items.map((l) => (
                <a key={l.id} href={l.href} aria-current={l.current ? "page" : undefined} className={link}>
                  {l.label}
                </a>
              ))}
            </nav>
          </div>

          <a href={links.home} className={css({ display: "flex", flexDir: "column", alignItems: "center", textAlign: "center", minW: "0", maxW: { base: "52vw", md: "none" } })}>
            <BrandMark
              where="header"
              logoClass={css({ h: { base: "10", lg: "14" }, maxW: { base: "36", md: "48" }, transition: "height .4s", "[data-scrolled=true] &": { h: { lg: "11" } } })}
              className={css({ gap: "3" })}
              name={<span className={css(headingStyle, { fontStyle: "italic", fontSize: { base: "xl", md: "2xl", lg: "3xl" }, lineHeight: "1", truncate: true })}>{site.name}</span>}
            />
            {site.tagline && <span className={cx(smallCaps, css({ fontSize: "9px", mt: "1.5", color: "site.muted", hideBelow: "lg", transition: "opacity .3s", "[data-scrolled=true] &": { display: "none" } }))}>{site.tagline}</span>}
          </a>

          <div className={css({ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: { base: "2", md: "4" } })}>
            {reserve && (
              <a href={reserve.href} aria-current={reserve.current ? "page" : undefined} className={css({ hideBelow: "lg", fontFamily: "siteHeading", fontStyle: "italic", fontSize: "lg", whiteSpace: "nowrap", textDecoration: "underline", textUnderlineOffset: "6px", textDecorationThickness: "1px", textDecorationColor: "var(--colors-site-accent)", _hover: { color: "site.primary" } })}>
                {reserve.label}
              </a>
            )}
            <SchemeToggle className={css({ hideBelow: "sm", w: "9!", h: "9!", boxShadow: "none!", _hover: { bg: "color-mix(in srgb, var(--colors-site-text) 6%, transparent)" } })} />
            <CartButton />
          </div>
        </div>
      </div>
      {/* The scalloped edge */}
      <div aria-hidden className={css({ position: "absolute", left: "0", right: "0", top: "100%", filter: "drop-shadow(0 4px 3px rgba(40,20,15,.07))" })} style={scallopEdge("var(--colors-site-bg)", "bottom", 20)} />
      {sheet && <BoutiqueSheet items={items} reserve={reserve} onClose={() => setSheet(false)} />}
    </header>
  );
}

/** Mobile navigation: a full-screen card, the links in large italics with roman numerals, staggered in. */
function BoutiqueSheet({ items, reserve, onClose }: { items: NavItem[]; reserve: NavItem | null; onClose: () => void }) {
  const { site, portalRef } = useSite();
  const links = useSiteLinks();
  const contact = sectionFor(site, "contact");
  if (!portalRef?.current) return null;
  const all: NavItem[] = [{ id: "home", label: "Home", href: links.home, current: false }, ...items];
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Navigation" className={css({ position: "fixed", inset: "0", zIndex: "45", bg: "site.bg", color: "site.text", display: "flex", flexDir: "column", overflowY: "auto", animation: "fadeIn .3s ease", _motionOff: { animation: "none" } })}>
      <div aria-hidden className={css({ h: "1", bg: "site.primary", flexShrink: 0 })} />
      <div className={css({ display: "flex", alignItems: "center", justifyContent: "space-between", px: "5", h: "16", flexShrink: 0 })}>
        <SchemeToggle />
        <span className={css(headingStyle, { fontStyle: "italic", fontSize: "xl", truncate: true, px: "3" })}>{site.name}</span>
        <button type="button" autoFocus onClick={onClose} aria-label="Close navigation" className={css({ display: "grid", placeItems: "center", w: "10", h: "10", rounded: "full", cursor: "pointer", boxShadow: "inset 0 0 0 1px var(--colors-site-border)" })}>
          <CloseIcon size={18} />
        </button>
      </div>
      <nav aria-label="Main" className={css({ flex: "1", display: "flex", flexDir: "column", alignItems: "center", justifyContent: "center", px: "6", py: "8", gap: "1" })}>
        <Piping className={css({ mb: "6" })} width={120} />
        {all.map((l, i) => (
          <a
            key={l.id}
            href={l.href}
            onClick={onClose}
            aria-current={l.current ? "page" : undefined}
            className={css({ display: "flex", alignItems: "baseline", gap: "3", py: "2", animation: "popIn .5s cubic-bezier(.2,.7,.2,1) both", _motionOff: { animation: "none" }, "&[aria-current=page]": { color: "site.primary" } })}
            style={{ animationDelay: `${80 + i * 60}ms` }}
          >
            <span className={cx(smallCaps, css({ color: "site.accent", w: "8", textAlign: "right" }))}>{roman(i + 1)}</span>
            <span className={css(headingStyle, { fontStyle: "italic", fontSize: "clamp(2rem, 9vw, 2.75rem)", lineHeight: "1.15" })}>{l.label}</span>
          </a>
        ))}
        {reserve && (
          <a href={reserve.href} onClick={onClose} className={css(siteButton.raw({ size: "lg" }), { mt: "8", animation: "popIn .5s cubic-bezier(.2,.7,.2,1) both", _motionOff: { animation: "none" } })} style={{ animationDelay: `${120 + all.length * 60}ms` }}>
            {reserve.label}
          </a>
        )}
      </nav>
      {contact?.phone && (
        <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className={cx(smallCaps, css({ display: "flex", alignItems: "center", justifyContent: "center", gap: "2", py: "6", flexShrink: 0, color: "site.muted" }))}>
          <PhoneIcon size={14} /> {contact.phone}
        </a>
      )}
    </div>,
    portalRef.current,
  );
}

/* ------------------------------------------------------------------ footer */

/** Footer colours: cocoa on a light site, a deeper dark on a dark one (follows the guest's light or dark choice). */
const footerBg = "light-dark(color-mix(in srgb, var(--colors-site-text) 94%, var(--colors-site-primary)), color-mix(in srgb, var(--colors-site-bg) 55%, black))";

export function BoutiqueFooter() {
  const { site } = useSite();
  const links = useSiteLinks();
  const { items, reserve } = useNavigation();
  const contact = sectionFor(site, "contact");
  const ordering = orderingOn(site);
  const tel = contact?.phone ? `tel:${contact.phone.replace(/\s/g, "")}` : null;
  const year = new Date().getFullYear();
  // The seal's ring: tagline and name if they fit around it, else the name alone.
  const full = `${site.tagline || "Made by hand"} · ${site.name} · `;
  const ring = full.length <= 48 ? full : `${site.name} · `.repeat(Math.max(1, Math.floor(44 / (site.name.length + 3))));
  const col = css({ display: "flex", flexDir: "column", gap: "3", alignItems: { base: "center", md: "flex-start" }, textAlign: { base: "center", md: "left" }, py: { base: "8", md: "0" }, px: { md: "8" }, borderTopWidth: { base: "1px", md: "0" }, borderLeftWidth: { base: "0", md: "1px" }, borderColor: "color-mix(in srgb, currentColor 18%, transparent)", "&:first-child": { pl: { md: "0" }, borderLeftWidth: "0", borderTopWidth: "0" } });
  const label = cx(smallCaps, css({ color: "site.accent" }));

  return (
    <footer className={css({ position: "relative", mt: { base: "16", md: "24" } })}>
      <div aria-hidden style={scallopEdge(footerBg, "top", 22)} />
      <div className={css({ px: { base: "5", md: "8" }, pt: { base: "14", md: "20" }, pb: "8", color: "light-dark(var(--colors-site-bg), var(--colors-site-text))" })} style={{ background: footerBg }}>
        <div className={css({ maxW: "7xl", mx: "auto" })}>
          <div className={css({ display: "flex", flexDir: "column", alignItems: "center", textAlign: "center" })}>
            {/* A turning seal with the logo (or the initial) inside */}
            <div className={css({ position: "relative", w: { base: "32", md: "36" }, aspectRatio: "1", display: "grid", placeItems: "center" })}>
              <svg aria-hidden viewBox="0 0 200 200" className={css({ position: "absolute", inset: "0", w: "full", h: "full", color: "site.accent", _motionRich: { animation: "spin 36s linear infinite" } })}>
                <path d={scallopCircle(200, 30)} fill="none" stroke="currentColor" strokeWidth="1.2" />
                <defs>
                  <path id="velvet-foot-ring" d="M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1-148 0" />
                </defs>
                <text className={css({ fontSize: "10.5px", fontWeight: "600", letterSpacing: "0.3em", textTransform: "uppercase", fill: "currentColor" })}>
                  <textPath href="#velvet-foot-ring" textLength={461} lengthAdjust="spacing">
                    {ring}
                  </textPath>
                </text>
              </svg>
              {site.logo ? (
                <img src={site.logo} alt="" className={css({ w: "14", h: "14", objectFit: "contain" })} />
              ) : (
                <span className={css(headingStyle, { fontStyle: "italic", fontSize: "4xl" })}>{site.name.trim().charAt(0)}</span>
              )}
            </div>
            <a href={links.home} className={css({ mt: "8", display: "block" })}>
              <BrandMark
                where="footer"
                logoClass={css({ h: { base: "14", md: "16" }, maxW: "56" })}
                className={css({ gap: "4" })}
                name={<span className={css(headingStyle, { display: "block", fontStyle: "italic", fontSize: "clamp(2.8rem, 8vw, 6.5rem)", lineHeight: "1" })}>{site.name}</span>}
              />
            </a>
            {site.footer.note && <p className={css({ fontFamily: "var(--fonts-site-accent)", fontSize: "clamp(1.6rem, 3vw, 2.3rem)", color: "site.accent", mt: "4", lineHeight: "1.2" })}>{site.footer.note}</p>}
            <div className={css({ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "3", mt: "9" })}>
              {ordering && (
                <a href={links.menu} className={css(siteButton.raw({ size: "lg" }), { bg: "site.accent", color: "#1d120f", _hover: { boxShadow: "0 12px 28px -12px var(--colors-site-accent)" } })}>
                  Order online
                </a>
              )}
              {reserve && (
                <a href={reserve.href} className={css(siteButton.raw({ size: "lg", tone: "outline" }), { color: "inherit" })}>
                  {reserve.label}
                </a>
              )}
            </div>
          </div>

          <div className={css({ display: "grid", gridTemplateColumns: { base: "1fr", md: "repeat(3, 1fr)" }, mt: { base: "12", md: "16" }, pt: { md: "12" }, borderTopWidth: "1px", borderColor: "color-mix(in srgb, currentColor 18%, transparent)" })}>
            <div className={col}>
              <p className={label}>Visit</p>
              {contact?.address && <p className={css(headingStyle, { fontSize: "xl", lineHeight: "1.3", whiteSpace: "pre-line" })}>{contact.address}</p>}
              {tel && (
                <a href={tel} className={css({ display: "inline-flex", alignItems: "center", gap: "2", fontSize: "sm", opacity: 0.85, _hover: { opacity: 1, color: "site.accent" } })}>
                  <PhoneIcon size={14} /> {contact?.phone}
                </a>
              )}
              {contact?.email && (
                <a href={`mailto:${contact.email}`} className={css({ fontSize: "sm", opacity: 0.85, _hover: { opacity: 1, color: "site.accent" } })}>
                  {contact.email}
                </a>
              )}
            </div>
            <div className={col}>
              <p className={label}>Hours</p>
              {contact?.hours.map((h, i) => (
                <p key={i} className={css({ fontSize: "sm", lineHeight: "1.6" })}>
                  <span className={css({ fontFamily: "siteHeading", fontStyle: "italic", fontSize: "lg", display: "block" })}>{h.days}</span>
                  <span className={css({ opacity: 0.75, fontVariantNumeric: "tabular-nums" })}>{h.time}</span>
                </p>
              ))}
            </div>
            <div className={col}>
              <p className={label}>Explore</p>
              <nav aria-label="Footer" className={css({ display: "grid", gridTemplateColumns: "repeat(2, auto)", columnGap: "8", rowGap: "2" })}>
                {items.map((l) => (
                  <a key={l.id} href={l.href} className={css({ fontFamily: "siteHeading", fontStyle: "italic", fontSize: "lg", opacity: 0.9, _hover: { color: "site.accent", opacity: 1 } })}>
                    {l.label}
                  </a>
                ))}
              </nav>
              <SocialLinks social={site.social} className={css({ mt: "3" })} />
            </div>
          </div>

          <div className={css({ mt: { base: "4", md: "14" }, pt: "6", borderTopWidth: "1px", borderColor: "color-mix(in srgb, currentColor 18%, transparent)", display: "flex", flexDir: { base: "column", md: "row" }, alignItems: "center", justifyContent: "space-between", gap: "4", fontSize: "xs", opacity: 0.8, textAlign: "center" })}>
            <span>
              © {year} {site.name}
              {site.footer.legal ? ` · ${site.footer.legal}` : ""}
            </span>
            <span className={smallCaps}>Ordering by Sahl</span>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
              className={cx(smallCaps, css({ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "2", _hover: { color: "site.accent" } }))}
            >
              Back to top
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <path d="M12 19V5M6 11l6-6 6 6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

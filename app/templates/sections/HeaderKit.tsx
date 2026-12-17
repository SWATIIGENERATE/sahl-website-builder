import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { css, cx } from "styled-system/css";
import { CartButton } from "~/features/cart/CartDrawer";
import { sectionFor } from "~/lib/site/pages";
import { BrandMark } from "../Brand";
import { SchemeToggle } from "../SchemeToggle";
import { useNavigation, useSite, useSiteLinks, type NavItem } from "../context";
import { CloseIcon, MenuLinesIcon } from "../icons";
import { headingStyle, siteButton } from "../ui";

/**
 * Header and footer styles that give each template its own frame:
 * - pill (Slice): a floating rounded bar; footer in the brand colour with the name huge along the bottom
 * - split (Brew): name, links in an outlined capsule, actions; footer as a ruled grid
 * - announce (Garden): a strip with today's hours above a soft bar; footer as a rounded card
 * - chips (Pour): links as candy chips; footer in a colour gradient with a wavy top
 */

function useHeaderState() {
  const { site, portalRef } = useSite();
  const links = useSiteLinks();
  const { items, reserve } = useNavigation();
  const [scrolled, setScrolled] = useState(false);
  const [sheet, setSheet] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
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
  return { site, portalRef, links, items, reserve, scrolled, sheet, setSheet };
}

function Brand({ className }: { className?: string }) {
  const { site } = useSite();
  const links = useSiteLinks();
  return (
    <a href={links.home} className={cx(css({ display: "flex", alignItems: "center", minW: "0" }), className)}>
      <BrandMark where="header" logoClass={css({ h: { base: "9", md: "11" }, maxW: { base: "36", md: "48" } })} name={<span className={css({ truncate: true })}>{site.name}</span>} />
    </a>
  );
}

function MenuButton({ open, onOpen, className }: { open: boolean; onOpen: () => void; className?: string }) {
  return (
    <button type="button" onClick={onOpen} aria-label="Open navigation" aria-expanded={open} className={cx(css({ hideFrom: "lg", display: "grid", placeItems: "center", w: "10", h: "10", flexShrink: 0, cursor: "pointer" }), className)}>
      <MenuLinesIcon size={20} />
    </button>
  );
}

/** Mobile navigation, in a shape that matches each header. */
function NavSheet({ look, onClose, items, reserve }: { look: "card" | "drawer" | "sheet" | "chips"; onClose: () => void; items: NavItem[]; reserve: NavItem | null }) {
  const { site, portalRef } = useSite();
  const links = useSiteLinks();
  if (!portalRef?.current) return null;
  const all = [{ id: "home", label: "Home", href: links.home, current: false } as NavItem, ...items];
  const panel = {
    card: css({ top: "3", left: "3", right: "3", rounded: "calc(var(--radii-site) * 1.2)", animation: "popIn .3s cubic-bezier(.2,.7,.2,1)" }),
    drawer: css({ top: "0", right: "0", bottom: "0", w: "min(86vw, 380px)", animation: "drawerIn .3s cubic-bezier(.2,.8,.2,1)" }),
    sheet: css({ left: "0", right: "0", bottom: "0", maxH: "88svh", roundedTop: "calc(var(--radii-site) * 1.2)", animation: "sheetUp .35s cubic-bezier(.2,.8,.2,1)" }),
    chips: css({ inset: "0", animation: "fadeIn .25s ease" }),
  }[look];
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Navigation" className={css({ position: "fixed", inset: "0", zIndex: "45", hideFrom: "lg" })}>
      <div aria-hidden onClick={onClose} className={css({ position: "absolute", inset: "0", bg: "rgba(0,0,0,.45)", backdropFilter: "blur(2px)", animation: "fadeIn .2s ease", _motionOff: { animation: "none" } })} />
      <nav aria-label="Main" className={cx(css({ position: "absolute", bg: "site.bg", color: "site.text", p: "5", pb: "max(1.25rem, env(safe-area-inset-bottom))", display: "flex", flexDir: "column", overflowY: "auto", boxShadow: "0 30px 80px -20px rgba(0,0,0,.5)", _motionOff: { animation: "none!" } }), panel)}>
        <div className={css({ display: "flex", alignItems: "center", gap: "2", mb: "5" })}>
          <span className={css(headingStyle, { fontSize: "xl", truncate: true, mr: "auto" })}>{site.name}</span>
          <SchemeToggle />
          <button type="button" autoFocus onClick={onClose} aria-label="Close navigation" className={css({ display: "grid", placeItems: "center", w: "10", h: "10", rounded: "full", cursor: "pointer", bg: "site.surface", boxShadow: "inset 0 0 0 1px var(--colors-site-border)" })}>
            <CloseIcon size={18} />
          </button>
        </div>
        {look === "chips" ? (
          <ul className={css({ display: "flex", flexWrap: "wrap", gap: "2.5", alignContent: "flex-start", flex: "1" })}>
            {all.map((l, i) => (
              <li key={l.id} className={css({ animation: "popIn .45s cubic-bezier(.2,.9,.2,1.2) both", _motionOff: { animation: "none" } })} style={{ animationDelay: `${i * 40}ms` }}>
                <a
                  href={l.href}
                  onClick={onClose}
                  aria-current={l.current ? "page" : undefined}
                  className={css(headingStyle, { display: "inline-flex", px: "5", py: "3", fontSize: "2xl", rounded: "full", bg: "site.surface", boxShadow: "inset 0 0 0 1.5px var(--colors-site-border)", "&[aria-current=page]": { bg: "site.primary", color: "site.onPrimary", boxShadow: "none" } })}
                  style={{ transform: `rotate(${[-2, 1.5, -1, 2, -1.5][i % 5]}deg)` }}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <ul className={css({ display: "flex", flexDir: "column" })}>
            {all.map((l) => (
              <li key={l.id}>
                <a
                  href={l.href}
                  onClick={onClose}
                  aria-current={l.current ? "page" : undefined}
                  className={cx(
                    css({ display: "flex", alignItems: "center", justifyContent: "space-between", py: "3.5", borderBottomWidth: "1px", borderColor: "site.border", "&[aria-current=page]": { color: "site.primary" } }),
                    look === "drawer" ? css({ fontSize: "sm", fontWeight: "600", letterSpacing: "0.1em", textTransform: "uppercase" }) : css(headingStyle, { fontSize: "2xl" }),
                  )}
                >
                  {l.label}
                  <span aria-hidden className={css({ color: "site.muted", fontSize: "lg" })}>→</span>
                </a>
              </li>
            ))}
          </ul>
        )}
        {reserve && (
          <a href={reserve.href} onClick={onClose} className={css(siteButton.raw({ size: "lg" }), { mt: "6", w: "full" })}>
            {reserve.label}
          </a>
        )}
      </nav>
    </div>,
    portalRef.current,
  );
}

/* ----------------------------------------------------------- pill (Slice) */

export function PillHeader() {
  const { items, reserve, scrolled, sheet, setSheet } = useHeaderState();
  return (
    <header data-scrolled={scrolled} className={css({ position: "sticky", top: "0", zIndex: "30", px: { base: "3", md: "5" }, pt: { base: "3", md: "4" }, pb: "1", pointerEvents: "none" })}>
      <div
        className={css({
          pointerEvents: "auto",
          maxW: "7xl",
          mx: "auto",
          h: { base: "14", md: "16" },
          pl: { base: "5", md: "7" },
          pr: { base: "2", md: "2.5" },
          display: "flex",
          alignItems: "center",
          gap: "4",
          rounded: "full",
          bg: "site.surface",
          color: "site.text",
          boxShadow: "0 0 0 1px var(--colors-site-border), 0 14px 34px -18px rgba(0,0,0,.35)",
          transition: "box-shadow .3s, transform .3s",
          "[data-scrolled=true] &": { boxShadow: "0 0 0 1px var(--colors-site-border), 0 22px 44px -18px rgba(0,0,0,.45)" },
        })}
      >
        <Brand className={css(headingStyle, { fontSize: { base: "lg", md: "xl" }, mr: "auto" })} />
        <nav aria-label="Main" className={css({ hideBelow: "lg", display: "flex", gap: "1" })}>
          {items.map((l) => (
            <a
              key={l.id}
              href={l.href}
              aria-current={l.current ? "page" : undefined}
              className={css({ px: "4", py: "2", rounded: "full", fontSize: "sm", fontWeight: "700", transition: "background .2s, color .2s", _hover: { bg: "color-mix(in srgb, var(--colors-site-primary) 12%, transparent)", color: "site.primary" }, "&[aria-current=page]": { color: "site.primary", bg: "color-mix(in srgb, var(--colors-site-primary) 12%, transparent)" } })}
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className={css({ display: "flex", alignItems: "center", gap: "2", ml: { lg: "auto" } })}>
          {reserve && (
            <a href={reserve.href} className={css(siteButton.raw({ size: "sm", tone: "outline" }), { hideBelow: "lg" })}>
              {reserve.label}
            </a>
          )}
          <SchemeToggle className={css({ hideBelow: "sm" })} />
          <CartButton />
          <MenuButton open={sheet} onOpen={() => setSheet(true)} className={css({ rounded: "full", bg: "site.bg" })} />
        </div>
      </div>
      {sheet && <NavSheet look="card" onClose={() => setSheet(false)} items={items} reserve={reserve} />}
    </header>
  );
}

/* ----------------------------------------------------------- split (Brew) */

export function SplitHeader() {
  const { items, reserve, scrolled, sheet, setSheet } = useHeaderState();
  return (
    <header
      data-scrolled={scrolled}
      className={css({ position: "sticky", top: "0", zIndex: "30", bg: "color-mix(in srgb, var(--colors-site-bg) 90%, transparent)", backdropFilter: "saturate(1.4) blur(14px)", color: "site.text", borderBottomWidth: "1px", borderColor: "site.border" })}
    >
      <div className={css({ maxW: "84rem", mx: "auto", h: "4.5rem", px: { base: "4", md: "8" }, display: "grid", gridTemplateColumns: { base: "1fr auto", lg: "1fr auto 1fr" }, alignItems: "center", gap: "4" })}>
        <Brand className={css(headingStyle, { fontSize: { base: "xl", md: "2xl" } })} />
        <nav aria-label="Main" className={css({ hideBelow: "lg", display: "flex", gap: "1", p: "1", rounded: "full", boxShadow: "inset 0 0 0 1px var(--colors-site-border)" })}>
          {items.map((l) => (
            <a
              key={l.id}
              href={l.href}
              aria-current={l.current ? "page" : undefined}
              className={css({ px: "4", py: "1.5", rounded: "full", fontSize: "xs", fontWeight: "600", letterSpacing: "0.12em", textTransform: "uppercase", color: "site.muted", transition: "all .25s", _hover: { color: "site.text" }, "&[aria-current=page]": { bg: "site.text", color: "site.bg" } })}
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className={css({ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "2" })}>
          {reserve && (
            <a href={reserve.href} className={css({ hideBelow: "lg", fontSize: "xs", fontWeight: "700", letterSpacing: "0.12em", textTransform: "uppercase", mr: "2", display: "inline-flex", alignItems: "center", gap: "2", _hover: { color: "site.primary" } })}>
              <span aria-hidden className={css({ w: "2", h: "2", rounded: "full", bg: "site.primary", animation: "pop 2s ease-in-out infinite", _motionOff: { animation: "none" } })} />
              {reserve.label}
            </a>
          )}
          <SchemeToggle className={css({ hideBelow: "sm" })} />
          <CartButton />
          <MenuButton open={sheet} onOpen={() => setSheet(true)} className={css({ rounded: "full", boxShadow: "inset 0 0 0 1px var(--colors-site-border)" })} />
        </div>
      </div>
      {sheet && <NavSheet look="drawer" onClose={() => setSheet(false)} items={items} reserve={reserve} />}
    </header>
  );
}

/* ------------------------------------------------------- announce (Garden) */

export function AnnounceHeader() {
  const { site, items, reserve, scrolled, sheet, setSheet } = useHeaderState();
  const contact = sectionFor(site, "contact");
  const today = contact?.hours[0];
  const strip = [today && `${today.days} · ${today.time}`, contact?.phone && `Call ${contact.phone}`].filter(Boolean) as string[];
  return (
    <header data-scrolled={scrolled} className={css({ position: "sticky", top: "0", zIndex: "30" })}>
      {strip.length > 0 && (
        <div
          className={css({
            bg: "site.primary",
            color: "site.onPrimary",
            fontSize: "xs",
            fontWeight: "600",
            overflow: "hidden",
            h: "9",
            transition: "height .35s cubic-bezier(.2,.7,.2,1)",
            "[data-scrolled=true] &": { h: "0" },
          })}
        >
          <div className={css({ maxW: "7xl", mx: "auto", h: "9", px: { base: "4", md: "8" }, display: "flex", alignItems: "center", justifyContent: { base: "center", md: "space-between" }, gap: "6" })}>
            <span className={css({ display: "inline-flex", alignItems: "center", gap: "2", truncate: true })}>
              <span aria-hidden className={css({ w: "1.5", h: "1.5", rounded: "full", bg: "currentColor", flexShrink: 0 })} />
              {strip[0]}
            </span>
            {strip[1] && <span className={css({ hideBelow: "md" })}>{strip[1]}</span>}
          </div>
        </div>
      )}
      <div className={css({ bg: "color-mix(in srgb, var(--colors-site-bg) 92%, transparent)", backdropFilter: "saturate(1.4) blur(14px)", color: "site.text", transition: "box-shadow .3s", "[data-scrolled=true] &": { boxShadow: "0 10px 30px -20px rgba(0,0,0,.35)" } })}>
        <div className={css({ maxW: "7xl", mx: "auto", h: "4.5rem", px: { base: "4", md: "8" }, display: "flex", alignItems: "center", gap: "6" })}>
          <Brand className={css(headingStyle, { fontSize: { base: "xl", md: "2xl" }, mr: "auto" })} />
          <nav aria-label="Main" className={css({ hideBelow: "lg", display: "flex", gap: "7", fontSize: "md", fontWeight: "500" })}>
            {items.map((l) => (
              <a
                key={l.id}
                href={l.href}
                aria-current={l.current ? "page" : undefined}
                className={css({
                  position: "relative",
                  color: "site.muted",
                  transition: "color .2s",
                  _hover: { color: "site.text" },
                  "&[aria-current=page]": { color: "site.text" },
                  _after: { content: '""', position: "absolute", left: "50%", bottom: "-10px", w: "5", h: "1", rounded: "full", bg: "site.primary", transform: "translateX(-50%) scaleX(0)", transition: "transform .3s cubic-bezier(.2,.7,.2,1)" },
                  "&:hover::after, &[aria-current=page]::after": { transform: "translateX(-50%) scaleX(1)" },
                })}
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className={css({ display: "flex", alignItems: "center", gap: "2" })}>
            {reserve && (
              <a href={reserve.href} className={css(siteButton.raw({ size: "sm" }), { hideBelow: "lg" })}>
                {reserve.label}
              </a>
            )}
            <SchemeToggle className={css({ hideBelow: "sm" })} />
            <CartButton />
            <MenuButton open={sheet} onOpen={() => setSheet(true)} className={css({ rounded: "full", bg: "site.surface", boxShadow: "inset 0 0 0 1px var(--colors-site-border)" })} />
          </div>
        </div>
      </div>
      {sheet && <NavSheet look="sheet" onClose={() => setSheet(false)} items={items} reserve={reserve} />}
    </header>
  );
}

/* ------------------------------------------------------------ chips (Pour) */

export function ChipsHeader() {
  const { items, reserve, scrolled, sheet, setSheet } = useHeaderState();
  return (
    <header
      data-scrolled={scrolled}
      className={css({
        position: "sticky",
        top: "0",
        zIndex: "30",
        color: "site.text",
        transition: "background .3s, backdrop-filter .3s",
        "&[data-scrolled=true]": { bg: "color-mix(in srgb, var(--colors-site-bg) 80%, transparent)", backdropFilter: "saturate(1.6) blur(16px)" },
      })}
    >
      <div className={css({ maxW: "84rem", mx: "auto", h: "4.5rem", px: { base: "4", md: "8" }, display: "flex", alignItems: "center", gap: "4" })}>
        <Brand className={css(headingStyle, { fontSize: { base: "xl", md: "2xl" }, mr: "auto", fontWeight: "800" })} />
        <nav aria-label="Main" className={css({ hideBelow: "lg", display: "flex", gap: "2" })}>
          {items.map((l, i) => (
            <a
              key={l.id}
              href={l.href}
              aria-current={l.current ? "page" : undefined}
              data-tilt={i % 2 ? "r" : "l"}
              className={css({
                px: "4",
                py: "2",
                rounded: "full",
                fontSize: "sm",
                fontWeight: "700",
                bg: "site.surface",
                boxShadow: "inset 0 0 0 1.5px var(--colors-site-border)",
                transition: "transform .35s cubic-bezier(.2,.9,.2,1.4), background .2s, color .2s",
                _hover: { bg: "site.primary", color: "site.onPrimary", boxShadow: "none" },
                "&[data-tilt=l]:hover": { transform: "rotate(-4deg) scale(1.06)" },
                "&[data-tilt=r]:hover": { transform: "rotate(4deg) scale(1.06)" },
                "&[aria-current=page]": { bg: "site.text", color: "site.bg", boxShadow: "none" },
              })}
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className={css({ display: "flex", alignItems: "center", gap: "2", ml: { lg: "4" } })}>
          {reserve && (
            <a href={reserve.href} className={css(siteButton.raw({ size: "sm", tone: "accent" }), { hideBelow: "lg" })}>
              {reserve.label}
            </a>
          )}
          <SchemeToggle className={css({ hideBelow: "sm" })} />
          <CartButton />
          <MenuButton open={sheet} onOpen={() => setSheet(true)} className={css({ rounded: "full", bg: "site.surface", boxShadow: "inset 0 0 0 1.5px var(--colors-site-border)" })} />
        </div>
      </div>
      {sheet && <NavSheet look="chips" onClose={() => setSheet(false)} items={items} reserve={reserve} />}
    </header>
  );
}

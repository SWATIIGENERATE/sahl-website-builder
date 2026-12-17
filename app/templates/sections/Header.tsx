import { useEffect, useState } from "react";
import { DuoHeader } from "./Verso";
import { BoutiqueHeader } from "./HeaderVelvet";
import { DashHeader } from "./Basket";
import { NorenHeader } from "./Umami";
import { PitHeader } from "./Smoke";
import { createPortal } from "react-dom";
import { BrandMark } from "../Brand";
import { css, cx } from "styled-system/css";
import { CartButton } from "~/features/cart/CartDrawer";
import { SchemeToggle } from "../SchemeToggle";
import { useNavigation, useSite, useSiteLinks } from "../context";
import { CloseIcon, MenuLinesIcon } from "../icons";
import { headingStyle, siteButton } from "../ui";
import { CenteredHeader } from "./HeaderCentered";
import { AnnounceHeader, ChipsHeader, PillHeader, SplitHeader } from "./HeaderKit";

/**
 * Solid: a sticky bar on the site background.
 * Overlay: transparent over the hero, turns solid once the page scrolls.
 */
export function Header({ solid = false }: { solid?: boolean }) {
  const { site } = useSite();
  switch (site.layout.nav) {
    case "duo":
      return <DuoHeader />;
    case "boutique":
      return <BoutiqueHeader />;
    case "dash":
      return <DashHeader />;
    case "noren":
      return <NorenHeader />;
    case "pit":
      return <PitHeader />;
    case "centered":
      return <CenteredHeader solid={solid} />;
    case "pill":
      return <PillHeader />;
    case "split":
      return <SplitHeader />;
    case "announce":
      return <AnnounceHeader />;
    case "chips":
      return <ChipsHeader />;
  }
  return <BarHeader solid={solid} />;
}

function BarHeader({ solid }: { solid: boolean }) {
  const { site, portalRef } = useSite();
  const siteLinks = useSiteLinks();
  const [scrolled, setScrolled] = useState(false);
  const overlay = !solid && site.layout.header === "overlay";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const { items, reserve } = useNavigation();
  const [sheet, setSheet] = useState(false);
  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet]);

  return (
    <header
      data-overlay={overlay}
      data-scrolled={scrolled}
      className={css({
        position: "sticky",
        top: "0",
        zIndex: "30",
        h: "4.5rem",
        color: "site.text",
        bg: "color-mix(in srgb, var(--colors-site-bg) 82%, transparent)",
        backdropFilter: "saturate(1.4) blur(14px)",
        transition: "background 0.4s, color 0.4s, box-shadow 0.4s",
        "&[data-scrolled=true]": {
          boxShadow: "0 1px 0 var(--colors-site-border)",
        },
        // Overlay: sits on top of the hero and lets it show through.
        "&[data-overlay=true]": {
          mb: "-4.5rem",
          bg: "transparent",
          backdropFilter: "none",
          color: "white",
        },
        "&[data-overlay=true][data-scrolled=true]": {
          bg: "color-mix(in srgb, var(--colors-site-bg) 88%, transparent)",
          backdropFilter: "saturate(1.4) blur(14px)",
          color: "site.text",
        },
      })}
    >
      <div
        className={css({
          maxW: "84rem",
          h: "full",
          mx: "auto",
          px: { base: "5", md: "8" },
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "6",
        })}
      >
        <a
          href={siteLinks.home}
          className={css(headingStyle, {
            fontSize: { base: "xl", md: "2xl" },
            lineHeight: "1",
            display: "flex",
            alignItems: "center",
            minW: "0",
          })}
        >
          <BrandMark
            where="header"
            logoClass={css({ h: { base: "9", md: "11" }, maxW: { base: "36", md: "48" } })}
            name={<span className={css({ truncate: true })}>{site.name}</span>}
          />
        </a>
        <nav
          aria-label="Main"
          className={css({
            display: { base: "none", lg: "flex" },
            gap: "7",
            fontSize: "sm",
            fontWeight: "500",
          })}
        >
          {items.map((l) => (
            <a
              key={l.id}
              href={l.href}
              aria-current={l.current ? "page" : undefined}
              className={css({
                position: "relative",
                opacity: 0.85,
                whiteSpace: "nowrap",
                _hover: { opacity: 1 },
                "&[aria-current=page]": { opacity: 1 },
                _after: {
                  content: '""',
                  position: "absolute",
                  left: "0",
                  right: "0",
                  bottom: "-6px",
                  h: "1.5px",
                  bg: "currentColor",
                  transform: "scaleX(0)",
                  transformOrigin: "right",
                  transition: "transform 0.35s cubic-bezier(.2,.7,.2,1)",
                },
                "&:hover::after, &[aria-current=page]::after": {
                  transform: "scaleX(1)",
                  transformOrigin: "left",
                },
              })}
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div
          className={css({
            display: "flex",
            alignItems: "center",
            gap: { base: "2", sm: "3" },
          })}
        >
          {reserve && (
            <a
              href={reserve.href}
              aria-current={reserve.current ? "page" : undefined}
              className={css(siteButton.raw({ size: "sm", tone: "outline" }), {
                hideBelow: "lg",
                borderColor: "currentColor",
                color: "inherit",
              })}
            >
              {reserve.label}
            </a>
          )}
          <a
            href={siteLinks.menu}
            className={css({
              hideFrom: "lg",
              fontSize: "sm",
              fontWeight: "600",
              px: "1",
            })}
          >
            Menu
          </a>
          <SchemeToggle className={css({ hideBelow: "sm" })} />
          <CartButton />
          <button
            type="button"
            onClick={() => setSheet(true)}
            aria-label="Open navigation"
            aria-expanded={sheet}
            className={css({
              hideFrom: "lg",
              display: "grid",
              placeItems: "center",
              w: "10",
              h: "10",
              rounded: "full",
              cursor: "pointer",
              boxShadow: "inset 0 0 0 1px currentColor",
              opacity: 0.9,
            })}
          >
            <MenuLinesIcon size={20} />
          </button>
        </div>
      </div>
      {/* Rendered in the site's portal: a fixed element inside the blurred header would be clipped to it. */}
      {sheet &&
        portalRef?.current &&
        createPortal(
          <div
            className={css({
              position: "fixed",
              inset: "0",
              zIndex: "45",
              hideFrom: "lg",
            })}
          >
            <div
              aria-hidden
              onClick={() => setSheet(false)}
              className={css({
                position: "absolute",
                inset: "0",
                bg: "rgba(0,0,0,.5)",
                animation: "fadeIn .2s ease",
                _motionOff: { animation: "none" },
              })}
            />
            <nav
              aria-label="Main"
              className={css({
                position: "absolute",
                top: "0",
                right: "0",
                bottom: "0",
                w: "min(86vw, 360px)",
                bg: "site.bg",
                color: "site.text",
                display: "flex",
                flexDir: "column",
                p: "6",
                pb: "max(1.5rem, env(safe-area-inset-bottom))",
                animation: "drawerIn .3s cubic-bezier(.2,.8,.2,1)",
                _motionOff: { animation: "none" },
                overflowY: "auto",
              })}
            >
              <div
                className={css({
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: "6",
                })}
              >
                <span
                  className={css(headingStyle, {
                    fontSize: "xl",
                    truncate: true,
                  })}
                >
                  {site.name}
                </span>
                <SchemeToggle className={css({ ml: "auto", mr: "2" })} />
                <button
                  type="button"
                  autoFocus
                  onClick={() => setSheet(false)}
                  aria-label="Close navigation"
                  className={css({
                    display: "grid",
                    placeItems: "center",
                    w: "10",
                    h: "10",
                    rounded: "full",
                    cursor: "pointer",
                    bg: "site.surface",
                    boxShadow: "inset 0 0 0 1px var(--colors-site-border)",
                  })}
                >
                  <CloseIcon size={18} />
                </button>
              </div>
              <ul className={css({ display: "flex", flexDir: "column" })}>
                {[
                  {
                    id: "home",
                    label: "Home",
                    href: siteLinks.home,
                    current: false,
                  },
                  ...items,
                ].map((l) => (
                  <li key={l.id}>
                    <a
                      href={l.href}
                      onClick={() => setSheet(false)}
                      aria-current={l.current ? "page" : undefined}
                      className={cx(
                        css(headingStyle, {
                          display: "block",
                          py: "3.5",
                          fontSize: "2xl",
                          borderBottomWidth: "1px",
                          borderColor: "site.border",
                        }),
                        l.current ? css({ color: "site.primary" }) : undefined,
                      )}
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
              {reserve && (
                <a
                  href={reserve.href}
                  onClick={() => setSheet(false)}
                  className={css(siteButton.raw({ size: "lg" }), {
                    mt: "8",
                    w: "full",
                  })}
                >
                  {reserve.label}
                </a>
              )}
            </nav>
          </div>,
          portalRef.current,
        )}
    </header>
  );
}

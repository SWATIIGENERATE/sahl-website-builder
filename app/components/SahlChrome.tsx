import { Link } from "react-router";
import { css, cx } from "styled-system/css";
import { SahlLogo } from "./SahlLogo";

/** Sahl's site, for links back to the main product. */
export const SAHL_URL = "https://sahlhub.com";

export const sahlFont = "'Geist', system-ui, -apple-system, 'Segoe UI', sans-serif";

/** Buttons in the Sahl style (same shapes as sahlhub.com). */
export const sahlButton = {
  base: css({
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "2",
    minH: "11",
    px: "5",
    rounded: "xl",
    fontSize: "15px",
    fontWeight: "600",
    lineHeight: "1",
    whiteSpace: "nowrap",
    cursor: "pointer",
    transition: "background .2s, border-color .2s, transform .2s",
    _active: { transform: "translateY(1px)" },
    _focusVisible: { outline: "2px solid token(colors.sahl.brand)", outlineOffset: "3px" },
  }),
  primary: css({ bg: "sahl.brand", color: "sahl.fg", _hover: { bg: "sahl.hover" } }),
  ink: css({ bg: "sahl.fg", color: "white", _hover: { bg: "#24302a" } }),
  ghost: css({ bg: "white", color: "sahl.fg", boxShadow: "inset 0 0 0 1px token(colors.sahl.lineStrong)", _hover: { boxShadow: "inset 0 0 0 1px token(colors.sahl.fg)" } }),
};

/** Top bar of the builder app: Sahl logo + product name, like the header on sahlhub.com. */
export function SahlHeader() {
  return (
    <header className={css({ position: "sticky", top: "0", zIndex: 50, bg: "rgba(247,249,248,.92)", backdropFilter: "blur(10px)", borderBottomWidth: "1px", borderColor: "sahl.line" })}>
      <div className={css({ maxW: "80rem", mx: "auto", px: { base: "4", md: "8" }, h: "68px", display: "flex", alignItems: "center", gap: "4" })}>
        <Link to="/" aria-label="Sahl Website Builder home" className={css({ display: "flex", alignItems: "center", gap: "3", color: "sahl.fg", flexShrink: 0 })}>
          <SahlLogo className={css({ h: { base: "6", sm: "7" }, w: "auto" })} />
          <span aria-hidden className={css({ w: "1px", h: "6", bg: "sahl.lineStrong" })} />
          <span className={css({ fontSize: { base: "14px", sm: "15px" }, fontWeight: "600", color: "sahl.muted", whiteSpace: "nowrap" })}>Website Builder</span>
        </Link>
        <nav aria-label="Main" className={css({ ml: "auto", display: { base: "none", md: "flex" }, alignItems: "center", gap: "1" })}>
          {[
            { href: "/#templates", label: "Templates" },
            { href: "/#how", label: "How it works" },
          ].map((l: { href: string; label: string; external?: boolean }) => (
            <a
              key={l.href}
              href={l.href}
              {...(l.external ? { target: "_blank", rel: "noreferrer" } : {})}
              className={css({ display: "inline-flex", alignItems: "center", h: "10", px: "3", rounded: "lg", fontSize: "15px", fontWeight: "600", color: "sahl.muted", _hover: { bg: "sahl.sunken", color: "sahl.fg" } })}
            >
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

/** Footer in the sahlhub.com style: ink background, logo, a few links. */
export function SahlFooter() {
  const link = css({ fontSize: "15px", color: "rgba(255,255,255,.65)", _hover: { color: "white" } });
  const head = css({ mb: "4", fontFamily: "ui-monospace, monospace", fontSize: "xs", textTransform: "uppercase", letterSpacing: "0.16em", color: "sahl.brand" });
  return (
    <footer className={css({ bg: "sahl.fg", color: "white", mt: "auto" })}>
      <div className={css({ maxW: "80rem", mx: "auto", px: { base: "5", md: "8" } })}>
        <div className={css({ display: "grid", gap: "10", py: "14", gridTemplateColumns: { base: "1fr", sm: "1fr 1fr", md: "1.5fr 0.8fr 0.8fr" } })}>
          <div className={css({ maxW: "sm" })}>
            <SahlLogo className={css({ h: "7", w: "auto", color: "white" })} />
            <p className={css({ mt: "4", fontSize: "15px", color: "rgba(255,255,255,.65)" })}>
              Websites for restaurants that run on Sahl. Your menu, prices and orders stay in one place.
            </p>
          </div>
          <nav aria-label="Website builder">
            <p className={head}>Builder</p>
            <ul className={css({ display: "grid", gap: "2.5" })}>
              <li><a className={link} href="/#templates">Templates</a></li>
              <li><a className={link} href="/#how">How it works</a></li>
            </ul>
          </nav>
          <nav aria-label="Sahl">
            <p className={head}>Sahl</p>
            <ul className={css({ display: "grid", gap: "2.5" })}>
              <li><a className={link} href={SAHL_URL} target="_blank" rel="noreferrer">sahlhub.com</a></li>
              <li><a className={link} href={`${SAHL_URL}/products`} target="_blank" rel="noreferrer">Products</a></li>
              <li><a className={link} href={`${SAHL_URL}/contact`} target="_blank" rel="noreferrer">Contact</a></li>
            </ul>
          </nav>
        </div>
        <div className={css({ borderTopWidth: "1px", borderColor: "rgba(255,255,255,.1)", py: "6", fontSize: "sm", color: "rgba(255,255,255,.55)", display: "flex", flexWrap: "wrap", gap: "3", justifyContent: "space-between" })}>
          <p>© {new Date().getFullYear()} Sahl. All rights reserved.</p>
          <div className={css({ display: "flex", gap: "5" })}>
            <a href={`${SAHL_URL}/privacy`} target="_blank" rel="noreferrer" className={css({ _hover: { color: "white" } })}>Privacy</a>
            <a href={`${SAHL_URL}/terms`} target="_blank" rel="noreferrer" className={css({ _hover: { color: "white" } })}>Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

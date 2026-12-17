import type { ReactNode } from "react";
import { css, cx } from "styled-system/css";
import { resized } from "~/lib/site/images";
import { orderingOn, sectionFor } from "~/lib/site/pages";
import { BrandMark } from "../Brand";
import { Ornament } from "../Ornament";
import { SocialLinks } from "../Social";
import { Sticker } from "../Stickers";
import { useNavigation, useSite, useSiteLinks } from "../context";
import { BagIcon, PhoneIcon } from "../icons";
import { headingStyle, siteButton } from "../ui";
import { smallCaps } from "./Editorial";

/**
 * One footer per header style, so each template ends in its own way:
 * - bar (Hearth): an ink band with a booking strip, four columns and the hours
 * - centered (Maison): a printed colophon on paper, three ruled columns
 * - pill (Slice): the brand colour with a ticker, info cards and the name huge
 * - split (Brew): a headline with a spinning order badge over a ruled grid
 * - announce (Garden): a photo strip and a rounded, leafy card
 * - chips (Pour): a candy gradient with stickers and info chips
 * The logo, the name or both are shown, as set in the builder.
 */

function useFooter() {
  const { site } = useSite();
  const links = useSiteLinks();
  const contact = sectionFor(site, "contact");
  const gallery = sectionFor(site, "gallery");
  const { items, reserve } = useNavigation();
  const order = orderingOn(site) ? { label: "Order online", href: links.menu } : null;
  const tel = contact?.phone ? `tel:${contact.phone.replace(/\s/g, "")}` : null;
  const copyright = `© ${new Date().getFullYear()} ${site.name}`;
  const photos = (gallery?.visible ? gallery.images : []).filter((i) => i.src).slice(0, 5);
  return { site, contact, items, reserve, order, tel, copyright, photos };
}

function toTop() {
  window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

const UpArrow = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />
  </svg>
);

function TopButton({ className, children }: { className: string; children?: ReactNode }) {
  return (
    <button type="button" onClick={toTop} aria-label="Back to top" className={cx(css({ cursor: "pointer", flexShrink: 0 }), className)}>
      {children ?? <UpArrow />}
    </button>
  );
}

const credit = "Ordering by Sahl";

/* ------------------------------------------------------------ bar (Hearth) */

export function BarFooter() {
  const { site, contact, items, reserve, order, tel, copyright } = useFooter();
  const label = css({ fontSize: "xs", fontWeight: "700", letterSpacing: "0.16em", textTransform: "uppercase", color: "site.accent", mb: "5" });
  const line = css({ borderColor: "color-mix(in srgb, var(--footer-fg) 14%, transparent)" });
  return (
    <footer
      className={css({
        // An ink band on light sites; on dark sites a lifted surface (cream on black would glare).
        "--footer-bg": "light-dark(var(--colors-site-text), var(--colors-site-surface))",
        "--footer-fg": "light-dark(var(--colors-site-bg), var(--colors-site-text))",
        bg: "var(--footer-bg)",
        color: "var(--footer-fg)",
        borderTopWidth: "1px",
        borderColor: "light-dark(transparent, var(--colors-site-border))",
        px: { base: "5", md: "8" },
        mt: "10",
      })}
    >
      <div className={css({ maxW: "7xl", mx: "auto" })}>
        {(reserve || order) && (
          <div className={cx(line, css({ display: "grid", gap: "8", alignItems: "center", gridTemplateColumns: { base: "1fr", lg: "1fr auto" }, py: { base: "14", md: "20" }, borderBottomWidth: "1px" }))}>
            <div>
              <Ornament className={css({ mb: "5" })} />
              <p className={css(headingStyle, { fontSize: "clamp(2rem, 4.6vw, 3.75rem)", maxW: "22ch" })}>{site.footer.note || site.name}</p>
            </div>
            <div className={css({ display: "flex", flexWrap: "wrap", gap: "3" })}>
              {reserve && (
                <a href={reserve.href} className={siteButton({ size: "lg" })}>
                  {reserve.label}
                </a>
              )}
              {order && (
                <a href={order.href} className={cx(siteButton({ size: "lg", tone: "outline" }), css({ color: "var(--footer-fg)" }))}>
                  {order.label}
                </a>
              )}
            </div>
          </div>
        )}
        <div className={css({ display: "grid", gap: { base: "12", md: "10" }, gridTemplateColumns: { base: "1fr", sm: "1fr 1fr", lg: "1.6fr 1fr 1.2fr 1.3fr" }, py: { base: "14", md: "16" } })}>
          <div className={css({ gridColumn: { sm: "span 2", lg: "auto" } })}>
            <BrandMark
              where="footer"
              logoClass={css({ h: "16", maxW: "60" })}
              name={<span className={css(headingStyle, { display: "block", fontSize: "clamp(2rem, 3.4vw, 2.75rem)" })}>{site.name}</span>}
            />
            {site.tagline && <p className={css({ opacity: 0.65, mt: "4", maxW: "34ch" })}>{site.tagline}</p>}
            <SocialLinks social={site.social} className={css({ mt: "7" })} />
          </div>
          <nav aria-label="Footer">
            <p className={label}>Explore</p>
            <ul className={css({ display: "flex", flexDir: "column", gap: "3", fontSize: "sm" })}>
              {items.map((l) => (
                <li key={l.id}>
                  <a href={l.href} className={css({ opacity: 0.75, transition: "opacity .2s, padding .25s", _hover: { opacity: 1, pl: "1.5" } })}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          {contact && (
            <div>
              <p className={label}>Visit</p>
              <div className={css({ display: "flex", flexDir: "column", gap: "3", fontSize: "sm", "& a": { opacity: 0.75, _hover: { opacity: 1 } } })}>
                {contact.address && <span className={css({ whiteSpace: "pre-line", opacity: 0.75, lineHeight: "1.6" })}>{contact.address}</span>}
                {tel && <a href={tel}>{contact.phone}</a>}
                {contact.email && <a href={`mailto:${contact.email}`}>{contact.email}</a>}
              </div>
            </div>
          )}
          {contact && contact.hours.length > 0 && (
            <div>
              <p className={label}>Hours</p>
              <ul className={css({ display: "flex", flexDir: "column", gap: "3", fontSize: "sm" })}>
                {contact.hours.map((h) => (
                  <li key={h.days} className={css({ display: "flex", alignItems: "baseline", gap: "2" })}>
                    <span className={css({ opacity: 0.75 })}>{h.days}</span>
                    <span aria-hidden className={cx(line, css({ flex: "1", borderBottomWidth: "1px", borderStyle: "dotted", minW: "4" }))} />
                    <span className={css({ fontWeight: "600", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" })}>{h.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className={cx(line, css({ borderTopWidth: "1px", py: "6", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "4", fontSize: "xs" }))}>
          <span className={css({ opacity: 0.55 })}>
            {copyright}
            {site.footer.legal ? ` · ${site.footer.legal}` : ""}
          </span>
          <span className={css({ display: "flex", alignItems: "center", gap: "5" })}>
            <span className={css({ opacity: 0.55 })}>{credit}</span>
            <TopButton className={cx(line, css({ display: "grid", placeItems: "center", w: "10", h: "10", rounded: "full", borderWidth: "1px", transition: "all .25s", _hover: { bg: "site.primary", color: "site.onPrimary", borderColor: "site.primary", transform: "translateY(-3px)" } }))} />
          </span>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------- centered (Maison) */

export function CenteredFooter() {
  const { site, contact, items, reserve, tel, copyright } = useFooter();
  const colTitle = css(smallCaps, { color: "site.accent", mb: "4" });
  return (
    <footer className={css({ mt: "10", px: { base: "5", md: "8" }, bg: "site.bg", color: "site.text", textAlign: "center" })}>
      <div className={css({ maxW: "7xl", mx: "auto", borderTopWidth: "3px", borderTopStyle: "double", borderColor: "site.border", pt: { base: "16", md: "24" } })}>
        <div className={css({ display: "flex", justifyContent: "center" })}>
          <BrandMark
            where="footer"
            stack
            logoClass={css({ h: { base: "20", md: "24" }, maxW: "64" })}
            name={<span className={css(headingStyle, { display: "block", fontSize: "clamp(2.6rem, 7vw, 5.5rem)", letterSpacing: "0.02em", lineHeight: "1" })}>{site.name}</span>}
          />
        </div>
        {site.footer.note && (
          <div className={css({ display: "flex", alignItems: "center", justifyContent: "center", gap: "5", mt: "6" })}>
            <span aria-hidden className={css({ h: "1px", w: { base: "8", md: "16" }, bg: "site.accent" })} />
            <p className={css(headingStyle, { fontStyle: "italic", fontSize: { base: "lg", md: "2xl" }, color: "site.muted" })}>{site.footer.note}</p>
            <span aria-hidden className={css({ h: "1px", w: { base: "8", md: "16" }, bg: "site.accent" })} />
          </div>
        )}
        {contact && (
          <div className={css({ display: "grid", gridTemplateColumns: { base: "1fr", md: "repeat(3, 1fr)" }, mt: { base: "14", md: "20" }, borderTopWidth: "1px", borderBottomWidth: "1px", borderColor: "site.border", "& > div": { py: { base: "8", md: "10" }, px: "6" }, "& > div + div": { borderTopWidth: { base: "1px", md: "0" }, borderLeftWidth: { md: "1px" }, borderColor: "site.border" } })}>
            <div>
              <p className={colTitle}>The house</p>
              <p className={css(headingStyle, { fontSize: "xl", whiteSpace: "pre-line", lineHeight: "1.35" })}>{contact.address}</p>
            </div>
            <div>
              <p className={colTitle}>Reservations</p>
              {tel && (
                <a href={tel} className={css(headingStyle, { display: "block", fontSize: "xl", _hover: { color: "site.primary" } })}>
                  {contact.phone}
                </a>
              )}
              {contact.email && (
                <a href={`mailto:${contact.email}`} className={css({ display: "block", mt: "1", fontSize: "sm", color: "site.muted", _hover: { color: "site.text" } })}>
                  {contact.email}
                </a>
              )}
              {reserve && (
                <a href={reserve.href} className={css(smallCaps, { display: "inline-block", mt: "5", pb: "1", borderBottomWidth: "1px", borderColor: "site.accent", _hover: { color: "site.primary" } })}>
                  {reserve.label} →
                </a>
              )}
            </div>
            <div>
              <p className={colTitle}>Hours</p>
              <ul className={css({ display: "flex", flexDir: "column", gap: "1.5" })}>
                {contact.hours.map((h) => (
                  <li key={h.days} className={css({ fontSize: "sm" })}>
                    <span className={css({ color: "site.muted" })}>{h.days}</span>
                    <span aria-hidden className={css({ mx: "2", color: "site.accent" })}>·</span>
                    <span className={css({ fontVariantNumeric: "tabular-nums" })}>{h.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
        <nav aria-label="Footer" className={css({ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: { base: "6", md: "10" }, rowGap: "3", py: "8" })}>
          {items.map((l) => (
            <a key={l.id} href={l.href} className={css(smallCaps, { color: "site.muted", transition: "color .2s", _hover: { color: "site.text" } })}>
              {l.label}
            </a>
          ))}
        </nav>
        <SocialLinks social={site.social} className={css({ justifyContent: "center" })} />
        <div className={css({ display: "flex", flexDir: { base: "column", md: "row" }, alignItems: "center", justifyContent: "space-between", gap: "4", mt: { base: "12", md: "16" }, py: "6", borderTopWidth: "1px", borderColor: "site.border" })}>
          <p className={css(smallCaps, { fontSize: "10px", color: "site.muted" })}>
            {copyright}
            {site.footer.legal ? ` · ${site.footer.legal}` : ""} · {credit}
          </p>
          <TopButton className={css(smallCaps, { fontSize: "10px", display: "inline-flex", alignItems: "center", gap: "2", color: "site.muted", _hover: { color: "site.text" } })}>
            Return to top <UpArrow size={13} />
          </TopButton>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------ pill (Slice) */

export function BoldFooter() {
  const { site, contact, items, reserve, order, tel, copyright } = useFooter();
  const ticker = (site.tagline || site.footer.note || site.name).toUpperCase();
  const cardCls = css({ bg: "site.bg", color: "site.text", rounded: "calc(var(--radii-site) * 0.9)", p: { base: "6", md: "7" }, boxShadow: "0 24px 50px -28px rgba(0,0,0,.55)" });
  const cardLabel = css({ fontSize: "xs", fontWeight: "800", letterSpacing: "0.12em", textTransform: "uppercase", color: "site.primary", mb: "3" });
  return (
    <footer className={css({ position: "relative", bg: "site.primary", color: "site.onPrimary", mt: "20", overflow: "hidden" })}>
      <div aria-hidden className={css({ bg: "site.accent", color: "light-dark(var(--colors-site-text), var(--colors-site-bg))", py: "3", mt: "6", mx: "-4", rotate: "-1.5deg", overflow: "hidden", boxShadow: "0 10px 30px -14px rgba(0,0,0,.5)" })}>
        <div className={css({ display: "flex", w: "max-content", animation: "marquee 28s linear infinite", _motionOff: { animation: "none" } })}>
          {[0, 1].map((k) => (
            <span key={k} className={css(headingStyle, { display: "flex", gap: "8", pr: "8", fontSize: { base: "lg", md: "2xl" }, fontWeight: "800", whiteSpace: "nowrap" })}>
              {Array.from({ length: 6 }, (_, i) => (
                <span key={i} className={css({ display: "inline-flex", alignItems: "center", gap: "8" })}>
                  {ticker}
                  <span className={css({ color: "site.primary" })}>✺</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
      <Sticker kind="bolt" size={74} className={css({ position: "absolute", right: { base: "4", md: "10" }, top: { base: "24", md: "28" }, rotate: "14deg", hideBelow: "md" })} />
      <div className={css({ maxW: "7xl", mx: "auto", px: { base: "5", md: "8" }, pt: { base: "14", md: "20" }, display: "grid", gap: { base: "10", lg: "14" }, gridTemplateColumns: { base: "1fr", lg: "1.15fr 1fr" }, alignItems: "start" })}>
        <div>
          <BrandMark
            where="footer"
            logoClass={css({ h: "20", maxW: "60" })}
            name={<span className={css(headingStyle, { display: "block", fontSize: "2xl", fontWeight: "800" })}>{site.name}</span>}
          />
          {site.footer.note && <p className={css(headingStyle, { fontSize: "clamp(2.2rem, 5vw, 4rem)", fontWeight: "800", lineHeight: "0.98", mt: "6", maxW: "14ch" })}>{site.footer.note}</p>}
          <div className={css({ display: "flex", flexWrap: "wrap", gap: "3", mt: "8" })}>
            {order && (
              <a href={order.href} className={cx(siteButton({ size: "lg", tone: "inverse" }), css({ fontWeight: "800" }))}>
                <BagIcon size={18} /> {order.label}
              </a>
            )}
            {reserve && (
              <a href={reserve.href} className={cx(siteButton({ size: "lg" }), css({ bg: "transparent", color: "site.onPrimary", boxShadow: "inset 0 0 0 2px currentColor", fontWeight: "800" }))}>
                {reserve.label}
              </a>
            )}
          </div>
          <nav aria-label="Footer" className={css({ display: "flex", flexWrap: "wrap", gap: "2", mt: "10" })}>
            {items.map((l) => (
              <a key={l.id} href={l.href} className={css({ px: "4", py: "2", rounded: "full", fontSize: "sm", fontWeight: "700", boxShadow: "inset 0 0 0 1.5px currentColor", transition: "all .2s", _hover: { bg: "site.onPrimary", color: "site.primary" } })}>
                {l.label}
              </a>
            ))}
          </nav>
        </div>
        {contact && (
          <div className={css({ display: "grid", gap: "4", gridTemplateColumns: { base: "1fr", sm: "1fr 1fr" } })}>
            <div className={cx(cardCls, css({ gridColumn: { sm: "span 2" }, rotate: { lg: "-1deg" } }))}>
              <p className={cardLabel}>Hungry? Call us</p>
              {tel && (
                <a href={tel} className={css(headingStyle, { display: "flex", alignItems: "center", gap: "3", fontSize: "clamp(1.4rem, 2.5vw, 2.1rem)", fontWeight: "800", whiteSpace: "nowrap", _hover: { color: "site.primary" } })}>
                  <span className={css({ display: "grid", placeItems: "center", w: "11", h: "11", rounded: "full", bg: "site.primary", color: "site.onPrimary", flexShrink: 0 })}>
                    <PhoneIcon size={18} />
                  </span>
                  {contact.phone}
                </a>
              )}
            </div>
            <div className={cardCls}>
              <p className={cardLabel}>Find us</p>
              <p className={css({ whiteSpace: "pre-line", fontWeight: "600", lineHeight: "1.5" })}>{contact.address}</p>
              <SocialLinks social={site.social} className={css({ mt: "5" })} />
            </div>
            <div className={cx(cardCls, css({ rotate: { lg: "1.2deg" } }))}>
              <p className={cardLabel}>Open</p>
              <ul className={css({ display: "flex", flexDir: "column", gap: "2.5" })}>
                {contact.hours.map((h) => (
                  <li key={h.days}>
                    <span className={css({ display: "block", fontSize: "xs", color: "site.muted", fontWeight: "600" })}>{h.days}</span>
                    <span className={css({ fontWeight: "800", fontVariantNumeric: "tabular-nums" })}>{h.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
      <div className={css({ maxW: "7xl", mx: "auto", px: { base: "5", md: "8" }, mt: "14", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "3", fontSize: "xs", fontWeight: "600" })}>
        <span className={css({ opacity: 0.8 })}>
          {copyright}
          {site.footer.legal ? ` · ${site.footer.legal}` : ""}
        </span>
        <span className={css({ display: "flex", alignItems: "center", gap: "4" })}>
          <span className={css({ opacity: 0.8 })}>{credit}</span>
          <TopButton className={css({ display: "grid", placeItems: "center", w: "11", h: "11", rounded: "full", bg: "site.onPrimary", color: "site.primary", transition: "transform .3s cubic-bezier(.2,.9,.2,1.4)", _hover: { transform: "translateY(-4px) rotate(-8deg)" } })} />
        </span>
      </div>
      <p
        aria-hidden
        className={css(headingStyle, { fontWeight: "800", lineHeight: "0.78", whiteSpace: "nowrap", textAlign: "center", mt: "6", mb: "-0.12em", letterSpacing: "-0.04em" })}
        // Sized to the name so it spans the width without being cut.
        style={{ fontSize: `clamp(2.5rem, ${(112 / Math.max(5, site.name.length)).toFixed(1)}vw, 16rem)` }}
      >
        {site.name}
      </p>
    </footer>
  );
}

/* ------------------------------------------------------------ split (Brew) */

function OrderBadge({ href, text }: { href: string; text: string }) {
  return (
    <a href={href} aria-label={text.split("•")[0].trim()} className={css({ position: "relative", display: "grid", placeItems: "center", w: { base: "32", md: "40" }, h: { base: "32", md: "40" }, flexShrink: 0, rounded: "full", bg: "site.accent", color: "light-dark(var(--colors-site-text), var(--colors-site-bg))", transition: "transform .4s cubic-bezier(.2,.9,.2,1.3)", _hover: { transform: "scale(1.06)" }, "&:hover svg:first-child": { animationDuration: "6s" } })}>
      <svg viewBox="0 0 200 200" aria-hidden className={css({ position: "absolute", inset: "0", w: "full", h: "full", animation: "spin 18s linear infinite", _motionOff: { animation: "none" } })}>
        <defs>
          <path id="brew-badge-ring" d="M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1-148 0" />
        </defs>
        <text fill="currentColor" style={{ fontSize: 17, fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase", fontFamily: "var(--fonts-site-heading)" }}>
          <textPath href="#brew-badge-ring">{text}</textPath>
        </text>
      </svg>
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={css({ rotate: "-45deg" })}>
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </a>
  );
}

export function GridFooter() {
  const { site, contact, items, reserve, order, tel, copyright } = useFooter();
  const cell = css({ p: { base: "6", md: "8" }, display: "flex", flexDir: "column", gap: "3", minH: { md: "48" } });
  const label = css({ display: "flex", alignItems: "center", gap: "2", fontSize: "xs", fontWeight: "700", letterSpacing: "0.14em", textTransform: "uppercase", color: "site.muted", mb: "3", "& b": { color: "site.primary", fontVariantNumeric: "tabular-nums" } });
  const badge = order ? { href: order.href, text: "Order ahead • skip the queue • order ahead • skip the queue • " } : reserve ? { href: reserve.href, text: "Book a table • come say hi • book a table • come say hi • " } : null;
  return (
    <footer className={css({ mt: "10", bg: "site.surface", color: "site.text", borderTopWidth: "1px", borderColor: "site.border" })}>
      <div className={css({ maxW: "84rem", mx: "auto", px: { base: "5", md: "8" }, py: { base: "14", md: "20" }, display: "flex", flexDir: { base: "column", md: "row" }, alignItems: { md: "center" }, justifyContent: "space-between", gap: "10" })}>
        <div>
          <p className={css({ fontSize: "xs", fontWeight: "700", letterSpacing: "0.14em", textTransform: "uppercase", color: "site.primary", mb: "4" })}>{site.tagline || site.name}</p>
          <p className={css(headingStyle, { fontSize: "clamp(2.4rem, 6vw, 5rem)", lineHeight: "0.95", letterSpacing: "-0.04em", maxW: "16ch" })}>{site.footer.note || site.name}</p>
        </div>
        {badge && <OrderBadge {...badge} />}
      </div>
      <div className={css({ maxW: "84rem", mx: "auto", display: "grid", gridTemplateColumns: { base: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" }, borderTopWidth: "1px", borderXWidth: { lg: "1px" }, borderColor: "site.border", "& > *": { borderBottomWidth: "1px", borderColor: "site.border" }, "& > *:not(:last-child)": { borderRightWidth: { lg: "1px" } }, "& > *:nth-child(odd)": { borderRightWidth: { sm: "1px" } } })}>
        <div className={cell}>
          <p className={label}>
            <b>01</b> Visit
          </p>
          <p className={css({ whiteSpace: "pre-line", fontWeight: "500", lineHeight: "1.55" })}>{contact?.address}</p>
        </div>
        <div className={cell}>
          <p className={label}>
            <b>02</b> Talk to us
          </p>
          {tel && (
            <a href={tel} className={css({ fontWeight: "600", _hover: { color: "site.primary" } })}>
              {contact?.phone}
            </a>
          )}
          {contact?.email && (
            <a href={`mailto:${contact.email}`} className={css({ _hover: { color: "site.primary" } })}>
              {contact.email}
            </a>
          )}
          <SocialLinks social={site.social} className={css({ mt: "auto", pt: "2" })} />
        </div>
        <div className={cell}>
          <p className={label}>
            <b>03</b> Hours
          </p>
          {contact?.hours.map((h) => (
            <p key={h.days} className={css({ display: "flex", justifyContent: "space-between", gap: "3", fontSize: "sm", py: "1", borderBottomWidth: "1px", borderStyle: "dashed", borderColor: "site.border", _last: { borderBottomWidth: "0" } })}>
              <span className={css({ color: "site.muted" })}>{h.days}</span>
              <span className={css({ fontWeight: "600", fontVariantNumeric: "tabular-nums" })}>{h.time}</span>
            </p>
          ))}
        </div>
        <nav aria-label="Footer" className={cell}>
          <p className={label}>
            <b>04</b> Pages
          </p>
          <div className={css({ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2.5", fontSize: "sm", fontWeight: "500", "& a": { display: "inline-flex", gap: "1.5", _hover: { color: "site.primary" } }, "& a::before": { content: '"↗"', color: "site.muted", fontSize: "xs" } })}>
            {[...items, ...(reserve ? [reserve] : [])].map((l) => (
              <a key={l.id} href={l.href}>
                {l.label}
              </a>
            ))}
          </div>
        </nav>
      </div>
      <div className={css({ maxW: "84rem", mx: "auto", px: { base: "5", md: "8" }, pt: { base: "10", md: "14" }, pb: "6", display: "flex", flexDir: { base: "column", md: "row" }, alignItems: { md: "flex-end" }, justifyContent: "space-between", gap: "6" })}>
        <BrandMark
          where="footer"
          logoClass={css({ h: { base: "20", md: "28" }, maxW: "72" })}
          className={css({ gap: "5" })}
          name={<span className={css(headingStyle, { display: "block", fontSize: "clamp(3rem, 9vw, 8rem)", lineHeight: "0.85", letterSpacing: "-0.05em" })}>{site.name}</span>}
        />
        <div className={css({ display: "flex", alignItems: "flex-end", gap: "5" })}>
          <div className={css({ fontSize: "xs", color: "site.muted", display: "flex", flexDir: "column", gap: "1", textAlign: { md: "right" } })}>
            <span>{copyright}</span>
            {site.footer.legal && <span>{site.footer.legal}</span>}
            <span>{credit}</span>
          </div>
          <TopButton className={css({ display: "grid", placeItems: "center", w: "12", h: "12", rounded: "min(var(--radii-site), 14px)", borderWidth: "1px", borderColor: "site.border", bg: "site.bg", transition: "all .25s", _hover: { bg: "site.text", color: "site.bg", borderColor: "site.text" } })} />
        </div>
      </div>
    </footer>
  );
}

/* --------------------------------------------------------- announce (Garden) */

const Leaf = ({ className }: { className: string }) => (
  <svg viewBox="0 0 200 200" aria-hidden className={className} fill="currentColor">
    <path d="M178 22C90 18 30 60 28 136c-1 18 4 32 10 42 6-24 20-52 44-76-18 30-28 56-30 82 70 4 122-44 126-162Z" />
  </svg>
);

export function SoftFooter() {
  const { site, contact, items, reserve, order, tel, copyright, photos } = useFooter();
  const ig = site.social?.instagram;
  return (
    <footer className={css({ px: { base: "3", md: "5" }, pb: { base: "3", md: "5" }, mt: "16" })}>
      {photos.length >= 3 && (
        <div className={css({ position: "relative", maxW: "88rem", mx: "auto", mb: { base: "3", md: "5" } })}>
          <div className={css({ display: "grid", gridTemplateColumns: { base: "repeat(3, 1fr)", md: "repeat(5, 1fr)" }, gap: { base: "2", md: "4" } })}>
            {photos.map((p, i) => (
              <img
                key={p.src}
                src={resized(p.src, 480, 480)}
                alt={p.alt}
                loading="lazy"
                className={cx(css({ w: "full", aspectRatio: "1", objectFit: "cover", rounded: "calc(var(--radii-site) * 1.1)", display: "block" }), i > 2 && css({ hideBelow: "md" }))}
              />
            ))}
          </div>
          {ig && (
            <a href={ig} target="_blank" rel="noreferrer" className={css({ position: "absolute", top: "50%", left: "50%", translate: "-50% -50%", display: "inline-flex", alignItems: "center", gap: "2", px: "5", py: "3", rounded: "full", bg: "site.bg", color: "site.text", fontWeight: "700", fontSize: "sm", whiteSpace: "nowrap", boxShadow: "0 18px 40px -16px rgba(0,0,0,.45)", transition: "transform .25s", _hover: { transform: "scale(1.05)" } })}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                <path d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.5-1.5h.01" />
              </svg>
              Follow along on Instagram
            </a>
          )}
        </div>
      )}
      <div className={css({ position: "relative", overflow: "hidden", maxW: "88rem", mx: "auto", rounded: "calc(var(--radii-site) * 1.4)", bg: "color-mix(in srgb, var(--colors-site-primary) 14%, var(--colors-site-surface))", color: "site.text", px: { base: "6", md: "14" }, pt: { base: "12", md: "16" }, pb: "6" })}>
        <Leaf className={css({ position: "absolute", right: "-6", top: "-10", w: { base: "40", md: "72" }, color: "site.primary", opacity: 0.09, rotate: "12deg", pointerEvents: "none" })} />
        <div className={css({ position: "relative", display: "grid", gap: "10", gridTemplateColumns: { base: "1fr", md: "1fr 1fr", lg: "1.5fr 0.8fr 1.2fr" } })}>
          <div className={css({ gridColumn: { md: "span 2", lg: "auto" } })}>
            <BrandMark
              where="footer"
              logoClass={css({ h: "16", maxW: "56" })}
              name={<span className={css(headingStyle, { display: "block", fontSize: "clamp(2rem, 4vw, 3.2rem)" })}>{site.name}</span>}
            />
            {site.footer.note && <p className={css({ color: "site.muted", mt: "3", maxW: "36ch", fontSize: "lg" })}>{site.footer.note}</p>}
            <div className={css({ display: "flex", flexWrap: "wrap", gap: "3", mt: "7" })}>
              {reserve && (
                <a href={reserve.href} className={siteButton({})}>
                  {reserve.label}
                </a>
              )}
              {order && (
                <a href={order.href} className={cx(siteButton({ tone: "outline" }))}>
                  {order.label}
                </a>
              )}
            </div>
          </div>
          <nav aria-label="Footer">
            <p className={css({ fontSize: "xs", fontWeight: "700", letterSpacing: "0.12em", textTransform: "uppercase", color: "site.primary", mb: "4" })}>Explore</p>
            <ul className={css({ display: "flex", flexDir: "column", gap: "2.5", fontWeight: "500" })}>
              {items.map((l) => (
                <li key={l.id}>
                  <a href={l.href} className={css({ display: "inline-flex", alignItems: "center", gap: "2", _hover: { color: "site.primary" }, "&:hover span": { opacity: 1, translate: "0" } })}>
                    {l.label}
                    <span aria-hidden className={css({ opacity: 0, translate: "-4px 0", transition: "all .2s", color: "site.primary" })}>→</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          {contact && (
            <div>
              <p className={css({ fontSize: "xs", fontWeight: "700", letterSpacing: "0.12em", textTransform: "uppercase", color: "site.primary", mb: "4" })}>Opening hours</p>
              <div className={css({ display: "flex", flexDir: "column", gap: "2" })}>
                {contact.hours.map((h) => (
                  <div key={h.days} className={css({ bg: "site.bg", rounded: "min(var(--radii-site), 16px)", px: "4", py: "3", display: "flex", justifyContent: "space-between", gap: "3", fontSize: "sm" })}>
                    <span className={css({ color: "site.muted" })}>{h.days}</span>
                    <span className={css({ fontWeight: "700" })}>{h.time}</span>
                  </div>
                ))}
              </div>
              {tel && (
                <a href={tel} className={css({ display: "inline-flex", alignItems: "center", gap: "2", mt: "4", fontWeight: "600", _hover: { color: "site.primary" } })}>
                  <PhoneIcon size={16} /> {contact.phone}
                </a>
              )}
            </div>
          )}
        </div>
        <div className={css({ position: "relative", mt: "12", pt: "5", borderTopWidth: "1px", borderColor: "color-mix(in srgb, var(--colors-site-text) 12%, transparent)", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "4", fontSize: "xs", color: "site.muted" })}>
          <SocialLinks social={site.social} className={css({ color: "site.text" })} />
          {contact?.address && <span>{contact.address.replace(/\n/g, ", ")}</span>}
          <span>
            {copyright}
            {site.footer.legal ? ` · ${site.footer.legal}` : ""} · {credit}
          </span>
          <TopButton className={css({ display: "inline-flex", alignItems: "center", gap: "2", px: "4", py: "2", rounded: "full", bg: "site.bg", color: "site.text", fontWeight: "600", _hover: { color: "site.primary" } })}>
            Top <UpArrow size={14} />
          </TopButton>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------ chips (Pour) */

export function CandyFooter() {
  const { site, contact, items, reserve, order, tel, copyright } = useFooter();
  const chip = css({ display: "inline-flex", alignItems: "center", gap: "2", px: "4", py: "2", rounded: "full", fontSize: "sm", fontWeight: "700", bg: "rgba(255,255,255,.16)", backdropFilter: "blur(4px)" });
  const float = css({ position: "absolute", animation: "float 6s ease-in-out infinite", _motionOff: { animation: "none" }, pointerEvents: "none" });
  return (
    <footer className={css({ position: "relative", mt: "24", color: "white" })}>
      <svg aria-hidden viewBox="0 0 1440 60" preserveAspectRatio="none" className={css({ display: "block", w: "full", h: { base: "8", md: "14" }, mb: "-1px", color: "site.primary" })}>
        <path d="M0 60V30C120 0 240 0 360 30s240 30 360 0 240-30 360 0 240 30 360 0v30Z" fill="currentColor" />
      </svg>
      <div className={css({ position: "relative", overflow: "hidden", bg: "site.primary", px: { base: "5", md: "8" }, pt: { base: "10", md: "16" }, pb: "6" })} style={{ backgroundImage: "radial-gradient(circle at 85% 10%, color-mix(in srgb, var(--colors-site-accent) 70%, transparent), transparent 45%), linear-gradient(160deg, var(--colors-site-primary) 0%, color-mix(in srgb, var(--colors-site-primary) 55%, var(--colors-site-accent)) 100%)" }}>
        <Sticker kind="cup" size={88} className={cx(float, css({ right: { base: "4", md: "6%" }, top: { base: "4", md: "6" }, rotate: "12deg", hideBelow: "sm" }))} />
        <Sticker kind="drop" size={58} className={cx(float, css({ left: { md: "52%" }, bottom: { md: "36" }, rotate: "-10deg", hideBelow: "lg" }))} style={{ animationDelay: "-2s" }} />
        <Sticker kind="sparkle" size={46} className={cx(float, css({ left: { md: "46%" }, top: { md: "8" }, hideBelow: "lg" }))} style={{ animationDelay: "-4s" }} />
        <div className={css({ position: "relative", maxW: "7xl", mx: "auto", display: "grid", gap: { base: "12", lg: "16" }, gridTemplateColumns: { base: "1fr", lg: "1.25fr 1fr" }, alignItems: "center" })}>
          <div>
            <BrandMark
              where="footer"
              logoClass={css({ h: { base: "16", md: "20" }, maxW: "56" })}
              className={css({ gap: "4" })}
              name={<span className={css(headingStyle, { display: "block", fontSize: { base: "2xl", md: "3xl" }, fontWeight: "800" })}>{site.name}</span>}
            />
            <p className={css(headingStyle, { fontSize: "clamp(2.6rem, 6vw, 5.5rem)", lineHeight: "0.92", fontWeight: "800", mt: "6", maxW: "13ch" })}>{site.footer.note || site.name}</p>
            <div className={css({ display: "flex", flexWrap: "wrap", gap: "3", mt: "8" })}>
              {order && (
                <a href={order.href} className={cx(siteButton({ size: "lg" }), css({ bg: "white", color: "site.primary", fontWeight: "800", boxShadow: "0 14px 30px -12px rgba(0,0,0,.35)", _hover: { transform: "translateY(-3px) rotate(-1.5deg)" } }))}>
                  <BagIcon size={18} /> Order now
                </a>
              )}
              {reserve && (
                <a href={reserve.href} className={cx(siteButton({ size: "lg" }), css({ bg: "rgba(255,255,255,.16)", color: "white", fontWeight: "800" }))}>
                  {reserve.label}
                </a>
              )}
            </div>
          </div>
          {contact && (
            <div className={css({ position: "relative", bg: "site.bg", color: "site.text", rounded: "calc(var(--radii-site) * 1.2)", p: { base: "6", md: "8" }, rotate: { lg: "2deg" }, boxShadow: "0 30px 60px -24px rgba(0,0,0,.45)" })}>
              <span aria-hidden className={css({ position: "absolute", top: "-3", left: "50%", translate: "-50% 0", w: "24", h: "6", rounded: "sm", bg: "color-mix(in srgb, var(--colors-site-accent) 45%, white)", opacity: 0.85, rotate: "-3deg" })} />
              <p className={css({ fontSize: "xs", fontWeight: "800", letterSpacing: "0.12em", textTransform: "uppercase", color: "site.primary" })}>Grab yours</p>
              {contact.address && <p className={css(headingStyle, { fontSize: "2xl", fontWeight: "800", mt: "2", lineHeight: "1.15", whiteSpace: "pre-line" })}>{contact.address}</p>}
              {tel && (
                <a href={tel} className={css({ display: "inline-flex", alignItems: "center", gap: "2", mt: "3", fontWeight: "700", _hover: { color: "site.primary" } })}>
                  <PhoneIcon size={16} /> {contact.phone}
                </a>
              )}
              <ul className={css({ display: "flex", flexDir: "column", gap: "2", mt: "6" })}>
                {contact.hours.map((h) => (
                  <li key={h.days} className={css({ display: "flex", justifyContent: "space-between", gap: "3", px: "4", py: "2.5", rounded: "full", bg: "site.surface", boxShadow: "inset 0 0 0 1px var(--colors-site-border)", fontSize: "sm" })}>
                    <span className={css({ color: "site.muted", fontWeight: "600" })}>{h.days}</span>
                    <span className={css({ fontWeight: "800", fontVariantNumeric: "tabular-nums" })}>{h.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <nav aria-label="Footer" className={css({ gridColumn: { lg: "span 2" }, display: "flex", flexWrap: "wrap", gap: "2", pt: "8", borderTopWidth: "2px", borderStyle: "dashed", borderColor: "rgba(255,255,255,.3)" })}>
            {items.map((l, i) => (
              <a
                key={l.id}
                href={l.href}
                className={cx(chip, css({ transition: "transform .3s cubic-bezier(.2,.9,.2,1.4), background .2s, color .2s", _hover: { bg: "white", color: "site.primary", transform: "scale(1.08)" } }))}
                style={{ rotate: `${[-2, 1.5, -1, 2][i % 4]}deg` }}
              >
                {l.label}
              </a>
            ))}
          </nav>
        </div>
        <div className={css({ position: "relative", maxW: "7xl", mx: "auto", mt: "12", pt: "5", borderTopWidth: "1px", borderColor: "rgba(255,255,255,.22)", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "4", fontSize: "xs", fontWeight: "600" })}>
          <SocialLinks social={site.social} />
          <span className={css({ opacity: 0.85 })}>
            {copyright}
            {site.footer.legal ? ` · ${site.footer.legal}` : ""} · {credit}
          </span>
          <TopButton className={css({ display: "grid", placeItems: "center", w: "12", h: "12", rounded: "full", bg: "white", color: "site.primary", boxShadow: "0 10px 24px -10px rgba(0,0,0,.4)", transition: "transform .3s cubic-bezier(.2,.9,.2,1.4)", _hover: { transform: "translateY(-4px) scale(1.06)" } })} />
        </div>
      </div>
    </footer>
  );
}

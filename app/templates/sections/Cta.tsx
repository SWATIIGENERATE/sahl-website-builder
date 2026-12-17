import { css, cx } from "styled-system/css";
import { PreorderCta } from "./Velvet";
import { DashCta } from "./Basket";
import { InkCta } from "./Umami";
import { SmokeCta } from "./Smoke";
import { FolioBooking } from "./Verso";
import { resized } from "~/lib/site/images";
import type { SectionOf } from "~/lib/site/schema";
import { canReserve, sectionFor } from "~/lib/site/pages";
import { useSite, useSiteLinks } from "../context";
import { Ornament } from "../Ornament";
import { ReservationForm } from "../Reservation";
import { InvitationBooking } from "./Editorial";
import { BlobCta, PanelBooking, SplitCta } from "./Kits";
import { coverImage, eyebrow, headingStyle, panelCard, siteButton } from "../ui";

/** Full-width photo band with one call to action. */
export function Cta({ section }: { section: SectionOf<"cta"> }) {
  const links = useSiteLinks();
  const { site } = useSite();
  if (section.variant === "folio") return <FolioBooking section={section} />;
  if (section.variant === "preorder") return <PreorderCta section={section} />;
  if (section.variant === "dash") return <DashCta section={section} />;
  if (section.variant === "ink") return <InkCta section={section} />;
  if (section.variant === "smoke") return <SmokeCta section={section} />;
  if (section.variant === "invitation") return <InvitationBooking section={section} />;
  if (section.variant === "split") return <SplitCta section={section} />;
  if (section.variant === "panel") return <PanelBooking section={section} />;
  if (section.variant === "blob") return <BlobCta section={section} />;
  if (section.variant === "booking" && canReserve(site)) return <Booking section={section} />;
  return (
    <section className={css({ px: { base: "3", md: "5" }, py: "6" })}>
      <div
        className={css({
          position: "relative",
          overflow: "hidden",
          rounded: "calc(var(--radii-site) * 1.5)",
          minH: { base: "420px", md: "520px" },
          display: "grid",
          placeItems: "center",
          textAlign: "center",
          color: "white",
          bg: "site.primary",
          px: "6",
        })}
      >
        {section.image && (
          <img src={resized(section.image, 1800)} alt="" loading="lazy" className={cx(coverImage, css({ position: "absolute", inset: "0" }))} />
        )}
        <div className={css({ position: "absolute", inset: "0", bg: "rgba(0,0,0,.5)" })} />
        <div data-reveal className={css({ position: "relative", maxW: "3xl" })}>
          <h2 className={css(headingStyle, { fontSize: "clamp(2.2rem, 5vw, 4.5rem)" })}>{section.heading}</h2>
          {section.text && <p className={css({ fontSize: "lg", opacity: 0.85, mt: "5" })}>{section.text}</p>}
          {section.ctaLabel && (
            <a href={links.menu} className={css(siteButton.raw({ size: "lg" }), { mt: "9" })}>
              {section.ctaLabel}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

/** Table booking on the home page: opening hours over a photo, and the booking form on a card. */
function Booking({ section }: { section: SectionOf<"cta"> }) {
  const { site } = useSite();
  const contact = sectionFor(site, "contact");
  return (
    <section
      id="book"
      className={css({ position: "relative", color: "white", py: { base: "16", md: "28" }, px: { base: "5", md: "8" }, bg: "#14110e", bgSize: "cover", bgPosition: "center", isolation: "isolate" })}
      style={section.image ? { backgroundImage: `url("${resized(section.image, 2000)}")` } : undefined}
    >
      <div aria-hidden className={css({ position: "absolute", inset: "0", zIndex: "-1" })} style={{ background: "linear-gradient(90deg, rgba(12,10,8,.88) 0%, rgba(12,10,8,.7) 50%, rgba(12,10,8,.45) 100%)" }} />
      <div className={css({ maxW: "7xl", mx: "auto", display: "grid", gap: { base: "10", lg: "20" }, gridTemplateColumns: { base: "1fr", lg: "1fr 1.05fr" }, alignItems: "center" })}>
        <div data-reveal>
          <p className={cx(eyebrow, css({ color: "site.accent!" }))}>Reservations</p>
          <h2 className={css(headingStyle, { fontSize: "clamp(2.2rem, 4.6vw, 4rem)", lineHeight: "1.06" })}>{section.heading}</h2>
          <Ornament always className={css({ my: "7" })} />
          {section.text && <p className={css({ fontSize: { base: "md", md: "lg" }, opacity: 0.85, maxW: "46ch", lineHeight: "1.7" })}>{section.text}</p>}
          {contact && contact.hours.length > 0 && (
            <dl className={css({ mt: "9", display: "grid", gap: "3", maxW: "sm" })}>
              {contact.hours.map((h) => (
                <div key={h.days} className={css({ display: "flex", justifyContent: "space-between", gap: "4", pb: "3", borderBottomWidth: "1px", borderColor: "rgba(255,255,255,.18)", fontSize: "sm" })}>
                  <dt className={css({ opacity: 0.75 })}>{h.days}</dt>
                  <dd className={css({ fontWeight: "600" })}>{h.time}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <div data-reveal style={{ transitionDelay: "120ms" }} className={cx(panelCard, css({ color: "site.text", boxShadow: "0 40px 80px -30px rgba(0,0,0,.6)" }))}>
          <ReservationForm />
        </div>
      </div>
    </section>
  );
}

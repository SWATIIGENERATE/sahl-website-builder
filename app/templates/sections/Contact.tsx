import { css, cx } from "styled-system/css";
import { BoxContact } from "./Velvet";
import { DashContact } from "./Basket";
import { InkContact } from "./Umami";
import { SmokeContact } from "./Smoke";
import { FolioContact } from "./Verso";
import type { SectionOf } from "~/lib/site/schema";
import { useSite } from "../context";
import { SocialLinks } from "../Social";
import { ColumnsContact } from "./Editorial";
import { ChipsContact, MapCardContact, PosterContact, TicketContact } from "./Kits";
import { eyebrow, headingStyle, sectionInner, sectionWrap, siteButton } from "../ui";

export function Contact({ section }: { section: SectionOf<"contact"> }) {
  switch (section.variant) {
    case "folio":
      return <FolioContact section={section} />;
    case "box":
      return <BoxContact section={section} />;
    case "dash":
      return <DashContact section={section} />;
    case "ink":
      return <InkContact section={section} />;
    case "smoke":
      return <SmokeContact section={section} />;
    case "columns":
      return <ColumnsContact section={section} />;
    case "poster":
      return <PosterContact section={section} />;
    case "ticket":
      return <TicketContact section={section} />;
    case "mapcard":
      return <MapCardContact section={section} />;
    case "chips":
      return <ChipsContact section={section} />;
  }
  return <SplitContact section={section} />;
}

function SplitContact({ section }: { section: SectionOf<"contact"> }) {
  const { site } = useSite();
  const wa = section.whatsapp.replace(/[^\d]/g, "");
  const showMap = section.showMap !== false && section.address.trim().length > 0;
  const mapQuery = encodeURIComponent(`${site.name}, ${section.address.replace(/\n/g, ", ")}`);
  return (
    <section id="contact" className={sectionWrap}>
      <div className={cx(sectionInner, css({ display: "grid", gap: { base: "12", md: "20" }, gridTemplateColumns: { base: "1fr", md: "1.2fr 1fr" } }))}>
        <div data-reveal>
          <p className={eyebrow}>{section.heading ? "Contact" : "Address"}</p>
          {section.heading && <h2 className={css(headingStyle, { fontSize: "clamp(2.2rem, 5vw, 4.25rem)", mb: "8" })}>{section.heading}</h2>}
          <p className={css({ fontSize: { base: "lg", md: "xl" }, maxW: "32ch", whiteSpace: "pre-line" })}>{section.address}</p>
          <div className={css({ display: "flex", flexWrap: "wrap", gap: "3", mt: "8" })}>
            {section.phone && (
              <a href={`tel:${section.phone.replace(/\s/g, "")}`} className={siteButton({ tone: "outline" })}>
                {section.phone}
              </a>
            )}
            {wa && (
              <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className={siteButton({ tone: "outline" })}>
                WhatsApp
              </a>
            )}
            {section.email && (
              <a href={`mailto:${section.email}`} className={siteButton({ tone: "outline" })}>
                {section.email}
              </a>
            )}
            {section.address && (
              <a href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noreferrer" className={siteButton({ tone: "outline" })}>
                Directions
              </a>
            )}
          </div>
          <SocialLinks social={site.social} className={css({ mt: "6" })} />
        </div>
        <div data-reveal style={{ transitionDelay: "120ms" }}>
          <p className={eyebrow}>Opening hours</p>
          <dl className={css({ borderTopWidth: "1px", borderColor: "site.border" })}>
            {section.hours.map((h, i) => (
              <div key={i} className={css({ display: "flex", justifyContent: "space-between", gap: "4", py: "5", borderBottomWidth: "1px", borderColor: "site.border" })}>
                <dt className={css({ color: "site.muted" })}>{h.days}</dt>
                <dd className={css({ fontWeight: "600" })}>{h.time}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      {showMap && (
        <div data-reveal className={cx(sectionInner, css({ mt: { base: "12", md: "16" } }))}>
          <iframe
            title={`Map to ${site.name}`}
            src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className={css({ display: "block", w: "full", h: { base: "280px", md: "380px" }, border: "0", rounded: "site", filter: "grayscale(.25)" })}
          />
        </div>
      )}
    </section>
  );
}

import { checkoutOptions } from "~/lib/site/checkout";
import { orderingOn } from "~/lib/site/pages";
import type { ReactNode } from "react";
import { css, cx } from "styled-system/css";
import { resized } from "~/lib/site/images";
import { pageInfo, sectionFor, type PageId } from "~/lib/site/pages";
import type { SectionOf, SiteConfig } from "~/lib/site/schema";
import { useSite } from "./context";
import { defaultReservation, ReservationForm } from "./Reservation";
import { About } from "./sections/About";
import { Contact } from "./sections/Contact";
import { Cta } from "./sections/Cta";
import { Gallery } from "./sections/Gallery";
import { Highlights } from "./sections/Highlights";
import { Menu } from "./sections/Menu";
import { Offers } from "./sections/Offers";
import { Testimonials } from "./sections/Testimonials";
import { coverImage, eyebrow, headingStyle, panelCard, sectionInner } from "./ui";

/** Title band at the top of every inner page, in the site's own fonts and colours. */
export function PageHero({ title, intro, image, centered }: { title: string; intro?: string; image?: string; centered?: boolean }) {
  const { site } = useSite();
  return (
    <div className={css({ px: { base: "5", md: "8" }, pt: { base: "10", md: "16" }, pb: { base: "6", md: "10" } })}>
      <div className={cx(sectionInner, centered ? css({ textAlign: "center" }) : undefined)}>
        <p data-reveal className={eyebrow}>
          {site.name}
        </p>
        <h1 data-reveal className={css(headingStyle, { fontSize: "clamp(2.6rem, 7vw, 5.5rem)" })}>
          {title}
        </h1>
        {intro && (
          <p data-reveal className={cx(css({ color: "site.muted", mt: "4", fontSize: { base: "md", md: "lg" }, maxW: "52ch", lineHeight: "1.6" }), centered ? css({ mx: "auto" }) : undefined)}>
            {intro}
          </p>
        )}
        {image && (
          <div data-reveal className={css({ mt: { base: "8", md: "12" }, aspectRatio: { base: "4 / 3", md: "21 / 8" }, overflow: "hidden", rounded: "site" })}>
            <img src={resized(image, 1800)} alt="" className={coverImage} />
          </div>
        )}
      </div>
    </div>
  );
}

const firstImage = (site: SiteConfig) =>
  sectionFor(site, "cta")?.image || sectionFor(site, "hero")?.image || sectionFor(site, "about")?.image || undefined;

/** The content of one page. Home is handled by SiteRenderer. */
export function PageContent({ page }: { page: Exclude<PageId, "home"> }) {
  const { site, store } = useSite();
  const about = sectionFor(site, "about");
  const highlights = sectionFor(site, "highlights");
  const testimonials = sectionFor(site, "testimonials");
  const gallery = sectionFor(site, "gallery");
  const offers = sectionFor(site, "offers");
  const contact = sectionFor(site, "contact");
  const cta = sectionFor(site, "cta");
  const ctaBlock = cta ? <Cta section={cta} /> : null;

  switch (page) {
    case "menu": {
      const section: SectionOf<"menu"> = sectionFor(site, "menu") ?? { id: "menu", type: "menu", visible: true, variant: "grid", eyebrow: "", heading: "Menu" };
      const orderTypes = (orderingOn(site) ? checkoutOptions(site, store).orderTypes : []).map((t) => t.replace("_", " ").toLowerCase()).join(" · ");
      return (
        <>
          <div className={css({ px: { base: "5", md: "8" }, pt: { base: "8", md: "14" }, pb: { base: "4", md: "6" }, textAlign: section.variant === "list" || section.variant === "course" ? "center" : "left" })}>
            <div className={sectionInner}>
              <p className={eyebrow}>{site.name}</p>
              <h1 className={css(headingStyle, { fontSize: "clamp(2.6rem, 7vw, 5.5rem)" })}>{section.heading || "Menu"}</h1>
              <p className={css({ color: "site.muted", mt: "4", textTransform: "capitalize" })}>{orderTypes}</p>
            </div>
          </div>
          <Menu section={{ ...section, eyebrow: "", heading: "" }} full />
        </>
      );
    }
    case "about":
      return (
        <>
          <PageHero title={pageInfo.about.title} intro={site.tagline} />
          {about && <About section={about} />}
          {highlights && <Highlights section={highlights} />}
          {testimonials && testimonials.items.length > 0 && <Testimonials section={{ ...testimonials, items: testimonials.items.slice(0, 3) }} />}
          {ctaBlock}
        </>
      );
    case "gallery":
      return (
        <>
          <PageHero title={gallery?.heading || pageInfo.gallery.title} intro={`A look inside ${site.name}: the food, the room and the people.`} />
          {gallery && <Gallery section={{ ...gallery, heading: "" }} />}
          {ctaBlock}
        </>
      );
    case "reviews":
      return (
        <>
          <PageHero title={testimonials?.heading || pageInfo.reviews.title} intro={`Kind words from guests of ${site.name}.`} />
          {testimonials && <Testimonials section={{ ...testimonials, heading: "" }} grid />}
          {ctaBlock}
        </>
      );
    case "offers":
      return (
        <>
          <PageHero title={offers?.heading || pageInfo.offers.title} intro="Deals you can use when you order online. Add the code at checkout, or show it when you visit." />
          {offers && <Offers section={{ ...offers, heading: "", variant: offers.variant === "banner" ? "cards" : offers.variant }} />}
          {ctaBlock}
        </>
      );
    case "contact":
      return (
        <>
          <PageHero title={pageInfo.contact.title} intro={site.tagline} />
          {contact && <Contact section={{ ...contact, heading: "" }} />}
        </>
      );
    case "reserve": {
      const r = site.reservation ?? defaultReservation;
      return <ReservePage title={r.heading} intro={r.text} image={firstImage(site)} hours={contact?.hours ?? []} address={contact?.address ?? ""} phone={contact?.phone ?? ""} />;
    }
  }
}

function ReservePage({ title, intro, image, hours, address, phone }: { title: string; intro: string; image?: string; hours: { days: string; time: string }[]; address: string; phone: string }) {
  return (
    <div className={css({ px: { base: "5", md: "8" }, pt: { base: "10", md: "16" }, pb: { base: "16", md: "28" } })}>
      <div className={cx(sectionInner, css({ display: "grid", gap: { base: "10", lg: "16" }, gridTemplateColumns: { base: "1fr", lg: "1fr 1.1fr" }, alignItems: "start" }))}>
        <div>
          <PageIntro title={title} intro={intro} />
          {image && (
            <div data-reveal className={css({ mt: "8", aspectRatio: "4 / 3", overflow: "hidden", rounded: "site", hideBelow: "lg" })}>
              <img src={resized(image, 1000)} alt="" className={coverImage} />
            </div>
          )}
          <InfoList hours={hours} address={address} phone={phone} />
        </div>
        <div data-reveal className={panelCard}>
          <ReservationForm />
        </div>
      </div>
    </div>
  );
}

function PageIntro({ title, intro }: { title: string; intro: string }) {
  const { site } = useSite();
  return (
    <>
      <p data-reveal className={eyebrow}>
        {site.name}
      </p>
      <h1 data-reveal className={css(headingStyle, { fontSize: "clamp(2.6rem, 6vw, 4.75rem)" })}>
        {title}
      </h1>
      <p data-reveal className={css({ color: "site.muted", mt: "4", fontSize: { base: "md", md: "lg" }, maxW: "44ch", lineHeight: "1.6" })}>
        {intro}
      </p>
    </>
  );
}

function InfoList({ hours, address, phone }: { hours: { days: string; time: string }[]; address: string; phone: string }): ReactNode {
  if (!hours.length && !address && !phone) return null;
  return (
    <dl className={css({ mt: "8", display: "grid", gap: "5", fontSize: "sm" })}>
      {hours.length > 0 && (
        <div>
          <dt className={eyebrow}>Opening hours</dt>
          {hours.map((h, i) => (
            <dd key={i} className={css({ display: "flex", justifyContent: "space-between", gap: "4", py: "2", borderBottomWidth: "1px", borderColor: "site.border", maxW: "sm" })}>
              <span className={css({ color: "site.muted" })}>{h.days}</span>
              <span className={css({ fontWeight: "600" })}>{h.time}</span>
            </dd>
          ))}
        </div>
      )}
      {address && (
        <div>
          <dt className={eyebrow}>Address</dt>
          <dd className={css({ whiteSpace: "pre-line" })}>{address}</dd>
        </div>
      )}
      {phone && (
        <div>
          <dt className={eyebrow}>Phone</dt>
          <dd>
            <a href={`tel:${phone.replace(/\s/g, "")}`} className={css({ fontWeight: "600" })}>
              {phone}
            </a>
          </dd>
        </div>
      )}
    </dl>
  );
}

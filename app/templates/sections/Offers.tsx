import { css, cx } from "styled-system/css";
import { TagOffers } from "./Velvet";
import { DashOffers } from "./Basket";
import { InkOffers } from "./Umami";
import { SmokeOffers } from "./Smoke";
import { FolioOffers } from "./Verso";
import { resized } from "~/lib/site/images";
import type { SectionOf } from "~/lib/site/schema";
import { useOrdering, useSiteLinks } from "../context";
import { coverImage, headingStyle, sectionHeading, sectionInner, sectionWrap, siteButton } from "../ui";
import { CouponOffers, RowsOffers, StickerOffers } from "./Kits";

function Code({ code }: { code: string }) {
  if (!code) return null;
  return (
    <span
      className={css({
        display: "inline-flex",
        alignItems: "center",
        gap: "2",
        fontFamily: "ui-monospace, monospace",
        fontSize: "sm",
        fontWeight: "600",
        letterSpacing: "0.08em",
        px: "3",
        py: "1.5",
        rounded: "var(--site-pill)",
        borderWidth: "1.5px",
        borderStyle: "dashed",
        borderColor: "currentColor",
      })}
    >
      {code}
    </span>
  );
}

export function Offers({ section }: { section: SectionOf<"offers"> }) {
  if (section.variant === "folio") return <FolioOffers section={section} />;
  if (section.items.length === 0) return null;
  if (section.variant === "tags") return <TagOffers section={section} />;
  if (section.variant === "dash") return <DashOffers section={section} />;
  if (section.variant === "ink") return <InkOffers section={section} />;
  if (section.variant === "smoke") return <SmokeOffers section={section} />;
  if (section.variant === "coupon") return <CouponOffers section={section} />;
  if (section.variant === "sticker") return <StickerOffers section={section} />;
  if (section.variant === "rows") return <RowsOffers section={section} />;
  return (
    <section id="offers" className={sectionWrap}>
      <div className={sectionInner}>
        {section.variant === "banner" ? <Banner section={section} /> : <Cards section={section} />}
      </div>
    </section>
  );
}

/** One big promotion with a photo, in the accent colour. */
function Banner({ section }: { section: SectionOf<"offers"> }) {
  const offer = section.items[0]!;
  const links = useSiteLinks();
  const ordering = useOrdering();
  return (
    <div
      data-reveal
      className={css({
        display: "grid",
        gridTemplateColumns: { base: "1fr", lg: "1.1fr 1fr" },
        bg: "site.accent",
        // Dark text on the accent in both colour schemes.
        color: "light-dark(var(--colors-site-text), var(--colors-site-bg))",
        rounded: "calc(var(--radii-site) * 1.5)",
        overflow: "hidden",
      })}
    >
      <div className={css({ p: { base: "8", md: "14" }, display: "flex", flexDir: "column", justifyContent: "center", alignItems: "flex-start", gap: "5" })}>
        <p className={css({ fontSize: "xs", fontWeight: "700", letterSpacing: "0.22em", textTransform: "uppercase" })}>{section.heading}</p>
        <h2 className={css(headingStyle, { fontSize: "clamp(2.2rem, 4.5vw, 4rem)" })}>{offer.title}</h2>
        <p className={css({ fontSize: "lg", maxW: "40ch", opacity: 0.8 })}>{offer.description}</p>
        <div className={css({ display: "flex", gap: "4", alignItems: "center", flexWrap: "wrap", mt: "2" })}>
          <a href={links.menu} className={siteButton({ size: "lg" })}>{ordering ? "Order now" : "See the menu"}</a>
          <Code code={offer.code} />
        </div>
      </div>
      {offer.image && (
        <div className={css({ minH: { base: "240px", md: "320px" }, overflow: "hidden", order: { base: -1, lg: 0 } })}>
          <img src={resized(offer.image, 1000)} alt="" className={cx(coverImage, css({ transition: "transform 1.2s", _hover: { transform: "scale(1.05)" } }))} />
        </div>
      )}
    </div>
  );
}

/** Photo cards, one per offer. */
function Cards({ section }: { section: SectionOf<"offers"> }) {
  return (
    <>
      {section.heading && (
        <h2 className={sectionHeading} data-reveal>
          {section.heading}
        </h2>
      )}
      <ul className={css({ display: "grid", gap: "6", gridTemplateColumns: { base: "1fr", md: "repeat(2, 1fr)" } })}>
        {section.items.map((offer, i) => (
          <li key={i} data-reveal style={{ transitionDelay: `${i * 100}ms` }}>
            <div
              className={css({
                position: "relative",
                rounded: "site",
                overflow: "hidden",
                minH: "340px",
                display: "flex",
                alignItems: "flex-end",
                color: "white",
                bg: "site.primary",
                "& img": { transition: "transform 1.2s cubic-bezier(.2,.7,.2,1)" },
                "&:hover img": { transform: "scale(1.06)" },
              })}
            >
              {offer.image && <img src={resized(offer.image, 900)} alt="" className={cx(coverImage, css({ position: "absolute", inset: "0" }))} />}
              <div className={css({ position: "absolute", inset: "0", bg: "linear-gradient(180deg, transparent 30%, rgba(0,0,0,.78))" })} />
              <div className={css({ position: "relative", p: "8", display: "flex", flexDir: "column", gap: "3", alignItems: "flex-start" })}>
                <h3 className={css(headingStyle, { fontSize: { base: "2xl", md: "3xl" } })}>{offer.title}</h3>
                <p className={css({ opacity: 0.85, maxW: "40ch" })}>{offer.description}</p>
                <Code code={offer.code} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

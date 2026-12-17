import { css, cx } from "styled-system/css";
import { CameoGallery } from "./Velvet";
import { DashGallery } from "./Basket";
import { InkGallery } from "./Umami";
import { SmokeGallery } from "./Smoke";
import { FolioGallery } from "./Verso";
import { resized } from "~/lib/site/images";
import type { SectionOf } from "~/lib/site/schema";
import { useSite } from "../context";
import { coverImage, sectionHeading, sectionInner, sectionWrap } from "../ui";
import { FilmstripGallery } from "./Editorial";
import { MarqueeGallery, MasonryGallery, ScatterGallery, SquaresGallery } from "./Kits";

/** Mosaic of photos. The first one is large. */
export function Gallery({ section }: { section: SectionOf<"gallery"> }) {
  const { page } = useSite();
  switch (section.variant) {
    case "folio":
      return <FolioGallery section={section} />;
    case "cameo":
      return <CameoGallery section={section} />;
    case "dash":
      return <DashGallery section={section} />;
    case "ink":
      return <InkGallery section={section} />;
    case "smoke":
      return <SmokeGallery section={section} />;
    case "filmstrip":
      return <FilmstripGallery section={section} page={page === "gallery"} />;
    case "scatter":
      return <ScatterGallery section={section} />;
    case "squares":
      return <SquaresGallery section={section} />;
    case "masonry":
      return <MasonryGallery section={section} />;
    // On the Gallery page every photo is shown still, as a masonry.
    case "marquee":
      return page === "gallery" ? <MasonryGallery section={section} /> : <MarqueeGallery section={section} />;
  }
  return <Mosaic section={section} />;
}

function Mosaic({ section }: { section: SectionOf<"gallery"> }) {
  const images = section.images.filter((i) => i.src);
  if (images.length === 0) return null;
  // The big first photo takes 4 cells; widen the last photo so rows end flush.
  const n = images.length;
  const widenLast = n > 1 && (n - 1) % 4 === 3;
  return (
    <section id="gallery" className={sectionWrap}>
      <div className={sectionInner}>
        {section.heading && (
          <h2 data-reveal className={sectionHeading}>
            {section.heading}
          </h2>
        )}
        <ul
          className={css({
            display: "grid",
            gap: { base: "3", md: "4" },
            gridTemplateColumns: { base: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
            gridAutoRows: { base: "160px", md: "240px" },
          })}
        >
          {images.map((img, i) => (
            <li
              key={i}
              data-reveal
              style={{ transitionDelay: `${(i % 4) * 90}ms` }}
              className={css({
                overflow: "hidden",
                rounded: "site",
                gridColumn: i === 0 || (widenLast && i === n - 1) ? "span 2" : undefined,
                gridRow: i === 0 ? "span 2" : undefined,
                "& img": { transition: "transform 1.2s cubic-bezier(.2,.7,.2,1)" },
                "&:hover img": { transform: "scale(1.07)" },
              })}
            >
              <img src={resized(img.src, i === 0 ? 1200 : 700)} alt={img.alt} loading="lazy" className={cx(coverImage)} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

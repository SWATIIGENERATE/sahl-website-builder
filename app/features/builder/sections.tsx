import type { ReactNode } from "react";
import { photos } from "~/lib/site/images";
import type { Section, SectionOf, SectionType } from "~/lib/site/schema";

export const sectionLabels: Record<SectionType, { name: string; about: string }> = {
  hero: { name: "Hero", about: "The first thing visitors see" },
  highlights: { name: "Highlights", about: "Short facts like delivery time" },
  marquee: { name: "Scrolling text", about: "A moving band of words" },
  offers: { name: "Offers", about: "Deals and promo codes" },
  menu: { name: "Menu preview", about: "A few dishes and a link to the full menu" },
  about: { name: "About", about: "Your story" },
  gallery: { name: "Gallery", about: "Photos of food and place" },
  testimonials: { name: "Reviews", about: "What guests say" },
  cta: { name: "Call to action", about: "Big photo with one button" },
  contact: { name: "Contact and hours", about: "Address, phone and opening hours" },
};

/** One-line summary shown under each section in the list. */
export function sectionSummary(s: Section): string {
  switch (s.type) {
    case "hero":
      return { image: "Full-screen photo", split: "Text and photo", product: "Brand colour, spinning product", typographic: "Big type, animated badge", showcase: "Full-screen photos, centred", stage: "Drinks spinning on a stage", editorial: "Big serif type, arched photo", folio: "Split screen, photo half", cloche: "Cake under a lifting glass cloche", dash: "Order card, round plate photo", ink: "Brush ring round the bowl", smoke: "Smoke, giant type, thermometer" }[s.variant];
    case "menu":
      return { grid: "Photo cards", list: "Elegant list", tiles: "Photo tiles", classic: "Bistro list with tabs", cups: "Cups that tilt and spin", course: "Printed menu, by course", rows: "Soft rounded rows", folio: "Numbered categories", vitrine: "Cakes on vitrine shelves", dash: "Round categories, dish cards", ink: "Bento box by category", smoke: "Chalkboard with tabs" }[s.variant];
    case "offers":
      return `${s.items.length} offer${s.items.length === 1 ? "" : "s"} · ${s.variant}`;
    case "about":
      return { split: "Photo and text", statement: "Big statement", collage: "Two photos and a badge", reveal: "Lights up word by word", chapter: "Drop-cap story, wide photo", overlap: "Story card over a photo", folio: "Numbered story", atelier: "Doily-cut photo, drop cap, signature", dash: "Rounded photo and story", ink: "Hanging scroll photo", smoke: "Taped photos, big story" }[s.variant];
    case "gallery":
      return `${s.images.length} photos · ${s.variant ?? "mosaic"}`;
    case "testimonials":
      return `${s.items.length} reviews`;
    case "highlights":
      return s.variant === "steps" ? `${s.items.length} steps, told on scroll` : `${s.items.length} facts`;
    case "marquee":
      return s.items.slice(0, 3).join(" · ");
    case "cta":
      return s.heading;
    case "contact":
      return s.phone || s.address.split("\n")[0] || "";
  }
}

let counter = 0;
const newId = (type: string) => `${type}-${Date.now().toString(36)}${counter++}`;

/** Starter content for a section added from the builder. */
export function newSection(type: SectionType): Section {
  const base = { id: newId(type), visible: true };
  switch (type) {
    case "hero":
      return { ...base, type, variant: "split", eyebrow: "", heading: "Welcome", subheading: "", ctaLabel: "Order now", secondaryCtaLabel: "", image: photos.restaurantInterior, badgeText: "" };
    case "highlights":
      return { ...base, type, items: [{ title: "30 min", text: "Average delivery time" }, { title: "Fresh", text: "Cooked to order" }, { title: "4.8 ★", text: "From our guests" }] };
    case "marquee":
      return { ...base, type, items: ["Fresh", "Local", "Made to order"] };
    case "offers":
      return { ...base, type, variant: "cards", heading: "Offers", items: [{ title: "10% off your first order", description: "Use the code at checkout.", code: "HELLO10", image: photos.brunchTable }] };
    case "menu":
      return { ...base, type, variant: "grid", eyebrow: "", heading: "Menu" };
    case "about":
      return { ...base, type, variant: "split", eyebrow: "Our story", heading: "About us", body: "Tell guests who you are and what you love to cook.", image: photos.chefChopping };
    case "gallery":
      return { ...base, type, heading: "Gallery", images: [{ src: photos.restaurantInterior, alt: "Dining room" }, { src: photos.brunchTable, alt: "Food" }, { src: photos.chefChopping, alt: "Kitchen" }, { src: photos.coffeeTable, alt: "Coffee" }] };
    case "testimonials":
      return { ...base, type, heading: "What guests say", items: [{ quote: "Lovely food and friendly service.", author: "Guest" }] };
    case "cta":
      return { ...base, type, heading: "Hungry? Order now", text: "Pickup and delivery, straight from our kitchen.", ctaLabel: "Order now", image: photos.restaurantInterior2 };
    case "contact":
      return { ...base, type, heading: "Visit us", address: "", phone: "", whatsapp: "", email: "", hours: [{ days: "Every day", time: "11:00 to 23:00" }] };
  }
}

/** Sections a site should have only once. */
export const singleUse: SectionType[] = ["hero", "menu", "contact"];

// Little drawings of each layout, for the layout pickers.
const S = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 160 100" width="100%" height="100%" fill="currentColor" aria-hidden>
    {children}
  </svg>
);
const line = (x: number, y: number, w: number, h = 5, o = 0.5) => <rect x={x} y={y} width={w} height={h} rx={2} opacity={o} />;

export const heroSketches: Record<SectionOf<"hero">["variant"], ReactNode> = {
  dash: (
    <S>
      {line(10, 22, 20, 5, 0.6)}
      {line(10, 32, 60, 9, 0.9)}
      {line(10, 46, 44, 9, 0.9)}
      <rect x="10" y="62" width="62" height="12" rx="6" opacity=".35" />
      <rect x="50" y="64" width="20" height="8" rx="4" />
      <circle cx="118" cy="50" r="30" opacity=".4" />
      <rect x="96" y="70" width="46" height="16" rx="5" opacity=".7" />
    </S>
  ),
  ink: (
    <S>
      <rect x="8" y="14" width="2" height="70" opacity=".5" />
      {line(18, 30, 54, 9, 0.9)}
      {line(18, 44, 42, 9, 0.9)}
      <rect x="18" y="64" width="26" height="9" />
      <circle cx="116" cy="50" r="26" opacity=".35" />
      <circle cx="116" cy="50" r="32" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="170 40" />
      <rect x="132" y="70" width="12" height="12" />
    </S>
  ),
  smoke: (
    <S>
      <rect x="0" y="0" width="160" height="100" opacity=".25" />
      {line(10, 40, 70, 14, 0.95)}
      {line(10, 58, 54, 14, 0.95)}
      <rect x="10" y="80" width="30" height="8" />
      <circle cx="134" cy="66" r="15" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M134 66l8-8" stroke="currentColor" strokeWidth="2" />
    </S>
  ),
  cloche: (
    <S>
      {line(10, 30, 56, 9, 0.9)}
      {line(10, 44, 44, 9, 0.9)}
      {line(10, 60, 40, 4)}
      <rect x="10" y="70" width="28" height="8" rx="4" />
      <circle cx="118" cy="60" r="18" opacity=".4" />
      <path d="M94 56a24 24 0 0 1 48 0Z" fill="none" stroke="currentColor" strokeWidth="1.5" transform="rotate(-12 142 56) translate(0 -20)" />
      <path d="M98 82h40M114 82l-2 8h12l-2-8" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </S>
  ),
  folio: (
    <S>
      <rect x="0" y="0" width="72" height="100" opacity=".35" />
      {line(8, 82, 22, 9, 0.9)}
      {line(84, 30, 64, 9, 0.9)}
      {line(84, 44, 52, 9, 0.9)}
      {line(84, 60, 44, 4)}
      <rect x="84" y="70" width="26" height="8" rx="2" />
    </S>
  ),
  stage: (
    <S>
      {line(10, 30, 58, 9, 0.9)}
      {line(10, 44, 46, 9, 0.9)}
      {line(10, 60, 40, 5)}
      <rect x="10" y="72" width="26" height="9" rx="4.5" />
      <path d="M96 22c16-8 40-6 48 14s2 44-18 50-38-2-42-22 0-36 12-42Z" opacity=".35" />
      <circle cx="116" cy="52" r="20" opacity=".85" />
      <rect x="84" y="80" width="44" height="10" rx="5" opacity=".6" />
    </S>
  ),
  showcase: (
    <S>
      <rect x="0" y="0" width="160" height="100" opacity=".3" />
      {line(52, 26, 56, 5, 0.6)}
      {line(30, 36, 100, 10, 0.95)}
      {line(62, 52, 36, 2, 0.8)}
      <rect x="50" y="60" width="28" height="9" rx="4.5" />
      <rect x="82" y="60" width="28" height="9" rx="4.5" opacity=".5" />
      <rect x="0" y="84" width="160" height="16" opacity=".35" />
    </S>
  ),
  image: (
    <S>
      <rect x="0" y="0" width="160" height="100" opacity=".25" />
      {line(14, 52, 80, 9, 0.9)}
      {line(14, 66, 56, 5, 0.6)}
      <rect x="14" y="78" width="30" height="9" rx="4.5" />
    </S>
  ),
  split: (
    <S>
      {line(12, 30, 60, 9, 0.9)}
      {line(12, 44, 44, 5)}
      <rect x="12" y="58" width="28" height="9" rx="4.5" />
      <rect x="88" y="14" width="60" height="72" rx="8" opacity=".35" />
    </S>
  ),
  product: (
    <S>
      <rect x="6" y="8" width="148" height="84" rx="10" opacity=".3" />
      {line(16, 34, 56, 9, 0.9)}
      {line(16, 48, 40, 5, 0.6)}
      <circle cx="112" cy="50" r="28" opacity=".7" />
    </S>
  ),
  editorial: (
    <S>
      {line(12, 26, 70, 10, 0.9)}
      {line(12, 42, 56, 10, 0.9)}
      {line(12, 60, 50, 4)}
      <rect x="12" y="72" width="26" height="8" />
      <path d="M96 92V38a24 24 0 0 1 48 0v54Z" opacity=".4" />
      <rect x="86" y="70" width="22" height="22" opacity=".75" />
    </S>
  ),
  typographic: (
    <S>
      {line(12, 18, 110, 14, 0.9)}
      {line(12, 38, 90, 14, 0.9)}
      {line(12, 64, 50, 5)}
      <rect x="120" y="50" width="28" height="42" rx="14" opacity=".4" />
      <circle cx="118" cy="52" r="10" opacity=".8" />
    </S>
  ),
};

export const menuSketches: Record<SectionOf<"menu">["variant"], ReactNode> = {
  dash: (
    <S>
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={20 + i * 30} cy="20" r="10" opacity={i ? 0.4 : 0.9} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={6 + i * 38} y="40" width="34" height="52" rx="5" opacity=".3" />
          <rect x={6 + i * 38} y="40" width="34" height="24" rx="5" opacity=".5" />
          <circle cx={32 + i * 38} cy="84" r="4" />
        </g>
      ))}
    </S>
  ),
  ink: (
    <S>
      {line(48, 8, 64, 5, 0.7)}
      <rect x="10" y="20" width="140" height="76" rx="2" opacity=".8" />
      <rect x="14" y="24" width="64" height="68" opacity=".35" fill="#fff" />
      <rect x="82" y="24" width="30" height="32" opacity=".35" fill="#fff" />
      <rect x="116" y="24" width="30" height="32" opacity=".35" fill="#fff" />
      <rect x="82" y="60" width="30" height="32" opacity=".35" fill="#fff" />
      <rect x="116" y="60" width="30" height="32" opacity=".35" fill="#fff" />
    </S>
  ),
  smoke: (
    <S>
      <rect x="4" y="6" width="152" height="88" opacity=".85" />
      {line(14, 16, 22, 6, 0.4)}
      {line(40, 16, 22, 6, 0.4)}
      {[0, 1, 2].map((r) => (
        <g key={r}>
          <rect x="14" y={34 + r * 18} width="50" height="4" fill="#fff" opacity=".6" />
          <rect x="70" y={34 + r * 18} width="50" height="4" fill="#fff" opacity=".6" />
        </g>
      ))}
      <rect x="126" y="30" width="24" height="44" fill="#d9c2a0" transform="rotate(4 138 52)" />
    </S>
  ),
  vitrine: (
    <S>
      {line(56, 12, 48, 6, 0.9)}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <circle cx={26 + i * 36} cy="48" r="13" opacity=".45" />
          {line(16 + i * 36, 74, 20, 4, 0.8)}
        </g>
      ))}
      <rect x="6" y="65" width="148" height="1.5" opacity=".6" />
    </S>
  ),
  folio: (
    <S>
      <rect x="0" y="0" width="60" height="100" opacity=".35" />
      {line(70, 14, 14, 8, 0.9)}
      {line(88, 15, 40, 6, 0.8)}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          {line(70, 34 + i * 16, 52, 4, 0.7)}
          {line(136, 34 + i * 16, 14, 4, 0.7)}
          <rect x="70" y={44 + i * 16} width="80" height="1" opacity=".4" />
        </g>
      ))}
    </S>
  ),
  cups: (
    <S>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={10 + i * 50} y="34" width="40" height="56" rx="8" opacity=".3" />
          <circle cx={30 + i * 50} cy="36" r="14" opacity=".85" />
          {line(18 + i * 50, 60, 24, 4, 0.7)}
          <rect x={20 + i * 50} y="74" width="20" height="8" rx="4" />
        </g>
      ))}
    </S>
  ),
  classic: (
    <S>
      {[0, 1, 2].map((i) => (
        <rect key={i} x={38 + i * 30} y="10" width="26" height="8" rx="4" opacity={i === 0 ? 0.9 : 0.35} />
      ))}
      {[0, 1].map((c) =>
        [0, 1, 2].map((r) => (
          <g key={`${c}${r}`}>
            <circle cx={18 + c * 76} cy={36 + r * 22} r="8" opacity=".45" />
            {line(30 + c * 76, 32 + r * 22, 52, 4, 0.8)}
            {line(30 + c * 76, 40 + r * 22, 36, 3, 0.4)}
          </g>
        )),
      )}
    </S>
  ),
  grid: (
    <S>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={10 + i * 48} y="14" width="44" height="40" rx="4" opacity=".35" />
          {line(10 + i * 48, 60, 30, 5, 0.8)}
          {line(10 + i * 48, 70, 40, 4, 0.4)}
          <circle cx={48 + i * 48} cy="82" r="5" />
        </g>
      ))}
    </S>
  ),
  course: (
    <S>
      <rect x="22" y="6" width="116" height="88" fill="none" stroke="currentColor" strokeWidth="1" opacity=".5" />
      {line(64, 14, 32, 6, 0.9)}
      {[0, 1].map((c) =>
        [0, 1, 2].map((r) => (
          <g key={`${c}${r}`}>
            {line(36 + c * 50, 32 + r * 20, 38, 5, 0.85)}
            {line(42 + c * 50, 40 + r * 20, 26, 3, 0.4)}
          </g>
        )),
      )}
    </S>
  ),
  rows: (
    <S>
      {[0, 1].map((c) =>
        [0, 1, 2].map((r) => (
          <g key={`${c}${r}`}>
            <rect x={8 + c * 74} y={10 + r * 28} width="70" height="24" rx="8" opacity=".25" />
            <rect x={11 + c * 74} y={13 + r * 28} width="18" height="18" rx="5" opacity=".6" />
            {line(34 + c * 74, 17 + r * 28, 30, 4, 0.85)}
            {line(34 + c * 74, 25 + r * 28, 20, 3, 0.45)}
          </g>
        )),
      )}
    </S>
  ),
  list: (
    <S>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          {line(14, 18 + i * 20, 46, 6, 0.8)}
          <rect x="64" y={23 + i * 20} width="60" height="1" opacity=".5" />
          {line(128, 18 + i * 20, 18, 6, 0.8)}
        </g>
      ))}
    </S>
  ),
  tiles: (
    <S>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={8 + i * 37} y="20" width="33" height="33" rx="6" opacity=".4" />
          {line(8 + i * 37, 60, 24, 5, 0.8)}
        </g>
      ))}
    </S>
  ),
};

export const aboutSketches: Record<SectionOf<"about">["variant"], ReactNode> = {
  dash: (
    <S>
      <rect x="8" y="14" width="66" height="60" rx="10" opacity=".4" />
      <rect x="54" y="54" width="28" height="28" rx="7" opacity=".6" />
      {line(94, 26, 40, 4, 0.6)}
      {line(94, 36, 56, 8, 0.9)}
      {line(94, 52, 56, 3)}
      {line(94, 60, 50, 3)}
    </S>
  ),
  ink: (
    <S>
      <rect x="14" y="8" width="52" height="3" />
      <rect x="18" y="11" width="44" height="78" opacity=".35" />
      <rect x="14" y="89" width="52" height="3" />
      {line(84, 30, 60, 8, 0.9)}
      {line(84, 48, 62, 3)}
      {line(84, 56, 56, 3)}
      <rect x="58" y="74" width="10" height="10" />
    </S>
  ),
  smoke: (
    <S>
      <rect x="8" y="14" width="70" height="52" opacity=".45" />
      <rect x="48" y="46" width="34" height="40" fill="#f4efe6" stroke="currentColor" strokeWidth="1" transform="rotate(6 65 66)" />
      {line(96, 26, 54, 10, 0.95)}
      {line(96, 44, 54, 3)}
      {line(96, 52, 48, 3)}
    </S>
  ),
  atelier: (
    <S>
      <rect x="12" y="14" width="56" height="72" rx="3" opacity=".4" strokeDasharray="3 3" stroke="currentColor" />
      <circle cx="66" cy="78" r="12" opacity=".6" />
      {line(84, 26, 58, 8, 0.9)}
      {line(84, 40, 46, 8, 0.9)}
      {line(84, 56, 60, 3)}
      {line(84, 63, 56, 3)}
      <path d="M84 78c6-6 12 4 18-2" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </S>
  ),
  folio: (
    <S>
      <rect x="0" y="0" width="64" height="100" opacity=".35" />
      {line(74, 16, 14, 6, 0.9)}
      {line(74, 28, 70, 8, 0.9)}
      {line(74, 50, 50, 3)}
      {line(74, 58, 46, 3)}
      {line(74, 66, 50, 3)}
      <rect x="130" y="50" width="22" height="30" opacity=".5" />
    </S>
  ),
  reveal: (
    <S>
      {line(12, 14, 136, 8, 0.95)}
      {line(12, 26, 110, 8, 0.6)}
      {line(12, 38, 80, 8, 0.25)}
      <rect x="12" y="54" width="80" height="38" rx="8" opacity=".4" />
      {line(104, 66, 44, 4)}
      {line(104, 76, 36, 4)}
    </S>
  ),
  collage: (
    <S>
      <rect x="12" y="10" width="50" height="66" rx="4" opacity=".4" />
      <rect x="42" y="50" width="36" height="36" rx="4" opacity=".7" />
      <circle cx="64" cy="18" r="10" opacity=".9" />
      {line(92, 30, 56, 8, 0.9)}
      {line(92, 46, 50, 4)}
      {line(92, 54, 44, 4)}
      <rect x="92" y="66" width="28" height="9" rx="4.5" />
    </S>
  ),
  overlap: (
    <S>
      <rect x="56" y="10" width="96" height="70" rx="12" opacity=".35" />
      <rect x="8" y="26" width="70" height="56" rx="8" opacity=".85" fill="none" stroke="currentColor" />
      {line(16, 38, 50, 7, 0.9)}
      {line(16, 52, 44, 4)}
      {line(16, 60, 40, 4)}
      <circle cx="132" cy="80" r="12" opacity=".6" />
    </S>
  ),
  chapter: (
    <S>
      {line(12, 12, 54, 8, 0.9)}
      {line(12, 24, 40, 8, 0.9)}
      <rect x="80" y="10" width="12" height="14" opacity=".8" />
      {line(96, 12, 52, 3)}
      {line(96, 19, 52, 3)}
      {line(80, 28, 68, 3)}
      <rect x="12" y="44" width="100" height="46" opacity=".35" />
      <rect x="116" y="44" width="32" height="46" opacity=".55" />
    </S>
  ),
  split: (
    <S>
      <rect x="12" y="14" width="56" height="72" rx="6" opacity=".35" />
      {line(84, 36, 60, 8, 0.9)}
      {line(84, 50, 54, 4)}
      {line(84, 58, 50, 4)}
    </S>
  ),
  statement: (
    <S>
      {line(20, 32, 120, 9, 0.9)}
      {line(34, 46, 92, 9, 0.9)}
      {line(50, 64, 60, 4)}
    </S>
  ),
};

export const offerSketches: Record<SectionOf<"offers">["variant"], ReactNode> = {
  dash: (
    <S>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={6 + i * 51} y="18" width="46" height="64" rx="8" opacity={[0.9, 0.5, 0.7][i]} />
          <circle cx={44 + i * 51} cy="72" r="9" fill="#fff" opacity=".4" />
        </g>
      ))}
    </S>
  ),
  ink: (
    <S>
      <rect x="0" y="10" width="160" height="1" opacity=".6" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={30 + i * 40} y="10" width="1" height="10" />
          <rect x={18 + i * 40} y="20" width="26" height="72" opacity=".35" />
          <rect x={18 + i * 40} y="20" width="26" height="4" />
        </g>
      ))}
    </S>
  ),
  smoke: (
    <S>
      {[0, 1, 2].map((i) => (
        <rect key={i} x={8 + i * 50} y="18" width="44" height="64" fill="#d9c2a0" transform={`rotate(${[-2, 1.5, -1][i]} ${30 + i * 50} 50)`} />
      ))}
    </S>
  ),
  tags: (
    <S>
      <path d="M4 10Q80 34 156 10" fill="none" stroke="currentColor" strokeWidth="1.5" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`rotate(${[-4, 3, -2][i]} ${34 + i * 46} 20)`}>
          <path d={`M${34 + i * 46} 20v8`} stroke="currentColor" strokeWidth="1" />
          <path d={`M${24 + i * 46} 28h20l6 6v46h-32v-46Z`} opacity=".45" />
          {line(28 + i * 46, 58, 24, 4, 0.9)}
        </g>
      ))}
    </S>
  ),
  folio: (
    <S>
      <rect x="0" y="0" width="60" height="100" opacity=".35" />
      {[0, 1].map((i) => (
        <g key={i}>
          {line(70, 22 + i * 38, 10, 8, 0.9)}
          {line(86, 22 + i * 38, 50, 7, 0.85)}
          {line(86, 34 + i * 38, 40, 3)}
          <rect x="86" y={41 + i * 38} width="26" height="7" rx="1" fill="none" stroke="currentColor" strokeDasharray="2 2" />
        </g>
      ))}
    </S>
  ),
  cards: (
    <S>
      <rect x="10" y="18" width="68" height="64" rx="6" opacity=".4" />
      <rect x="82" y="18" width="68" height="64" rx="6" opacity=".4" />
      {line(16, 66, 40, 6, 0.9)}
      {line(88, 66, 40, 6, 0.9)}
    </S>
  ),
  coupon: (
    <S>
      {[0, 1].map((i) => (
        <g key={i}>
          <rect x={8 + i * 74} y="28" width="70" height="44" rx="6" opacity=".3" />
          <path d={`M${58 + i * 74} 28v44`} stroke="currentColor" strokeDasharray="3 3" />
          {line(14 + i * 74, 42, 34, 5, 0.85)}
          {line(14 + i * 74, 52, 26, 3)}
        </g>
      ))}
    </S>
  ),
  sticker: (
    <S>
      <circle cx="50" cy="44" r="28" opacity=".45" />
      <circle cx="112" cy="44" r="28" opacity=".45" />
      <rect x="62" y="60" width="22" height="9" rx="4.5" />
      {line(32, 82, 36, 4)}
      {line(94, 82, 36, 4)}
    </S>
  ),
  rows: (
    <S>
      <rect x="10" y="12" width="64" height="34" rx="8" opacity=".4" />
      {line(84, 22, 56, 6, 0.85)}
      {line(84, 32, 44, 4)}
      <rect x="86" y="54" width="64" height="34" rx="8" opacity=".4" />
      {line(12, 64, 56, 6, 0.85)}
      {line(12, 74, 44, 4)}
    </S>
  ),
  banner: (
    <S>
      <rect x="8" y="16" width="144" height="68" rx="8" opacity=".3" />
      {line(18, 36, 54, 9, 0.9)}
      {line(18, 50, 40, 5)}
      <rect x="86" y="16" width="66" height="68" rx="8" opacity=".5" />
    </S>
  ),
};

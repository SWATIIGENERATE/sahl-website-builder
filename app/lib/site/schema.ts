import { z } from "zod";

/**
 * A restaurant website is one JSON document of this shape. Templates are
 * starting configs; the builder and the AI assistant only ever edit this
 * document, and every edit is validated against this schema.
 */

const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a 6-digit hex colour");
/** An image URL, an uploaded image (data URL, max ~400 KB), or empty for "no image". */
const image = z.union([
  z.string().url(),
  z.string().regex(/^data:image\/(png|jpeg|webp|svg\+xml);base64,/, "Upload a PNG, JPG, WebP or SVG").max(550_000, "Image is too large"),
  z.literal(""),
]);

const socialUrl = z.union([z.string().url("Enter a full link starting with https://"), z.literal("")]);

export const paletteSchema = z.object({
  primary: color,
  onPrimary: color,
  accent: color,
  bg: color,
  surface: color,
  text: color,
  muted: color,
  border: color,
});

export const themeSchema = z.object({
  primary: color,
  onPrimary: color,
  accent: color,
  bg: color,
  surface: color,
  text: color,
  muted: color,
  border: color,
  fontHeading: z.string().min(1),
  fontBody: z.string().min(1),
  radius: z.enum(["0px", "6px", "12px", "24px"]),
  headingWeight: z.enum(["400", "500", "600", "700", "800"]),
  headingTransform: z.enum(["none", "uppercase"]),
  headingTracking: z.enum(["-0.04em", "-0.02em", "0em", "0.06em"]),
  /** How much animation the site uses. */
  motion: z.enum(["none", "subtle", "rich"]),
  /** Handwritten font for the small lines above headings. Missing: those lines use small capitals. */
  fontAccent: z.string().optional(),
  /** How content appears as guests scroll: rise (fade up) or focus (from blurred to sharp). Missing means rise. */
  reveal: z.enum(["rise", "focus"]).optional(),
  /** Ornaments: a small flourish under section headings and around the hero heading. */
  decor: z.enum(["none", "ornament"]).optional(),
  /** Which colours the site shows: the light set (the colour fields above), the dark set, or both with a switch for guests. */
  appearance: z.enum(["light", "dark", "both"]).optional(),
  /** Dark colour set. Missing means one is worked out from the light colours. */
  dark: paletteSchema.optional(),
});

const base = { id: z.string(), visible: z.boolean() };

export const heroSchema = z.object({
  ...base,
  type: z.literal("hero"),
  /** editorial: big serif type beside an arched photo, with a small inset photo and an info line (Maison). */
  variant: z.enum(["image", "split", "product", "typographic", "showcase", "stage", "editorial", "folio", "cloche", "dash", "ink", "smoke"]),
  eyebrow: z.string().max(60),
  heading: z.string().max(80),
  subheading: z.string().max(200),
  ctaLabel: z.string().max(24),
  secondaryCtaLabel: z.string().max(24),
  image,
  /** Text for the rotating round badge (rich motion only). */
  badgeText: z.string().max(40),
  /** More photos that fade in turn after the main one (showcase layout). */
  slides: z.array(image).max(4).optional(),
});

export const highlightsSchema = z.object({
  ...base,
  type: z.literal("highlights"),
  /** row: facts between thin lines. band: big numbers over a photo. steps: a pinned how-it-works story that plays as you scroll. */
  variant: z.enum(["row", "band", "steps", "stickers", "tiles", "pills", "folio", "seals", "dash", "ink", "smoke"]).optional(),
  image: image.optional(),
  items: z.array(z.object({ title: z.string().max(24), text: z.string().max(80) })).max(4),
});

export const marqueeSchema = z.object({
  ...base,
  type: z.literal("marquee"),
  /** band: one tilted band. cross: two bands crossing, which speed up with the guest's scrolling. */
  variant: z.enum(["band", "cross"]).optional(),
  items: z.array(z.string().max(30)).min(1).max(8),
});

export const offersSchema = z.object({
  ...base,
  type: z.literal("offers"),
  /** coupon: tear-off coupons with a dashed cut line. sticker: round, tilted stickers. rows: alternating photo and text rows. */
  variant: z.enum(["cards", "banner", "coupon", "sticker", "rows", "folio", "tags", "dash", "ink", "smoke"]),
  heading: z.string().max(60),
  items: z.array(
    z.object({
      title: z.string().max(50),
      description: z.string().max(140),
      code: z.string().max(16),
      image,
    }),
  ),
});

export const menuSchema = z.object({
  ...base,
  type: z.literal("menu"),
  /** course: a printed menu card, categories as numbered courses, centred dishes (Maison). */
  variant: z.enum(["grid", "list", "tiles", "classic", "cups", "course", "rows", "folio", "vitrine", "dash", "ink", "smoke"]),
  eyebrow: z.string().max(40),
  heading: z.string().max(60),
});

export const aboutSchema = z.object({
  ...base,
  type: z.literal("about"),
  /** chapter: numbered heading, drop-cap story in columns and a wide captioned photo (Maison). */
  variant: z.enum(["split", "statement", "collage", "reveal", "chapter", "overlap", "folio", "atelier", "dash", "ink", "smoke"]),
  eyebrow: z.string().max(40),
  heading: z.string().max(80),
  body: z.string().max(800),
  image,
  /** Second, smaller photo (collage layout). */
  image2: image.optional(),
  /** Round badge on the photos, like "Since 1998" (collage layout). */
  badge: z.string().max(24).optional(),
  /** Signed name under the story, like the chef's (collage layout). */
  signature: z.string().max(40).optional(),
});

export const gallerySchema = z.object({
  ...base,
  type: z.literal("gallery"),
  /** mosaic: a grid, the first photo large. filmstrip: tall captioned photos in a row that scrolls sideways. Missing means mosaic. */
  variant: z.enum(["mosaic", "filmstrip", "scatter", "squares", "masonry", "marquee", "folio", "cameo", "dash", "ink", "smoke"]).optional(),
  heading: z.string().max(60),
  images: z.array(z.object({ src: image, alt: z.string().max(80) })).max(8),
});

export const testimonialsSchema = z.object({
  ...base,
  type: z.literal("testimonials"),
  /** cards: a row of quote cards. spotlight: one quote at a time over a photo. press: one large quote at a time beside a counter and arrows, no photo. */
  variant: z.enum(["cards", "spotlight", "press", "bubbles", "tickets", "avatars", "folio", "notes", "dash", "ink", "smoke"]).optional(),
  image: image.optional(),
  heading: z.string().max(60),
  items: z.array(z.object({ quote: z.string().max(240), author: z.string().max(40) })),
});

export const ctaSchema = z.object({
  ...base,
  type: z.literal("cta"),
  /** banner: photo band with a button. booking: the table booking form over a photo. invitation: the booking form on a framed card, like a printed invitation. */
  variant: z.enum(["banner", "booking", "invitation", "split", "panel", "blob", "folio", "preorder", "dash", "ink", "smoke"]).optional(),
  heading: z.string().max(80),
  text: z.string().max(200),
  ctaLabel: z.string().max(24),
  image,
});

export const contactSchema = z.object({
  ...base,
  type: z.literal("contact"),
  /** split: address and buttons beside the hours. columns: address, reservations and hours in three ruled columns. Missing means split. */
  variant: z.enum(["split", "columns", "poster", "ticket", "mapcard", "chips", "folio", "box", "dash", "ink", "smoke"]).optional(),
  heading: z.string().max(60),
  address: z.string().max(200),
  phone: z.string().max(20),
  whatsapp: z.string().max(20),
  email: z.string().max(80),
  hours: z.array(z.object({ days: z.string().max(30), time: z.string().max(30) })),
  /** Show a map of the address (Google Maps, no key needed). */
  showMap: z.boolean().optional(),
});

export const sectionSchema = z.discriminatedUnion("type", [
  heroSchema,
  highlightsSchema,
  marqueeSchema,
  offersSchema,
  menuSchema,
  aboutSchema,
  gallerySchema,
  testimonialsSchema,
  ctaSchema,
  contactSchema,
]);

export const siteSchema = z.object({
  id: z.string(),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  /** The store's orderingURL on the Sahl backend. */
  orderingURL: z.string(),
  templateId: z.string(),
  name: z.string().max(60),
  tagline: z.string().max(80),
  /** Logo image for the header and footer. Without one, the name is shown as text. */
  logo: image.optional(),
  /**
   * What the header and footer show when there is a logo: the logo, the name as text, or both side by side.
   * Missing means logo. Without a logo the name is always shown.
   */
  brand: z
    .object({ header: z.enum(["logo", "name", "both"]), footer: z.enum(["logo", "name", "both"]) })
    .partial()
    .optional(),
  theme: themeSchema,
  layout: z.object({
    header: z.enum(["solid", "overlay"]),
    /**
     * Header and footer style. bar: name left, links right. centered: name in the middle over a ruled row of links.
     * pill: a floating rounded bar. split: links in an outlined capsule in the middle. announce: a strip with
     * today's hours over a soft bar. chips: links as candy chips. duo: split screen, a fixed photo half beside the scrolling site (Verso). dash: a search-first app bar (Basket). noren: links hanging like a noren curtain (Umami). pit: a ticker over a bold bar (Smoke). Each has a matching footer. Missing means bar.
     */
    nav: z.enum(["bar", "centered", "pill", "split", "announce", "chips", "duo", "boutique", "dash", "noren", "pit"]).optional(),
    /** single: everything on the home page, full menu and booking open as overlays. multi: each area has its own page. */
    mode: z.enum(["single", "multi"]).optional(),
    /** Which optional pages are on (multi page). Missing means on, if the page has content. */
    pages: z
      .object({ about: z.boolean(), gallery: z.boolean(), reviews: z.boolean(), offers: z.boolean(), contact: z.boolean(), reserve: z.boolean() })
      .partial()
      .optional(),
  }),
  /** Online ordering. Off makes the site a showcase: the menu shows dishes and prices, with no cart or checkout. Missing means on. */
  ordering: z
    .object({
      enabled: z.boolean(),
      /** Order types offered on the website, from those the Sahl store supports. Missing means all of them. */
      orderTypes: z.array(z.enum(["PICKUP", "DELIVERY", "DINE_IN", "DRIVE_THROUGH"])).min(1, "Choose at least one way to order").optional(),
      /** How guests pay: online (card, Apple Pay, Google Pay), cash, or card when they get the order. Missing means all the store supports. */
      payments: z.array(z.enum(["ONLINE", "CASH", "CARD"])).min(1, "Choose at least one way to pay").optional(),
      /** Smallest order total accepted, in the store currency. 0 or missing: no minimum. */
      minOrder: z.number().min(0).max(1_000_000).optional(),
    })
    .optional(),
  /**
   * Publishing setup, filled in by the Publish steps in the builder. The menu always comes from the Sahl
   * store the builder is signed in to (orderingURL). subdomain: the free address
   * (<subdomain>.<sites domain>). customDomain: the restaurant's own domain, like www.myrestaurant.com.
   */
  publish: z
    .object({
      subdomain: z.string().regex(/^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/, "Use 3 to 40 letters, numbers or dashes"),
      customDomain: z.union([z.string().regex(/^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/, "Enter a domain like www.myrestaurant.com"), z.literal("")]),
    })
    .partial()
    .optional(),
  /**
   * Table booking request form. The owner picks where requests go (WhatsApp or
   * email); guests only see "Send request". Missing address: the one in Contact.
   */
  reservation: z
    .object({
      heading: z.string().max(60),
      text: z.string().max(200),
      maxGuests: z.number().int().min(2).max(50),
      /**
       * What guests ask for. table: a table booking (date, time, guests). order: a custom order, like a
       * celebration cake (collection date and time, how many it serves, their idea). Missing means table.
       */
      kind: z.enum(["table", "order"]).optional(),
      sendTo: z.enum(["whatsapp", "email"]).optional(),
      whatsapp: z.string().max(30).optional(),
      email: z.string().max(120).optional(),
    })
    .optional(),
  seo: z.object({ title: z.string().max(70), description: z.string().max(160) }),
  footer: z.object({ legal: z.string().max(200), note: z.string().max(160) }),
  /** Social profile links, shown in the footer and contact section. */
  social: z
    .object({
      instagram: socialUrl,
      facebook: socialUrl,
      x: socialUrl,
      youtube: socialUrl,
    })
    .partial()
    .optional(),
  sections: z.array(sectionSchema),
});

export type Palette = z.infer<typeof paletteSchema>;
export type Theme = z.infer<typeof themeSchema>;
export type Section = z.infer<typeof sectionSchema>;
export type SectionType = Section["type"];
export type SiteConfig = z.infer<typeof siteSchema>;
export type SectionOf<T extends SectionType> = Extract<Section, { type: T }>;

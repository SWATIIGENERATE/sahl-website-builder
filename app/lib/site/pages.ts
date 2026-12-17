import type { SectionOf, SectionType, SiteConfig } from "./schema";

/**
 * Pages a restaurant site can have. Home and Menu always exist. In multi page
 * mode every other page that is switched on gets its own URL
 * (/s/:slug/:page). In one page mode those areas are sections on the home
 * page, and Menu and Book a table open as overlays.
 */
export type OptionalPage = "about" | "gallery" | "reviews" | "offers" | "contact" | "reserve";
export type PageId = "home" | "menu" | OptionalPage;

export const optionalPages: OptionalPage[] = ["about", "offers", "gallery", "reviews", "contact", "reserve"];

export const pageInfo: Record<PageId, { label: string; title: string; about: string; section?: SectionType }> = {
  home: { label: "Home", title: "Home", about: "Your sections, in the order you choose" },
  menu: { label: "Menu", title: "Menu", about: "Every dish with categories and search", section: "menu" },
  about: { label: "About", title: "Our story", about: "Your story, highlights and a few reviews", section: "about" },
  offers: { label: "Offers", title: "Offers", about: "Deals and promo codes", section: "offers" },
  gallery: { label: "Gallery", title: "Gallery", about: "Photos of food and place", section: "gallery" },
  reviews: { label: "Reviews", title: "What guests say", about: "Quotes from happy guests", section: "testimonials" },
  contact: { label: "Contact", title: "Visit us", about: "Address, map, phone and opening hours", section: "contact" },
  reserve: { label: "Book a table", title: "Book a table", about: "Guests send a booking request", section: "contact" },
};

/** A page's name in the navigation. The request page is "Custom order" when the site takes custom orders instead of bookings. */
export function pageLabel(site: SiteConfig, id: PageId): string {
  if (id === "reserve" && site.reservation?.kind === "order") return "Custom order";
  return pageInfo[id].label;
}

export const isOptionalPage = (id: string): id is OptionalPage => (optionalPages as string[]).includes(id);

export function siteMode(site: SiteConfig): "single" | "multi" {
  return site.layout.mode ?? "single";
}

/** The section that holds a page's content (visible on home or not). */
export function sectionFor<T extends SectionType>(site: SiteConfig, type: T): SectionOf<T> | undefined {
  return site.sections.find((s): s is SectionOf<T> => s.type === type);
}

/** Online ordering is on unless the owner turned it off. */
export function orderingOn(site: SiteConfig): boolean {
  return site.ordering?.enabled !== false;
}

/**
 * Where table booking requests go. The owner's choice in the builder, with
 * the Contact section's number or email as the default address. Only the
 * builder shows this; guests just send a request.
 */
export function requestDestination(site: SiteConfig): { via: "whatsapp" | "email"; to: string } | null {
  const c = sectionFor(site, "contact");
  const r = site.reservation;
  const whatsapp = (r?.whatsapp || c?.whatsapp || "").trim();
  const email = (r?.email || c?.email || "").trim();
  const via = r?.sendTo ?? (whatsapp ? "whatsapp" : "email");
  const to = via === "whatsapp" ? whatsapp : email;
  return to ? { via, to } : null;
}

/** Booking needs a way to reach the restaurant: a request address, or at least a phone to call. */
export function canReserve(site: SiteConfig): boolean {
  return !!requestDestination(site) || !!sectionFor(site, "contact")?.phone;
}

/** Has the content this page needs. */
export function pageHasContent(site: SiteConfig, id: OptionalPage): boolean {
  if (id === "reserve") return canReserve(site);
  const section = sectionFor(site, pageInfo[id].section!);
  if (!section) return false;
  if (section.type === "gallery") return section.images.some((i) => i.src);
  if (section.type === "testimonials") return section.items.length > 0;
  if (section.type === "offers") return section.items.length > 0;
  return true;
}

/** Switched on by the owner (default on) and has content. Booking works in both modes. */
export function isPageOn(site: SiteConfig, id: OptionalPage): boolean {
  return site.layout.pages?.[id] !== false && pageHasContent(site, id);
}

/** Pages with their own URL in multi page mode, in navigation order. */
export function sitePages(site: SiteConfig): PageId[] {
  return ["menu", ...optionalPages.filter((p) => isPageOn(site, p))];
}

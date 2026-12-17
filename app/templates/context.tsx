import { createContext, useContext, type RefObject } from "react";
import type { SahlCategory, SahlStore } from "~/lib/sahl/types";
import { isPageOn, orderingOn, pageInfo, pageLabel, sectionFor, siteMode, sitePages, type PageId } from "~/lib/site/pages";
import type { SiteConfig } from "~/lib/site/schema";

export interface SiteData {
  site: SiteConfig;
  store: SahlStore;
  menu: SahlCategory[];
  /** Builder preview: links stay on the previewed page. */
  preview?: boolean;
  /** Test mode: orders are never sent to the restaurant. */
  sandbox?: boolean;
  /** Which page is showing. Checkout and order pages leave it empty. */
  page?: PageId;
  /** Dialogs render here so they inherit the site's theme variables. */
  portalRef?: RefObject<HTMLDivElement | null>;
}

const SiteContext = createContext<SiteData | null>(null);

export const SiteProvider = SiteContext.Provider;

export function useSite(): SiteData {
  const value = useContext(SiteContext);
  if (!value) throw new Error("useSite must be used inside SiteProvider");
  return value;
}

/** Whether guests can order online on this site. */
export function useOrdering(): boolean {
  return orderingOn(useSite().site);
}

/** In-page link that opens the full menu overlay (one page mode). */
export const FULL_MENU_HASH = "#full-menu";
/** In-page link that opens the booking overlay (one page mode). */
export const RESERVE_HASH = "#book-a-table";
/** Builder preview: links between pages stay inside the preview. */
export const PREVIEW_PAGE_PREFIX = "#page:";

/**
 * Where the site's links go, for the site's mode:
 * - Multi page: each page has its own URL (in the builder preview, a
 *   "#page:<id>" link the preview frame turns into a page switch).
 * - One page: areas are sections on the home page; menu and booking open
 *   as overlays.
 */
export function useSiteLinks() {
  const { site, preview, page } = useSite();
  const base = `/s/${site.slug}`;
  const multi = siteMode(site) === "multi";
  const onHome = page === "home";
  const sectionHref = (id: string) => (preview || onHome ? `#${id}` : `${base}#${id}`);
  const pageHref = (id: PageId): string => {
    if (multi) {
      if (preview) return `${PREVIEW_PAGE_PREFIX}${id}`;
      return id === "home" ? base : `${base}/${id}`;
    }
    if (id === "home") return preview || onHome ? "#top" : base;
    if (id === "menu") return FULL_MENU_HASH;
    if (id === "reserve") return RESERVE_HASH;
    const section = sectionFor(site, pageInfo[id].section!);
    return section ? sectionHref(section.id) : preview || onHome ? "#top" : base;
  };
  return {
    home: pageHref("home"),
    menu: pageHref("menu"),
    page: pageHref,
    // The builder previews a draft with a demo store, so checkout runs on that demo (in test mode).
    checkout: preview ? `/s/${site.orderingURL}/checkout` : `${base}/checkout`,
    section: sectionHref,
  };
}

export interface NavItem {
  id: PageId;
  label: string;
  href: string;
  current: boolean;
}

/**
 * The site's navigation. Multi page: the pages that are on. One page: the
 * sections shown on the home page. Booking is returned separately because
 * it is shown as a button.
 */
export function useNavigation(): { items: NavItem[]; reserve: NavItem | null } {
  const { site, page } = useSite();
  const links = useSiteLinks();
  const make = (id: PageId): NavItem => ({ id, label: pageLabel(site, id), href: links.page(id), current: page === id });
  const reserve = isPageOn(site, "reserve") ? make("reserve") : null;
  if (siteMode(site) === "multi") {
    return { items: sitePages(site).filter((p) => p !== "reserve").map(make), reserve };
  }
  const visible = new Set(site.sections.filter((s) => s.visible).map((s) => s.type));
  const items = (["menu", "offers", "about", "gallery", "reviews", "contact"] as const)
    .filter((id) => id === "menu" || visible.has(pageInfo[id].section!))
    .map(make);
  return { items, reserve };
}

import { getSahlClient } from "~/lib/sahl/client";
import { getSiteBySlug, isSandboxSite } from "./sites.server";

/** Loads a published site plus its store and menu from the Sahl API. */
export async function loadSite(slug: string) {
  const site = getSiteBySlug(slug);
  if (!site) throw new Response("Site not found", { status: 404 });
  const sahl = getSahlClient();
  const store = await sahl.getStore(site.orderingURL);
  const menu = await sahl.getMenu(store.storeId);
  return { site, store, menu, sandbox: isSandboxSite(slug) };
}

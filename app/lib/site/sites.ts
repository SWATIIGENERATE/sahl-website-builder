import { getPublishedConfig } from "~/lib/publish/store";
import { photos } from "./images";
import { siteSchema, type SiteConfig } from "./schema";
import { createSiteFromTemplate } from "./templates";

/**
 * Dummy published sites, one per template. They stand in for the sites
 * table (site_versions.config) described in the roadmap.
 */
function demoSites(): SiteConfig[] {
  const spice = createSiteFromTemplate("maison", { id: "site_spice_garden", slug: "spice-garden", orderingURL: "spice-garden" });
  spice.name = "Spice Garden";
  spice.tagline = "Indian fine dining, since 1998";
  spice.seo = { title: "Spice Garden | Indian fine dining", description: "Order Indian fine dining for pickup and delivery." };
  spice.footer.legal = "FSSAI 00000000000000 · GSTIN 00XXXXX0000X0X0 (sample)";
  setContact(spice, "14 Lodhi Road\nNew Delhi 110003", "+91 98100 00000");

  const slice = createSiteFromTemplate("slice", { id: "site_slice_house", slug: "slice-house", orderingURL: "slice-house" });
  slice.name = "Slice House";
  slice.seo = { title: "Slice House | Pizza delivery", description: "Stone-baked pizza delivered in 30 minutes." };
  setContact(slice, "Indiranagar 100 Feet Road\nBengaluru 560038", "+91 80000 00000");

  const brew = createSiteFromTemplate("brew", { id: "site_brew_lab", slug: "brew-lab", orderingURL: "brew-lab" });
  brew.name = "Brew Lab";
  brew.seo = { title: "Brew Lab | Specialty coffee", description: "Specialty coffee and bakes in Dubai. Order ahead." };
  brew.footer.legal = "TRN 000000000000000 (sample)";
  setContact(brew, "Alserkal Avenue, Al Quoz\nDubai", "+971 4 000 0000");

  const alBait = createSiteFromTemplate("garden", { id: "site_al_bait", slug: "al-bait", orderingURL: "al-bait" });
  alBait.name = "Al Bait Kitchen";
  alBait.tagline = "Fresh grills, bowls and brunch";
  alBait.seo = { title: "Al Bait Kitchen | Order online", description: "Fresh grills, bowls and brunch for pickup and delivery." };
  alBait.footer.legal = "Trade licence 000000 · TRN 000000000000000 (sample)";
  const hero = alBait.sections.find((s) => s.type === "hero");
  if (hero?.type === "hero") hero.image = photos.grillPlatter;
  setContact(alBait, "Jumeirah Beach Road\nDubai", "+971 4 111 1111");

  const ember = createSiteFromTemplate("hearth", { id: "site_olive_ember", slug: "olive-and-ember", orderingURL: "olive-and-ember" });
  ember.name = "Olive & Ember";
  ember.tagline = "Wood-fired kitchen and bar";
  ember.seo = { title: "Olive & Ember | Wood-fired kitchen", description: "Wood-fired grills and seasonal plates in Dubai. Book a table or order online." };
  ember.footer.legal = "Trade licence 000000 · TRN 000000000000000 (sample)";
  setContact(ember, "Jumeirah Beach Road\nDubai", "+971 4 222 2222");

  const pour = createSiteFromTemplate("pour", { id: "site_pour_go", slug: "pour-and-go", orderingURL: "pour-and-go" });
  pour.name = "Pour & Go";
  pour.tagline = "Coffee, boba and fresh juice to go";
  pour.seo = { title: "Pour & Go | Drinks to go", description: "Iced coffee, matcha, boba and fresh juice in Dubai. Order ahead and pick it up in minutes." };
  pour.footer.legal = "Trade licence 000000 · TRN 000000000000000 (sample)";
  setContact(pour, "Downtown Boulevard\nDubai", "+971 4 333 3333");

  const halcyon = createSiteFromTemplate("verso", { id: "site_halcyon", slug: "halcyon-kitchen", orderingURL: "halcyon-kitchen" });
  halcyon.name = "Halcyon Kitchen";
  halcyon.tagline = "Seasonal kitchen and wine bar";
  halcyon.seo = { title: "Halcyon Kitchen | Kitchen and wine bar", description: "Wood-fired cooking, fresh pasta and natural wines in Dubai. Book a table or order online." };
  halcyon.footer.legal = "Trade licence 000000 · TRN 000000000000000 (sample)";
  setContact(halcyon, "Al Wasl Road, Jumeirah\nDubai", "+971 4 444 4444");

  const tiffin = createSiteFromTemplate("basket", { id: "site_tiffin", slug: "tiffin-and-co", orderingURL: "tiffin-and-co" });
  tiffin.name = "Tiffin & Co";
  tiffin.tagline = "Home-style meals, delivered hot";
  tiffin.seo = { title: "Tiffin & Co | Order online", description: "Thalis, biryani, curries and rolls delivered hot in Bengaluru. Order online for delivery or pickup." };
  tiffin.footer.legal = "FSSAI 00000000000000 · GSTIN 00XXXXX0000X0X0 (sample)";
  setContact(tiffin, "HSR Layout, Sector 2\nBengaluru 560102", "+91 80000 11111");

  const koji = createSiteFromTemplate("umami", { id: "site_koji", slug: "koji-house", orderingURL: "koji-house" });
  koji.name = "Koji House";
  koji.tagline = "Ramen, sushi and dumplings";
  koji.seo = { title: "Koji House | Ramen and sushi", description: "Slow-simmered ramen, hand-rolled sushi and dumplings in Dubai. Order online or reserve a seat at the counter." };
  koji.footer.legal = "Trade licence 000000 · TRN 000000000000000 (sample)";
  setContact(koji, "City Walk, Al Wasl\nDubai", "+971 4 666 6666");

  const hickory = createSiteFromTemplate("smoke", { id: "site_hickory", slug: "hickory-pit", orderingURL: "hickory-pit" });
  hickory.name = "Hickory Pit";
  hickory.tagline = "Texas-style barbecue and bar";
  hickory.seo = { title: "Hickory Pit | BBQ and bar", description: "Brisket, ribs and pulled pork smoked low and slow in Dubai. Order online or book a table." };
  hickory.footer.legal = "Trade licence 000000 · TRN 000000000000000 (sample)";
  setContact(hickory, "Al Quoz Industrial 3\nDubai", "+971 4 777 7777");

  // Sample profile links so the footer icons show in the demos.
  const rosette = createSiteFromTemplate("velvet", { id: "site_rosette", slug: "rosette-patisserie", orderingURL: "rosette-patisserie" });
  rosette.name = "Rosette";
  rosette.tagline = "Patisserie and celebration cakes";
  rosette.seo = { title: "Rosette | Patisserie and celebration cakes", description: "Celebration cakes, macarons and French pastries in Dubai, made by hand each morning. Order online or request a custom cake." };
  rosette.footer.legal = "Trade licence 000000 · TRN 000000000000000 (sample)";
  setContact(rosette, "Jumeirah Bay Walk\nDubai", "+971 4 555 5555");

  for (const site of [ember, spice, slice, brew, alBait, pour, halcyon, rosette, tiffin, koji, hickory]) site.social = { instagram: "https://instagram.com/", facebook: "https://facebook.com/" };

  return [ember, spice, slice, brew, alBait, pour, halcyon, rosette, tiffin, koji, hickory].map((s) => siteSchema.parse(s));
}

function setContact(site: SiteConfig, address: string, phone: string) {
  for (const s of site.sections) {
    if (s.type === "contact") {
      s.address = address;
      s.phone = phone;
      s.whatsapp = phone;
    }
  }
}

const sites = demoSites();

export function listSites(): SiteConfig[] {
  return sites;
}

/**
 * Demo sites run in test mode: customers can try the whole order flow, but
 * orders are never sent to Sahl. Published client sites are not in this set.
 */
const sandboxSlugs = new Set(sites.map((s) => s.slug));

export function isSandboxSite(slug: string): boolean {
  // Until the live Sahl API is connected, sites published from the builder run in test mode too.
  return sandboxSlugs.has(slug) || import.meta.env.VITE_SAHL_API_MODE !== "live";
}

/** A demo site, or a site published from the builder. */
export function getSiteBySlug(slug: string): SiteConfig | undefined {
  return sites.find((s) => s.slug === slug) ?? getPublishedConfig(slug);
}

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { siteSchema, type SiteConfig } from "~/lib/site/schema";

/**
 * Published sites, until the real `sites` and `site_versions` tables exist
 * (see docs/06-publishing.md). Each publish is an immutable, numbered version;
 * the live site reads the latest one. Kept in a JSON file under .data/ so a
 * restart of the dev server doesn't lose them. One server only: not for
 * production.
 */
export interface PublishedVersion {
  version: number;
  publishedAt: string;
  config: SiteConfig;
}

export interface PublishedSite {
  siteId: string;
  /** Free address: <subdomain>.<sites domain>. Also the slug of /s/:slug. */
  subdomain: string;
  customDomain?: string;
  versions: PublishedVersion[];
}

const file = join(process.cwd(), ".data", "published-sites.json");

function load(): Map<string, PublishedSite> {
  try {
    const raw = JSON.parse(readFileSync(file, "utf8")) as PublishedSite[];
    return new Map(raw.map((s) => [s.siteId, s]));
  } catch {
    return new Map();
  }
}

const sites = load();

function persist() {
  try {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify([...sites.values()]));
  } catch {
    // Read-only disk: published sites live until the server restarts.
  }
}

export function getPublished(siteId: string): PublishedSite | undefined {
  return sites.get(siteId);
}

export function findPublishedBySubdomain(subdomain: string): PublishedSite | undefined {
  for (const s of sites.values()) if (s.subdomain === subdomain) return s;
  return undefined;
}

/** The live config for /s/:slug, or undefined if no published site has that address. */
export function getPublishedConfig(slug: string): SiteConfig | undefined {
  const site = findPublishedBySubdomain(slug);
  const latest = site?.versions.at(-1);
  if (!latest) return undefined;
  const parsed = siteSchema.safeParse(latest.config);
  return parsed.success ? parsed.data : undefined;
}

export function savePublished(site: PublishedSite) {
  sites.set(site.siteId, site);
  persist();
}

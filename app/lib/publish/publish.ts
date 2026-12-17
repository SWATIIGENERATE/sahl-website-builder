import { getSahlClient } from "~/lib/sahl/client";
import { listSites } from "~/lib/site/sites";
import { siteSchema, type SiteConfig } from "~/lib/site/schema";
import { DNS_TARGET, dnsRecords, domainProblem, normalizeDomain, siteAddress, subdomainProblem } from "./address";
import { findPublishedBySubdomain, getPublished, savePublished } from "./store";
import type { DomainCheck, PublishResult, SubdomainCheck } from "./types";

/**
 * Server side of the Publish steps in the builder. Everything that needs the
 * Sahl backend goes through getSahlClient(), so the same code works with the
 * mock data now and the live API later. Pieces that have no Sahl API yet
 * (sign-in, site storage, hosting) are marked TODO.
 */

/** Public DNS lookup over HTTPS, so the domain check also works in the browser. */
async function resolveDns(name: string, type: "A" | "CNAME"): Promise<string[]> {
  const res = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`);
  if (!res.ok) throw new Error("DNS lookup failed");
  const json = (await res.json()) as { Answer?: { type: number; data: string }[] };
  const code = type === "A" ? 1 : 5;
  return (json.Answer ?? []).filter((a) => a.type === code).map((a) => a.data);
}

/** Free address check: valid, not reserved, and not used by a demo or another restaurant. */
export function checkSubdomain(subdomain: string, siteId: string): SubdomainCheck {
  const problem = subdomainProblem(subdomain);
  if (problem) return { available: false, reason: problem };
  const demo = listSites().some((s) => s.slug === subdomain);
  const other = findPublishedBySubdomain(subdomain);
  if (demo || (other && other.siteId !== siteId)) return { available: false, reason: `${siteAddress(subdomain)} is taken. Try adding your area, like ${subdomain}-downtown.` };
  return { available: true };
}

/**
 * Looks the domain up in public DNS and compares with the records we asked
 * for. Real lookups, so this works as is once DNS_TARGET is the real host.
 */
export async function checkDomain(input: string): Promise<DomainCheck> {
  const domain = normalizeDomain(input);
  const problem = domainProblem(domain);
  if (problem) return { domain, status: "invalid", reason: problem, records: [] };
  const records = dnsRecords(domain);
  const results = await Promise.all(
    records.map(async (r) => {
      try {
        const found = await resolveDns(r.name, r.type === "A" ? "A" : "CNAME");
        const ok = found.some((v) => v.replace(/\.$/, "").toLowerCase() === r.value);
        return { ...r, ok, found };
      } catch {
        return { ...r, ok: false, found: [] as string[] };
      }
    }),
  );
  const status = results.every((r) => r.ok) ? "connected" : "pending";
  return { domain, status, records: results };
}

/**
 * Publishes the draft: validates it, stores it as a new immutable version and
 * points the site's address at it.
 * TODO(storage): move uploaded images (data: URLs) to file storage and replace them with URLs.
 * TODO(hosting): request the HTTPS certificate for the custom domain once its DNS is connected.
 */
/** storeURL: the signed-in Sahl store. The site always publishes with it, whatever the draft says. */
export async function publishSite(input: unknown, storeURL: string): Promise<PublishResult> {
  const parsed = siteSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Something in the site needs fixing first." };
  const config: SiteConfig = { ...parsed.data, orderingURL: storeURL };
  const subdomain = config.publish?.subdomain ?? "";
  const siteId = config.id === "draft" ? `site_${crypto.randomUUID().slice(0, 8)}` : config.id;
  const check = checkSubdomain(subdomain, siteId);
  if (!check.available) return { ok: false, error: check.reason ?? "Choose another address." };
  try {
    await getSahlClient().getStore(config.orderingURL);
  } catch {
    return { ok: false, error: "We couldn't reach your Sahl store. Please try again in a moment." };
  }

  const existing = getPublished(siteId);
  const version = (existing?.versions.at(-1)?.version ?? 0) + 1;
  const live: SiteConfig = { ...config, id: siteId, slug: subdomain };
  const customDomain = config.publish?.customDomain || undefined;
  savePublished({
    siteId,
    subdomain,
    customDomain,
    // Keep the last 20 versions for rollback.
    versions: [...(existing?.versions ?? []), { version, publishedAt: new Date().toISOString(), config: live }].slice(-20),
  });
  const domain = customDomain ? await checkDomain(customDomain) : undefined;
  return { ok: true, siteId, version, address: siteAddress(subdomain), path: `/s/${subdomain}`, customDomain: domain, publishedAt: new Date().toISOString() };
}

export { DNS_TARGET };

/**
 * Web addresses for published sites. Shared by the builder (browser) and the
 * server, so it holds no secrets.
 *
 * SITES_DOMAIN and DNS_TARGET are placeholders until the hosting is set up:
 * every site gets <subdomain>.SITES_DOMAIN with a wildcard certificate, and a
 * custom domain points at DNS_TARGET.
 */
export const SITES_DOMAIN = "sahl.site";
export const DNS_TARGET = {
  /** CNAME target for www and other subdomains. */
  cname: `domains.${SITES_DOMAIN}`,
  /** A record for a bare domain (myrestaurant.com), which can't have a CNAME. 203.0.113.x is a documentation range. */
  ip: "203.0.113.10",
};

/** Words a restaurant can't take as its free address. */
const reserved = new Set(["www", "app", "api", "admin", "builder", "mail", "help", "support", "status", "sahl", "domains", "static", "cdn", "test", "demo"]);

export const subdomainPattern = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/;

/** A free address made from the restaurant's name: "Olive & Ember" -> "olive-and-ember". */
export function suggestSubdomain(name: string): string {
  const s = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/, "");
  return s.length >= 3 ? s : `${s || "my"}-restaurant`;
}

/** Why a free address can't be used, or null if it can (before checking it isn't taken). */
export function subdomainProblem(value: string): string | null {
  if (value.length < 3) return "Use at least 3 characters.";
  if (value.length > 40) return "Use 40 characters or fewer.";
  if (!subdomainPattern.test(value)) return "Use lowercase letters, numbers and dashes, starting and ending with a letter or number.";
  if (value.includes("--")) return "Avoid two dashes in a row.";
  if (reserved.has(value)) return "That address is reserved. Try another.";
  return null;
}

/** Cleans what people paste: "https://WWW.MyPlace.com/menu" -> "www.myplace.com". */
export function normalizeDomain(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, "")
    .replace(/[/?#].*$/, "")
    .replace(/:\d+$/, "")
    .replace(/\.$/, "");
}

export const domainPattern = /^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

export function domainProblem(domain: string): string | null {
  if (!domain) return "Enter your domain.";
  if (!domainPattern.test(domain)) return "Enter a domain like www.myrestaurant.com.";
  if (domain === SITES_DOMAIN || domain.endsWith(`.${SITES_DOMAIN}`)) return `That's a free ${SITES_DOMAIN} address. Enter a domain you own.`;
  return null;
}

/** Two-part endings where the bare domain has three labels (myplace.co.uk). Enough for the regions Sahl serves. */
const twoPartEndings = ["co.uk", "org.uk", "com.au", "co.in", "net.in", "org.in", "co.ae", "com.sa", "com.qa", "com.kw", "com.bh", "com.om", "com.eg", "co.za", "com.sg", "com.my"];

/** myrestaurant.com is a bare domain; www.myrestaurant.com or order.myrestaurant.com is not. */
export function isBareDomain(domain: string): boolean {
  const labels = domain.split(".");
  const ending = labels.slice(-2).join(".");
  return labels.length === (twoPartEndings.includes(ending) ? 3 : 2);
}

export interface DnsRecord {
  type: "A" | "CNAME";
  /** What the registrar calls Host or Name. "@" means the bare domain. */
  host: string;
  value: string;
  /** The full name this record is for. */
  name: string;
}

/**
 * Records the restaurant adds at its domain registrar. For a bare domain we
 * also point www at the site, since guests type both.
 */
export function dnsRecords(domain: string): DnsRecord[] {
  if (isBareDomain(domain)) {
    return [
      { type: "A", host: "@", value: DNS_TARGET.ip, name: domain },
      { type: "CNAME", host: "www", value: DNS_TARGET.cname, name: `www.${domain}` },
    ];
  }
  const labels = domain.split(".");
  const bareLength = twoPartEndings.includes(labels.slice(-2).join(".")) ? 3 : 2;
  return [{ type: "CNAME", host: labels.slice(0, labels.length - bareLength).join("."), value: DNS_TARGET.cname, name: domain }];
}

export function siteAddress(subdomain: string): string {
  return `${subdomain}.${SITES_DOMAIN}`;
}

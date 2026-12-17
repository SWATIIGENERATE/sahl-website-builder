import { getBuilderStore } from "./account";
import { checkDomain, checkSubdomain, publishSite } from "./publish";
import { getTemplate } from "~/lib/site/templates";

/**
 * The Publish steps' API. It runs in the browser in the static (Firebase
 * Hosting) build, so published sites are kept in this browser's storage.
 * intent: "subdomain" | "domain" | "publish".
 * TODO(auth): once the builder opens from a Sahl account, check the session here.
 */
export async function publishApi(body: Record<string, unknown>): Promise<unknown> {
  const str = (k: string) => (typeof body[k] === "string" ? (body[k] as string) : "");
  switch (body.intent) {
    case "subdomain":
      return checkSubdomain(str("subdomain"), str("siteId"));
    case "domain":
      return checkDomain(str("domain"));
    case "publish": {
      const site = body.site as { templateId?: unknown } | undefined;
      const template = getTemplate(typeof site?.templateId === "string" ? site.templateId : "");
      if (!template) throw new Error("Unknown template");
      return publishSite(body.site, getBuilderStore(template.demo));
    }
    default:
      throw new Error("Unknown intent");
  }
}

import { data } from "react-router";
import { getBuilderStore } from "~/lib/publish/account.server";
import { checkDomain, checkSubdomain, publishSite } from "~/lib/publish/publish.server";
import { getTemplate } from "~/lib/site/templates";
import type { Route } from "./+types/builder-publish";

/**
 * JSON endpoint for the Publish steps in the builder.
 * POST { intent: "subdomain" | "domain" | "publish", ... }
 * TODO(auth): once the builder opens from a Sahl account, check the session here.
 */
export async function action({ request }: Route.ActionArgs) {
  if (request.method !== "POST") throw data("Method not allowed", { status: 405 });
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    throw data("Send JSON", { status: 400 });
  }
  const str = (k: string) => (typeof body[k] === "string" ? (body[k] as string) : "");
  switch (body.intent) {
    case "subdomain":
      return checkSubdomain(str("subdomain"), str("siteId"));
    case "domain":
      return checkDomain(str("domain"));
    case "publish": {
      const site = body.site as { templateId?: unknown } | undefined;
      const template = getTemplate(typeof site?.templateId === "string" ? site.templateId : "");
      if (!template) throw data("Unknown template", { status: 400 });
      return publishSite(body.site, getBuilderStore(request, template.demo));
    }
    default:
      throw data("Unknown intent", { status: 400 });
  }
}

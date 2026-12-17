import { redirect } from "react-router";
import { loadSite } from "~/lib/site/load";
import { isOptionalPage, isPageOn, pageInfo, pageLabel, sectionFor, siteMode } from "~/lib/site/pages";
import { SiteRenderer } from "~/templates/SiteRenderer";
import type { Route } from "./+types/page";

/** Inner pages of a multi page site: /s/:slug/about, /gallery, /reviews, /offers, /contact, /reserve. */
export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const data = await loadSite(params.slug);
  const page = params.page;
  if (!isOptionalPage(page) || !isPageOn(data.site, page)) throw new Response("Page not found", { status: 404 });
  if (siteMode(data.site) === "single" && page !== "reserve") {
    // One page site: the content lives on the home page.
    const section = sectionFor(data.site, pageInfo[page].section!);
    throw redirect(`/s/${data.site.slug}${section ? `#${section.id}` : ""}`);
  }
  return { ...data, page };
}

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) return [{ title: "Not found" }];
  const info = pageInfo[loaderData.page];
  return [
    { title: `${pageLabel(loaderData.site, loaderData.page)} | ${loaderData.site.name}` },
    { name: "description", content: `${info.about}. ${loaderData.site.seo.description}` },
  ];
}

export default function SitePage({ loaderData }: Route.ComponentProps) {
  const { page, ...data } = loaderData;
  return <SiteRenderer data={data} page={page} />;
}

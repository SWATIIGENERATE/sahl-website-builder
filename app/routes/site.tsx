import { loadSite } from "~/lib/site/load";
import { SiteRenderer } from "~/templates/SiteRenderer";
import type { Route } from "./+types/site";

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  return loadSite(params.slug);
}

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) return [{ title: "Not found" }];
  return [
    { title: loaderData.site.seo.title },
    { name: "description", content: loaderData.site.seo.description },
    { property: "og:title", content: loaderData.site.seo.title },
    { property: "og:description", content: loaderData.site.seo.description },
  ];
}

export default function Site({ loaderData }: Route.ComponentProps) {
  return <SiteRenderer data={loaderData} page="home" />;
}

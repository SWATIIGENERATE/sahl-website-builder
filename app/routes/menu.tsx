import { loadSite } from "~/lib/site/load";
import { SiteRenderer } from "~/templates/SiteRenderer";
import type { Route } from "./+types/menu";

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  return loadSite(params.slug);
}

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) return [{ title: "Not found" }];
  return [
    { title: `Menu | ${loaderData.site.name}` },
    { name: "description", content: `Order from the full menu of ${loaderData.site.name}.` },
  ];
}

/** The full menu: every category, with the site's own menu style. Exists in both modes (one page sites link to it from search results). */
export default function MenuPage({ loaderData }: Route.ComponentProps) {
  return <SiteRenderer data={loaderData} page="menu" />;
}

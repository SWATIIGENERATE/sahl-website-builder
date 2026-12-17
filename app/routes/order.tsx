import { Link } from "react-router";
import { css } from "styled-system/css";
import { getSahlClient } from "~/lib/sahl/client";
import { formatPrice } from "~/lib/sahl/pricing";
import { getTestOrder, isTestOrderId } from "~/lib/sahl/sandbox.server";
import { loadSite } from "~/lib/site/load.server";
import { SiteRenderer } from "~/templates/SiteRenderer";
import { CheckIcon } from "~/templates/icons";
import { Header } from "~/templates/sections/Header";
import { TestModeBanner } from "~/templates/TestModeBanner";
import { headingStyle, siteButton } from "~/templates/ui";
import type { Route } from "./+types/order";

export async function loader({ params }: Route.LoaderArgs) {
  const site = await loadSite(params.slug);
  const order = isTestOrderId(params.orderId)
    ? getTestOrder(site.store.storeId, params.orderId)
    : await getSahlClient().getOrder(site.store.storeId, params.orderId);
  if (!order) throw new Response("Order not found", { status: 404 });
  return { ...site, order };
}

export function meta({ loaderData }: Route.MetaArgs) {
  return [{ title: loaderData ? `Order ${loaderData.order.orderId} | ${loaderData.site.name}` : "Order" }, { name: "robots", content: "noindex" }];
}

const steps = ["Order placed", "Restaurant confirms", "Being prepared", "Ready / on the way"];

export default function Order({ loaderData }: Route.ComponentProps) {
  const { order, store, site } = loaderData;
  return (
    <SiteRenderer data={loaderData} cartBar={false}>
      <Header solid />
      <main className={css({ maxW: "2xl", mx: "auto", px: { base: "4", md: "8" }, pt: { base: "8", md: "14" }, pb: { base: "16", md: "24" } })}>
        {order.test && <TestModeBanner />}
        <div className={css({ bg: "site.surface", rounded: "min(var(--radii-site), 20px)", boxShadow: "0 0 0 1px var(--colors-site-border)", p: { base: "6", md: "10" }, textAlign: "center" })}>
          <span
            className={css({
              mx: "auto",
              w: "16",
              h: "16",
              rounded: "full",
              bg: "site.primary",
              color: "site.onPrimary",
              display: "grid",
              placeItems: "center",
              animation: "pop .6s cubic-bezier(.2,.8,.2,1)",
            })}
          >
            <CheckIcon size={30} />
          </span>
          <h1 className={css(headingStyle, { fontSize: "clamp(2rem, 5vw, 3rem)", mt: "6" })}>Thank you, your order is in</h1>
          <p className={css({ color: "site.muted", mt: "3" })}>
            Order <strong className={css({ color: "site.text" })}>{order.orderId}</strong> · Total {formatPrice(order.total, store.currency)}, paid when it arrives or when you collect it.
          </p>

          <ol className={css({ textAlign: "left", mt: "8", display: "grid", gap: "0", maxW: "sm", mx: "auto" })}>
            {steps.map((s, i) => {
              const done = i === 0;
              return (
                <li key={s} className={css({ display: "flex", gap: "4", position: "relative", pb: "5", _last: { pb: "0" } })}>
                  {i < steps.length - 1 && <span aria-hidden className={css({ position: "absolute", left: "3", top: "7", bottom: "0", w: "2px", bg: "site.border" })} />}
                  <span
                    className={css({
                      w: "6",
                      h: "6",
                      flexShrink: 0,
                      rounded: "full",
                      display: "grid",
                      placeItems: "center",
                      bg: done ? "site.primary" : "site.surface",
                      color: "site.onPrimary",
                      boxShadow: done ? "none" : "inset 0 0 0 2px var(--colors-site-border)",
                      position: "relative",
                    })}
                  >
                    {done && <CheckIcon size={14} />}
                  </span>
                  <span className={css({ fontWeight: done ? "700" : "500", color: done ? "site.text" : "site.muted", pt: "0.5" })}>{s}</span>
                </li>
              );
            })}
          </ol>

          <div className={css({ display: "flex", gap: "3", justifyContent: "center", flexWrap: "wrap", mt: "10" })}>
            <Link to={`/s/${site.slug}/menu`} className={siteButton()}>
              Order something else
            </Link>
            <Link to={`/s/${site.slug}`} className={siteButton({ tone: "outline" })}>
              Back to {site.name}
            </Link>
          </div>
        </div>
      </main>
    </SiteRenderer>
  );
}

import { getSahlClient } from "~/lib/sahl/client";
import type { AccountStore } from "./types";

/**
 * The Sahl store the builder is signed in to. Restaurants open the builder
 * from their Sahl login, so the store is never asked for: the preview, the
 * checkout options and publishing all use it.
 *
 * TODO(auth): read the orderingURL from the Sahl login session.
 * Until then: SAHL_BUILDER_STORE if set (any mock store's orderingURL),
 * otherwise the template's demo store, so each template previews with a menu
 * that suits it.
 */
export function getBuilderStore(templateDemo: string): string {
  return (import.meta.env.VITE_SAHL_BUILDER_STORE as string | undefined) || templateDemo;
}

/** A summary of the signed-in store for the Publish steps. */
export async function getAccountStore(orderingURL: string): Promise<AccountStore> {
  const sahl = getSahlClient();
  const store = await sahl.getStore(orderingURL);
  const menu = await sahl.getMenu(store.storeId);
  return {
    orderingURL,
    name: store.storeName,
    currency: store.currency,
    orderTypes: store.orderTypes,
    paymentTypes: store.paymentTypes,
    cashOrderLimit: store.cashOrderLimit,
    categories: menu.length,
    dishes: menu.reduce((n, c) => n + c.itemsData.length, 0),
    photos: menu.flatMap((c) => c.itemsData).filter((i) => i.img_url).slice(0, 4).map((i) => i.img_url!),
  };
}

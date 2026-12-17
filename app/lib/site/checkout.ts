import type { OrderType, PaymentType, SahlStore } from "~/lib/sahl/types";
import type { SiteConfig } from "./schema";

/**
 * What the website's checkout offers: the order types and payment methods the
 * restaurant chose in the Publish steps, limited to what its Sahl store
 * supports. A choice the store no longer supports is dropped; if nothing is
 * left, everything the store supports is offered so checkout never breaks.
 */
export function checkoutOptions(site: SiteConfig, store: SahlStore) {
  const pick = <T extends string>(supported: T[], chosen: T[] | undefined) => {
    const both = chosen ? supported.filter((t) => chosen.includes(t)) : supported;
    return both.length ? both : supported;
  };
  return {
    orderTypes: pick<OrderType>(store.orderTypes, site.ordering?.orderTypes),
    payments: pick<PaymentType>(store.paymentTypes, site.ordering?.payments),
    minOrder: site.ordering?.minOrder ?? 0,
  };
}

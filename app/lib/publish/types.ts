import type { OrderType, PaymentType } from "~/lib/sahl/types";
import type { DnsRecord } from "./address";

/** A Sahl store the restaurant can connect, with a summary of its menu. */
export interface AccountStore {
  orderingURL: string;
  name: string;
  currency: string;
  orderTypes: OrderType[];
  paymentTypes: PaymentType[];
  cashOrderLimit?: number;
  categories: number;
  dishes: number;
  photos: string[];
}

export interface SubdomainCheck {
  available: boolean;
  reason?: string;
}

export interface DomainCheck {
  domain: string;
  /** connected: every record points at us. pending: not yet (DNS can take up to a day). */
  status: "connected" | "pending" | "invalid";
  reason?: string;
  records: (DnsRecord & { ok?: boolean; found?: string[] })[];
}

export type PublishResult =
  | { ok: true; siteId: string; version: number; address: string; path: string; customDomain?: DomainCheck; publishedAt: string }
  | { ok: false; error: string };

/** What the builder remembers about the last publish of a draft. */
export interface PublishRecord {
  siteId: string;
  version: number;
  address: string;
  path: string;
  publishedAt: string;
  /** The config that was published, to tell whether there are changes to publish. */
  snapshot: string;
}

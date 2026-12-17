import { requestDestination } from "./pages";
import type { SiteConfig } from "./schema";

export interface TableRequest {
  date: string;
  time: string;
  guests: number;
  name: string;
  phone: string;
  note?: string;
}

export interface SentRequest extends TableRequest {
  id: string;
  site: string;
  via: "whatsapp" | "email";
  to: string;
  text: string;
  at: string;
}

/** Recent requests, newest first. Test mode keeps them here instead of sending. */
const outbox: SentRequest[] = [];

/** The request written out in full, so staff can confirm with one reply. */
export function requestText(site: SiteConfig, r: TableRequest): string {
  const day = new Date(`${r.date}T00:00`).toLocaleDateString("en", { weekday: "long", day: "numeric", month: "long" });
  if (site.reservation?.kind === "order") {
    return [`Custom order request for ${site.name}`, `Collect on: ${day}`, `Time: ${r.time}`, `Serves: ${r.guests}`, `Name: ${r.name}`, `Phone: ${r.phone}`, r.note ? `Their idea: ${r.note}` : ""]
      .filter(Boolean)
      .join("\n");
  }
  return [
    `Table booking request for ${site.name}`,
    `Date: ${day}`,
    `Time: ${r.time}`,
    `Guests: ${r.guests}`,
    `Name: ${r.name}`,
    `Phone: ${r.phone}`,
    r.note ? `Note: ${r.note}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Sends a booking request to the restaurant on the channel the owner chose
 * in the builder. The guest never sees where it goes. Delivery through a
 * WhatsApp Business number or an email service is connected at publishing;
 * until then (and always in test mode) requests are kept in the outbox.
 */
export async function sendTableRequest(site: SiteConfig, request: TableRequest, sandbox: boolean): Promise<SentRequest> {
  const dest = requestDestination(site);
  if (!dest) throw new Error("This restaurant has no address for booking requests");
  const sent: SentRequest = {
    ...request,
    id: crypto.randomUUID(),
    site: site.slug,
    via: dest.via,
    to: dest.to,
    text: requestText(site, request),
    at: new Date().toISOString(),
  };
  outbox.unshift(sent);
  outbox.length = Math.min(outbox.length, 200);
  if (sandbox) console.info(`[test mode] booking request for ${site.slug} via ${dest.via}:\n${sent.text}`);
  return sent;
}

export function recentRequests(slug: string): SentRequest[] {
  return outbox.filter((r) => r.site === slug);
}

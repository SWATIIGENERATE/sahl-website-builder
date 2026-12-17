import { data } from "react-router";
import { z } from "zod";
import { requestDestination } from "~/lib/site/pages";
import { loadSite } from "~/lib/site/load.server";
import { sendTableRequest } from "~/lib/site/requests.server";
import type { Route } from "./+types/request";

const requestSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  guests: z.coerce.number().int().min(1).max(50),
  name: z.string().trim().min(1).max(80),
  phone: z.string().trim().min(5).max(30),
  note: z.string().trim().max(300).optional(),
});

export type RequestResult = { ok: true } | { ok: false; error: string };

/** Table booking requests from the site. Where they go is the owner's choice and stays on the server. */
export async function action({ params, request }: Route.ActionArgs) {
  const { site, sandbox } = await loadSite(params.slug);
  if (!requestDestination(site)) return data<RequestResult>({ ok: false, error: "Booking requests are not available. Please call us." }, { status: 400 });
  const parsed = requestSchema.safeParse(Object.fromEntries(await request.formData()));
  if (!parsed.success) return data<RequestResult>({ ok: false, error: "Please check the details and try again." }, { status: 400 });
  const max = site.reservation?.maxGuests ?? 50;
  if (parsed.data.guests > max) return data<RequestResult>({ ok: false, error: `For more than ${max} ${site.reservation?.kind === "order" ? "people" : "guests"}, please call us.` }, { status: 400 });
  await sendTableRequest(site, { ...parsed.data, note: parsed.data.note || undefined }, !!sandbox);
  return data<RequestResult>({ ok: true });
}

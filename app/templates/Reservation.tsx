import { useMemo, useState } from "react";
import { css, cx } from "styled-system/css";
import { useFetcher } from "react-router";
import { requestDestination, sectionFor } from "~/lib/site/pages";
import type { RequestResult } from "~/routes/request";
import { useSite } from "./context";
import { CheckIcon } from "./icons";
import { formInput, formLabel, formSelect, headingStyle, siteButton } from "./ui";

export const defaultReservation = { heading: "Book a table", text: "Tell us when you'd like to come. We'll confirm your table shortly.", maxGuests: 12 };

/** Half-hour slots from 08:00 to 23:30. */
const times = Array.from({ length: 32 }, (_, i) => {
  const m = 8 * 60 + i * 30;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${m % 60 === 0 ? "00" : "30"}`;
});

/**
 * Table booking request. The form posts to the site's server, which sends
 * it to the restaurant on the channel the owner chose in the builder
 * (WhatsApp or email). Guests only see "Send request", never where it goes.
 * Without any address, guests are asked to call.
 */
export function ReservationForm() {
  const { site, preview } = useSite();
  const contact = sectionFor(site, "contact");
  const settings = site.reservation ?? defaultReservation;
  // Custom orders (cakes, catering) ask for a collection day and how many it serves, instead of a table.
  const order = site.reservation?.kind === "order";
  const words = order
    ? { date: "Collection date", guests: "Serves", unit: ["person", "people"], noteLabel: "Your idea", notePlaceholder: "Flavour, colours, theme, message on the cake…", confirm: "to confirm your order", call: "Call us to order. We'll be happy to help.", again: "Send another request", footer: "Your order is confirmed" }
    : { date: "Date", guests: "Guests", unit: ["guest", "guests"], noteLabel: "Anything we should know?", notePlaceholder: "Birthday, high chair, window table…", confirm: "to confirm your table", call: "Call us to book your table. We'll be happy to help.", again: "Book another table", footer: "Your table is confirmed" };
  const canSend = !!requestDestination(site);
  const phone = contact?.phone ?? "";
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [form, setForm] = useState({ date: today, time: site.reservation?.kind === "order" ? "12:00" : "19:30", guests: site.reservation?.kind === "order" ? "8" : "2", name: "", phone: "", note: "" });
  const [previewSent, setPreviewSent] = useState(false);
  const fetcher = useFetcher<RequestResult>();
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const sending = fetcher.state !== "idle";
  const sent = previewSent || (fetcher.state === "idle" && fetcher.data?.ok === true);
  const error = fetcher.state === "idle" && fetcher.data && !fetcher.data.ok ? fetcher.data.error : "";

  function submit(e: React.FormEvent) {
    e.preventDefault();
    // The builder preview never sends anything.
    if (preview) return setPreviewSent(true);
    fetcher.submit(form, { method: "post", action: `/s/${site.slug}/request` });
  }

  if (sent) {
    return (
      <div role="status" className={css({ textAlign: "center", py: "6", display: "flex", flexDir: "column", alignItems: "center", gap: "3" })}>
        <span aria-hidden className={css({ w: "14", h: "14", rounded: "full", display: "grid", placeItems: "center", bg: "site.primary", color: "site.onPrimary", animation: "popIn .4s cubic-bezier(.2,.7,.2,1)" })}>
          <CheckIcon size={26} />
        </span>
        <p className={css(headingStyle, { fontSize: "2xl" })}>Request sent</p>
        <p className={css({ color: "site.muted", maxW: "36ch" })}>
          Thank you{form.name ? `, ${form.name.split(" ")[0]}` : ""}. {site.name} will contact you on {form.phone || "your number"} {words.confirm}.
        </p>
        <button type="button" onClick={() => { setPreviewSent(false); fetcher.reset?.(); setForm((f) => ({ ...f, note: "" })); }} className={siteButton({ size: "sm", tone: "outline" })}>
          {words.again}
        </button>
      </div>
    );
  }

  if (!canSend) {
    return (
      <div className={css({ textAlign: "center", py: "4" })}>
        <p className={css({ color: "site.muted", mb: "5" })}>{words.call}</p>
        {phone && (
          <a href={`tel:${phone.replace(/\s/g, "")}`} className={siteButton({ size: "lg" })}>
            Call {phone}
          </a>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className={css({ display: "grid", gap: "5" })}>
      <div className={css({ display: "grid", gap: "4", gridTemplateColumns: { base: "1fr 1fr", sm: "1.3fr 1fr 1fr" } })}>
        <label className={css({ gridColumn: { base: "1 / -1", sm: "auto" } })}>
          <span className={formLabel}>{words.date}</span>
          <input type="date" required min={today} value={form.date} onChange={set("date")} className={formInput} />
        </label>
        <label>
          <span className={formLabel}>Time</span>
          <select value={form.time} onChange={set("time")} className={cx(formInput, formSelect)}>
            {times.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          <span className={formLabel}>{words.guests}</span>
          <select value={form.guests} onChange={set("guests")} className={cx(formInput, formSelect)}>
            {Array.from({ length: settings.maxGuests }, (_, i) => String(i + 1)).map((n) => (
              <option key={n} value={n}>
                {n} {n === "1" ? words.unit[0] : words.unit[1]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className={css({ display: "grid", gap: "4", gridTemplateColumns: { base: "1fr", sm: "1fr 1fr" } })}>
        <label>
          <span className={formLabel}>Name</span>
          <input required autoComplete="name" value={form.name} onChange={set("name")} placeholder="Your name" className={formInput} />
        </label>
        <label>
          <span className={formLabel}>Mobile number</span>
          <input required type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} placeholder="+971 50 123 4567" className={formInput} />
        </label>
      </div>
      <label>
        <span className={formLabel}>
          {words.noteLabel} <span className={css({ fontWeight: "400", color: "site.muted" })}>(optional)</span>
        </span>
        <input value={form.note} onChange={set("note")} placeholder={words.notePlaceholder} className={formInput} />
      </label>
      <button type="submit" disabled={sending} className={css(siteButton.raw({ size: "lg" }), { w: "full" })}>
        {sending ? "Sending…" : "Send request"}
      </button>
      <p role={error ? "alert" : undefined} className={cx(css({ fontSize: "sm", textAlign: "center" }), error ? css({ color: "#d14343", fontWeight: "600" }) : css({ color: "site.muted" }))}>
        {error || `${words.footer} when ${site.name} contacts you.${phone ? ` Or call ${phone}.` : ""}`}
      </p>
    </form>
  );
}

import { css } from "styled-system/css";
import { formatPrice } from "~/lib/sahl/pricing";
import type { CartLine } from "~/lib/sahl/types";

/** The options chosen for a cart line, one per row, with any extra price, and the guest's note (like the message on a cake). */
export function AddOnList({ addOns, currency, note }: { addOns: CartLine["addOns"]; currency: string; note?: string }) {
  if (!addOns.length && !note) return null;
  return (
    <ul aria-label="Chosen options" className={css({ mt: "1", display: "flex", flexDir: "column", gap: "0.5", fontSize: "sm", color: "site.muted" })}>
      {addOns.map((a) => (
        <li key={a.optionId} className={css({ display: "flex", gap: "2", alignItems: "baseline" })}>
          <span aria-hidden className={css({ w: "1", h: "1", flexShrink: 0, rounded: "full", bg: "site.primary", transform: "translateY(-2px)" })} />
          <span className={css({ flex: "1", minW: "0" })}>{a.title}</span>
          {a.price > 0 && <span className={css({ fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" })}>+{formatPrice(a.price, currency)}</span>}
        </li>
      ))}
      {note && (
        <li className={css({ display: "flex", gap: "2", alignItems: "baseline", fontStyle: "italic", color: "site.text" })}>
          <span aria-hidden className={css({ w: "1", h: "1", flexShrink: 0, rounded: "full", bg: "site.primary", transform: "translateY(-2px)" })} />
          <span className={css({ flex: "1", minW: "0", overflowWrap: "anywhere" })}>“{note}”</span>
        </li>
      )}
    </ul>
  );
}

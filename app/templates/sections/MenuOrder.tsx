import { css, cx } from "styled-system/css";
import { useCart, useStoreCart } from "~/features/cart/store";
import type { SahlItem } from "~/lib/sahl/types";
import { useOrdering, useSite } from "../context";
import { MinusIcon, PlusIcon, SlidersIcon, TrashIcon } from "../icons";

/**
 * How a dish's Add button and quantity control look. Each template's menu
 * layout has its own, so the control feels part of the design:
 * - classic (Hearth): framed button, framed stepper with a serif count
 * - list (Maison): spaced small capitals, hairline stepper in the accent colour
 * - tiles (Brew): round button on the photo that grows into a frosted pill
 * - bold (Slice): round brand button that grows into a solid brand pill
 * - soft (Garden): round button that grows into a soft tinted pill
 * - cups (Pour): bold "+ Add" pill that grows into a chunky brand stepper
 * - vitrine (Velvet): a fine outlined pill in small capitals ("Choose" for cakes with options), and a hairline stepper with an italic count
 */
export type OrderLook = "classic" | "list" | "tiles" | "bold" | "soft" | "cups" | "vitrine";

/** All cart lines for this dish (one per set of options), and their total. */
function useDishInCart(itemId: string) {
  const { store } = useSite();
  const lines = useStoreCart(store.storeId).filter((l) => l.itemId === itemId);
  return { lines, quantity: lines.reduce((n, l) => n + l.quantity, 0) };
}

const layer = css({ position: "relative", zIndex: "1" });

/**
 * Add button that turns into − n + once the dish is in the cart.
 * For a dish with options, + opens the options again (another one may be
 * chosen differently) and − takes away the last one added.
 */
export function OrderControl({ item, look, onAdd, onOpen }: { item: SahlItem; look: OrderLook; onAdd: () => void; onOpen: () => void }) {
  const ordering = useOrdering();
  const { store } = useSite();
  const setQuantity = useCart((s) => s.setQuantity);
  const { lines, quantity } = useDishInCart(item._id);

  if (!item.available) {
    return (
      <span className={cx(layer, css({ fontSize: "xs", fontWeight: "600", color: "site.muted", px: "3", py: "1.5", rounded: "full", boxShadow: "inset 0 0 0 1px var(--colors-site-border)", bg: "site.surface", whiteSpace: "nowrap" }))}>
        Sold out
      </span>
    );
  }
  // Showcase site: no ordering, the dish opens for details only.
  if (!ordering) return null;

  const hasOptions = Boolean(item.addOns?.length);
  if (quantity === 0) return <AddButton item={item} look={look} onAdd={onAdd} hasOptions={hasOptions} />;

  const last = lines[lines.length - 1];
  const less = () => setQuantity(store.storeId, last.key, last.quantity - 1);
  const more = () => (hasOptions ? onOpen() : setQuantity(store.storeId, last.key, last.quantity + 1));
  const s = steppers[look];
  return (
    <div role="group" aria-label={`${item.title} in your order`} className={cx(layer, s.wrap)}>
      <button type="button" className={s.btn} onClick={less} aria-label={quantity === 1 ? `Remove ${item.title}` : `One less ${item.title}`}>
        {quantity === 1 && look !== "list" ? <TrashIcon size={15} /> : <MinusIcon size={15} />}
      </button>
      <span aria-live="polite" className={s.count}>
        {quantity}
      </span>
      <button type="button" className={s.btn} onClick={more} aria-label={hasOptions ? `Add another ${item.title}, choose options` : `One more ${item.title}`}>
        <PlusIcon size={15} />
      </button>
    </div>
  );
}

function AddButton({ item, look, onAdd, hasOptions }: { item: SahlItem; look: OrderLook; onAdd: () => void; hasOptions: boolean }) {
  const label = hasOptions ? `Add ${item.title}, choose options` : `Add ${item.title}`;
  if (look === "classic" || look === "list" || look === "vitrine") {
    return (
      <button type="button" aria-label={label} onClick={onAdd} className={cx(layer, addText[look])}>
        {look === "vitrine" && hasOptions ? "Choose" : "Add"}
        <PlusIcon size={13} />
      </button>
    );
  }
  if (look === "cups") {
    return (
      <button type="button" aria-label={label} onClick={onAdd} className={cx(layer, cupsAdd)}>
        <PlusIcon size={15} />
        {hasOptions ? "Choose" : "Add"}
      </button>
    );
  }
  return (
    <button type="button" aria-label={label} onClick={onAdd} className={cx(layer, roundAdd, look === "tiles" && css({ boxShadow: "0 10px 24px -8px rgba(0,0,0,.55)" }))}>
      <PlusIcon size={18} />
    </button>
  );
}

/**
 * "Options: Doneness · Sides · Sauces". Shown under any dish with choices,
 * and opens them, so guests see what they can pick before adding.
 */
export function OptionsHint({ item, onOpen, tone = "text" }: { item: SahlItem; onOpen: () => void; tone?: "text" | "chip" }) {
  if (!item.addOns?.length || !item.available) return null;
  const names = item.addOns.map((g) => g.title).join(" · ");
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`See options for ${item.title}: ${names}`}
      className={cx(
        layer,
        css({ display: "inline-flex", alignItems: "center", gap: "1.5", maxW: "full", fontSize: "xs", fontWeight: "600", color: "site.primary", cursor: "pointer", textAlign: "left", _hover: { textDecoration: "underline", textUnderlineOffset: "3px" } }),
        tone === "chip" && css({ px: "2.5", py: "1", rounded: "full", bg: "color-mix(in srgb, var(--colors-site-primary) 12%, transparent)", _hover: { textDecoration: "none", bg: "color-mix(in srgb, var(--colors-site-primary) 20%, transparent)" } }),
      )}
    >
      <SlidersIcon size={14} />
      <span className={css({ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" })}>Options: {names}</span>
    </button>
  );
}

const roundAdd = css({
  w: "10",
  h: "10",
  flexShrink: 0,
  rounded: "full",
  bg: "site.primary",
  color: "site.onPrimary",
  display: "grid",
  placeItems: "center",
  cursor: "pointer",
  boxShadow: "0 6px 16px -6px rgba(0,0,0,.4)",
  transition: "transform 0.3s cubic-bezier(.2,.7,.2,1)",
  _hover: { transform: "rotate(90deg) scale(1.08)" },
  _active: { animation: "pop 0.35s" },
});

const cupsAdd = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "1.5",
  h: { base: "9", md: "10" },
  px: { base: "4", md: "5" },
  flexShrink: 0,
  rounded: "full",
  bg: "site.primary",
  color: "site.onPrimary",
  fontWeight: "700",
  fontSize: "sm",
  cursor: "pointer",
  boxShadow: "0 10px 22px -12px var(--colors-site-primary)",
  transition: "transform .35s cubic-bezier(.2,.9,.2,1.3)",
  _hover: { transform: "scale(1.06)" },
  _active: { transform: "scale(.94)" },
  "& svg": { transition: "transform .35s cubic-bezier(.2,.9,.2,1.3)" },
  "&:hover svg": { transform: "rotate(90deg)" },
});

const addText: Record<"classic" | "list" | "vitrine", string> = {
  vitrine: css({
    display: "inline-flex",
    alignItems: "center",
    gap: "2",
    h: "10",
    px: "5",
    flexShrink: 0,
    rounded: "full",
    fontSize: "11px",
    fontWeight: "600",
    letterSpacing: "0.2em",
    textTransform: "uppercase",
    color: "site.text",
    boxShadow: "inset 0 0 0 1px currentColor",
    cursor: "pointer",
    transition: "background .3s, color .3s, box-shadow .3s",
    _hover: { bg: "site.primary", color: "site.onPrimary", boxShadow: "inset 0 0 0 1px var(--colors-site-primary)" },
  }),
  classic: css({
    display: "inline-flex",
    alignItems: "center",
    gap: "1.5",
    h: "10",
    px: "4",
    flexShrink: 0,
    rounded: "site",
    fontSize: "sm",
    fontWeight: "600",
    color: "site.text",
    boxShadow: "inset 0 0 0 1.5px currentColor",
    cursor: "pointer",
    transition: "all .25s",
    _hover: { bg: "site.primary", color: "site.onPrimary", boxShadow: "inset 0 0 0 1.5px var(--colors-site-primary)" },
  }),
  list: css({
    display: "inline-flex",
    alignItems: "center",
    gap: "1.5",
    flexShrink: 0,
    py: "1.5",
    fontSize: "xs",
    fontWeight: "600",
    letterSpacing: "0.22em",
    textTransform: "uppercase",
    color: "site.accent",
    borderBottomWidth: "1px",
    borderColor: "currentColor",
    cursor: "pointer",
    transition: "letter-spacing .3s, opacity .3s",
    _hover: { letterSpacing: "0.3em" },
  }),
};

const grow = { animation: "popIn .35s cubic-bezier(.2,.7,.2,1)", _motionOff: { animation: "none" } };
const roundBtn = { display: "grid", placeItems: "center", rounded: "full", cursor: "pointer", transition: "background .2s, transform .2s", _active: { transform: "scale(.9)" } };

const steppers: Record<OrderLook, { wrap: string; btn: string; count: string }> = {
  vitrine: {
    wrap: css({ ...grow, display: "inline-flex", alignItems: "center", gap: "1", h: "10", px: "1", flexShrink: 0, rounded: "full", boxShadow: "inset 0 0 0 1px var(--colors-site-primary)" }),
    btn: css({ ...roundBtn, w: "8", h: "8", color: "site.primary", _hover: { bg: "color-mix(in srgb, var(--colors-site-primary) 12%, transparent)" } }),
    count: css({ minW: "6", textAlign: "center", fontFamily: "var(--fonts-site-heading)", fontStyle: "italic", fontSize: "xl", color: "site.text", fontVariantNumeric: "lining-nums tabular-nums" }),
  },
  classic: {
    wrap: css({ ...grow, display: "inline-flex", alignItems: "stretch", h: "10", flexShrink: 0, rounded: "site", boxShadow: "inset 0 0 0 1.5px var(--colors-site-primary)", overflow: "hidden" }),
    btn: css({ display: "grid", placeItems: "center", w: "9", color: "site.primary", cursor: "pointer", transition: "background .2s", _hover: { bg: "color-mix(in srgb, var(--colors-site-primary) 14%, transparent)" } }),
    count: css({ display: "grid", placeItems: "center", minW: "8", px: "1", fontFamily: "var(--fonts-site-heading)", fontSize: "lg", color: "site.text", fontVariantNumeric: "tabular-nums", borderInlineWidth: "1px", borderColor: "color-mix(in srgb, var(--colors-site-primary) 40%, transparent)" }),
  },
  list: {
    wrap: css({ ...grow, display: "inline-flex", alignItems: "center", gap: "3", flexShrink: 0 }),
    btn: css({ display: "grid", placeItems: "center", w: "8", h: "8", color: "site.accent", boxShadow: "inset 0 0 0 1px var(--colors-site-accent)", cursor: "pointer", transition: "all .2s", _hover: { bg: "site.accent", color: "site.bg" } }),
    count: css({ minW: "5", textAlign: "center", fontFamily: "var(--fonts-site-heading)", fontSize: "xl", color: "site.text", fontVariantNumeric: "tabular-nums" }),
  },
  tiles: {
    wrap: css({ ...grow, display: "inline-flex", alignItems: "center", gap: "1", p: "1", rounded: "full", bg: "rgba(20,16,12,.62)", backdropFilter: "blur(10px) saturate(1.4)", color: "white", boxShadow: "0 10px 24px -8px rgba(0,0,0,.55), inset 0 0 0 1px rgba(255,255,255,.18)" }),
    btn: css({ ...roundBtn, w: "8", h: "8", _hover: { bg: "rgba(255,255,255,.16)" } }),
    count: css({ minW: "5", textAlign: "center", fontWeight: "700", fontVariantNumeric: "tabular-nums" }),
  },
  bold: {
    wrap: css({ ...grow, display: "inline-flex", alignItems: "center", gap: "1", p: "1", rounded: "full", bg: "site.primary", color: "site.onPrimary", boxShadow: "0 10px 22px -10px var(--colors-site-primary)" }),
    btn: css({ ...roundBtn, w: "8", h: "8", _hover: { bg: "rgba(255,255,255,.18)" } }),
    count: css({ minW: "6", textAlign: "center", fontWeight: "800", fontSize: "md", fontVariantNumeric: "tabular-nums" }),
  },
  cups: {
    wrap: css({ ...grow, display: "inline-flex", alignItems: "center", gap: "1", p: "1", h: { base: "9", md: "10" }, rounded: "full", bg: "site.primary", color: "site.onPrimary", boxShadow: "0 10px 22px -12px var(--colors-site-primary)" }),
    btn: css({ ...roundBtn, w: { base: "7", md: "8" }, h: { base: "7", md: "8" }, _hover: { bg: "rgba(255,255,255,.2)" } }),
    count: css({ minW: "6", textAlign: "center", fontWeight: "800", fontSize: "md", fontVariantNumeric: "tabular-nums" }),
  },
  soft: {
    wrap: css({ ...grow, display: "inline-flex", alignItems: "center", gap: "1", p: "1", rounded: "full", bg: "color-mix(in srgb, var(--colors-site-primary) 14%, var(--colors-site-surface))", color: "site.primary" }),
    btn: css({ ...roundBtn, w: "8", h: "8", bg: "site.surface", boxShadow: "0 2px 6px -2px rgba(0,0,0,.2)", _hover: { bg: "site.primary", color: "site.onPrimary" } }),
    count: css({ minW: "6", textAlign: "center", fontWeight: "700", fontVariantNumeric: "tabular-nums" }),
  },
};

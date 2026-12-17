import { Dialog } from "@ark-ui/react/dialog";
import { Portal } from "@ark-ui/react/portal";
import { useState } from "react";
import { css, cx } from "styled-system/css";
import { FoodTypeMark } from "~/components/FoodTypeMark";
import { formatPrice } from "~/lib/sahl/pricing";
import type { CartLine, SahlAddOnGroup, SahlItem } from "~/lib/sahl/types";
import { resized } from "~/lib/site/images";
import { useOrdering, useSite } from "~/templates/context";
import { CheckIcon, CloseIcon } from "~/templates/icons";
import { Stepper } from "~/templates/Stepper";
import { headingStyle, siteButton } from "~/templates/ui";
import { dialogBackdrop, dialogContent, dialogPositioner, iconButton } from "./dialogStyles";
import { useCart, useCartDrawer, useStoreCart } from "./store";

type Picked = CartLine["addOns"];

/**
 * A dish, ready to add: photo beside the name and price, a quantity
 * stepper, its option groups as panels (pick one: radios; pick several:
 * checkboxes up to the group's max_selectable), and a live total. With
 * online ordering off it shows the same details without the order controls.
 */
export function ItemDialog({ item, categoryId, onClose }: { item: SahlItem; categoryId: string; onClose: () => void }) {
  const { store, portalRef } = useSite();
  const ordering = useOrdering();
  const add = useCart((s) => s.add);
  const cartCount = useStoreCart(store.storeId).reduce((n, l) => n + l.quantity, 0);
  const openCart = useCartDrawer((s) => s.setOpen);
  const [selected, setSelected] = useState<Picked>([]);
  const [quantity, setQuantity] = useState(1);
  const [flagged, setFlagged] = useState(false);
  // A group like "Message on the cake": once an option in it is chosen, the guest writes the message (sent as the line's note).
  const [message, setMessage] = useState("");
  const messageGroup = (item.addOns ?? []).find((g) => /message|inscription|writing/i.test(g.title));
  const wantsMessage = !!messageGroup && selected.some((a) => a.groupId === messageGroup._id);
  const missing = (item.addOns ?? []).filter(
    (g) => selected.filter((a) => a.groupId === g._id).length < (g.min_selectable ?? 0) || (g === messageGroup && wantsMessage && !message.trim()),
  );

  function toggle(group: SahlAddOnGroup, option: { _id: string; title: string; price: number }) {
    const pick = { groupId: group._id, optionId: option._id, title: option.title, price: option.price };
    setSelected((prev) => {
      if (prev.some((a) => a.optionId === option._id)) return prev.filter((a) => a.optionId !== option._id);
      // Pick one: choosing another replaces it.
      if (group.max_selectable === 1) return [...prev.filter((a) => a.groupId !== group._id), pick];
      if (prev.filter((a) => a.groupId === group._id).length >= group.max_selectable) return prev;
      return [...prev, pick];
    });
  }

  const unit = item.price + selected.reduce((s, a) => s + a.price, 0);
  const total = unit * quantity;

  function addToOrder(thenOpenCart: boolean) {
    if (missing.length) {
      // Point at the first required choice that is still empty.
      setFlagged(false);
      requestAnimationFrame(() => setFlagged(true));
      document.getElementById(`group-${missing[0]._id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    add(store.storeId, { itemId: item._id, categoryId, title: item.title, unitPrice: item.price, quantity, addOns: selected, instructions: wantsMessage ? message.trim() : undefined });
    onClose();
    if (thenOpenCart) openCart(true);
  }

  return (
    <Dialog.Root open onOpenChange={(d) => !d.open && onClose()}>
      <Portal container={portalRef}>
        <Dialog.Backdrop className={dialogBackdrop} />
        <Dialog.Positioner className={dialogPositioner}>
          <Dialog.Content className={dialogContent} style={{ maxWidth: "min(680px, 100%)" }}>
            <div className={css({ position: "absolute", top: "3", right: "3", zIndex: "1" })}>
              <Dialog.CloseTrigger aria-label="Close" className={iconButton}>
                <CloseIcon />
              </Dialog.CloseTrigger>
            </div>

            <div className={css({ position: "relative", overflowY: "auto", overscrollBehavior: "contain", flex: "1", minH: "0", p: { base: "5", md: "8" }, pt: { base: "6", md: "8" } })}>
              {/* Photo beside name, price and quantity */}
              <div className={css({ display: "grid", gridTemplateColumns: item.img_url ? { base: "96px 1fr", sm: "150px 1fr", md: "200px 1fr" } : "1fr", gap: { base: "4", md: "7" }, alignItems: "start", pr: { base: "10", md: "8" } })}>
                {item.img_url && (
                  <div className={css({ aspectRatio: "1", overflow: "hidden", rounded: "min(var(--radii-site), 18px)", bg: "site.bg", boxShadow: "0 14px 30px -18px rgba(0,0,0,.45)" })}>
                    <img src={resized(item.img_url, 420, 420)} alt="" className={css({ w: "full", h: "full", objectFit: "cover" })} />
                  </div>
                )}
                <div className={css({ minW: "0", display: "flex", flexDir: "column", gap: { base: "1.5", md: "2.5" } })}>
                  <div className={css({ display: "flex", alignItems: "center", gap: "2" })}>
                    <FoodTypeMark type={item.food_type} />
                  </div>
                  <Dialog.Title className={css(headingStyle, { fontSize: { base: "xl", sm: "2xl", md: "3xl" }, lineHeight: "1.15" })}>{item.title}</Dialog.Title>
                  <p className={css({ fontWeight: "700", fontSize: { base: "md", md: "lg" }, color: "site.primary", fontVariantNumeric: "tabular-nums" })}>{formatPrice(item.price, store.currency)}</p>
                  {item.description && <Dialog.Description className={css({ color: "site.muted", lineHeight: "1.55", fontSize: { base: "sm", md: "md" }, hideBelow: "sm" })}>{item.description}</Dialog.Description>}
                  {ordering && (
                    <div className={css({ mt: { base: "1", md: "2" }, hideBelow: "sm" })}>
                      <Stepper value={quantity} onChange={(n) => setQuantity(Math.min(99, Math.max(1, n)))} label={item.title} />
                    </div>
                  )}
                </div>
              </div>
              {/* Phones: description and quantity get the full width under the photo. */}
              {(item.description || ordering) && (
                <div className={css({ hideFrom: "sm", mt: "4", display: "flex", flexDir: "column", gap: "4" })}>
                  {item.description && <p className={css({ color: "site.muted", lineHeight: "1.55", fontSize: "sm" })}>{item.description}</p>}
                  {ordering && (
                    <div className={css({ display: "flex", alignItems: "center", justifyContent: "space-between" })}>
                      <span className={css({ fontSize: "sm", fontWeight: "600" })}>Quantity</span>
                      <Stepper value={quantity} onChange={(n) => setQuantity(Math.min(99, Math.max(1, n)))} label={item.title} />
                    </div>
                  )}
                </div>
              )}

              {/* Option groups */}
              {item.addOns?.length ? (
                <div className={css({ mt: { base: "5", md: "7" }, display: "flex", flexDir: "column", gap: { base: "6", md: "7" } })}>
                  {item.addOns.map((group) => (
                    <div key={group._id}>
                      <OptionGroup group={group} selected={selected} readOnly={!ordering} flagged={flagged} onToggle={(o) => toggle(group, o)} />
                      {group === messageGroup && wantsMessage && (
                        <label className={css({ display: "block", mt: "3", animation: "popIn .3s ease", _motionOff: { animation: "none" } })}>
                          <span className={css({ display: "block", fontSize: "sm", fontWeight: "600", mb: "2" })}>Your message</span>
                          <input
                            value={message}
                            maxLength={60}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Happy birthday, Maya!"
                            aria-invalid={flagged && !message.trim()}
                            className={css({
                              w: "full",
                              h: "12",
                              px: "4",
                              rounded: "min(var(--radii-site), 14px)",
                              bg: "site.bg",
                              color: "site.text",
                              boxShadow: "inset 0 0 0 1px var(--colors-site-border)",
                              _placeholder: { color: "site.muted" },
                              _focusVisible: { outline: "none", boxShadow: "inset 0 0 0 2px var(--colors-site-primary)" },
                              "&[aria-invalid=true]": { boxShadow: "inset 0 0 0 2px #d14343" },
                            })}
                          />
                          <span className={css({ display: "block", mt: "1.5", fontSize: "xs", color: "site.muted" })}>{message.length}/60, written exactly as you type it.</span>
                        </label>
                      )}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            {ordering && (
              <div
                className={css({
                  display: "flex",
                  alignItems: "center",
                  gap: "3",
                  p: { base: "4", md: "5" },
                  px: { md: "8" },
                  pb: { base: "max(1rem, env(safe-area-inset-bottom))", md: "5" },
                  borderTopWidth: "1px",
                  borderColor: "site.border",
                  bg: "site.surface",
                })}
              >
                {cartCount > 0 && (
                  <button type="button" onClick={() => addToOrder(true)} className={css(siteButton.raw({ size: "lg", tone: "outline" }), { px: { base: "4", sm: "6" }, fontSize: { base: "14px", sm: "md" } })}>
                    Add &amp; view cart
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => addToOrder(false)}
                  data-incomplete={missing.length > 0}
                  className={css({ "&[data-incomplete=true]": { opacity: 0.72 } }, siteButton.raw({ size: "lg" }), { flex: "1", minW: "0", justifyContent: "space-between", gap: "3", px: { base: "5", sm: "7" }, fontSize: { base: "14px", sm: "md" } })}
                >
                  <span>{missing.length ? "Choose options to add" : quantity > 1 ? `Add ${quantity}` : "Add to order"}</span>
                  <span className={css({ fontVariantNumeric: "tabular-nums" })}>{formatPrice(total, store.currency)}</span>
                </button>
              </div>
            )}
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

/** "Choose 1 · required", "Choose 1 to 3 · required", "Optional · up to 3", as in Sahl, for the group's limits. */
export function pickRule(group: SahlAddOnGroup): string {
  const min = group.min_selectable ?? 0;
  const max = group.max_selectable;
  if (min > 0 && min === max) return `Choose ${max} · required`;
  if (min > 0) return `Choose ${min} to ${max} · required`;
  return `Optional · up to ${max}`;
}

/**
 * One option group: a heading with its rule and a counter (red until a
 * required group is filled), then the options as tiles. Tiles take the
 * template's corners, fonts and colours, so each site keeps its own look.
 */
function OptionGroup({
  group,
  selected,
  readOnly,
  flagged,
  onToggle,
}: {
  group: SahlAddOnGroup;
  selected: Picked;
  readOnly: boolean;
  /** The guest tried to add without filling this required group. */
  flagged: boolean;
  onToggle: (option: { _id: string; title: string; price: number }) => void;
}) {
  const { store } = useSite();
  const single = group.max_selectable === 1;
  const count = selected.filter((a) => a.groupId === group._id).length;
  const min = group.min_selectable ?? 0;
  const done = count >= Math.max(min, 1);
  const missing = count < min;
  return (
    <fieldset id={`group-${group._id}`} data-flagged={flagged && missing} className={css({ scrollMarginTop: "6" })}>
      <legend className={css({ float: "left", display: "flex", w: "full", justifyContent: "space-between", alignItems: "flex-start", gap: "3", mb: "3" })}>
        <span className={css({ display: "flex", flexDir: "column", gap: "0.5", minW: "0" })}>
          <span className={css(headingStyle, { fontSize: { base: "lg", md: "xl" }, lineHeight: "1.2" })}>{group.title}</span>
          <span className={cx(css({ fontSize: "sm" }), flagged && missing ? css({ color: "#d14343", fontWeight: "600" }) : css({ color: "site.muted" }))}>
            {readOnly ? (single ? "Choose one" : `Choose up to ${group.max_selectable}`) : flagged && missing ? `Please choose ${min === 1 ? "one" : min}` : pickRule(group)}
          </span>
        </span>
        {!readOnly && (
          <span
            aria-label={`${count} of ${group.max_selectable} chosen`}
            className={cx(
              css({ flexShrink: 0, fontSize: "xs", fontWeight: "700", px: "2.5", py: "1", rounded: "full", fontVariantNumeric: "tabular-nums", transition: "all .2s" }),
              missing
                ? css({ color: "#d14343", bg: "color-mix(in srgb, #d14343 14%, transparent)" })
                : done
                  ? css({ color: "site.primary", bg: "color-mix(in srgb, var(--colors-site-primary) 14%, transparent)" })
                  : css({ color: "site.muted", bg: "color-mix(in srgb, var(--colors-site-text) 7%, transparent)" }),
            )}
          >
            {count}/{group.max_selectable}
          </span>
        )}
      </legend>
      <div className={css({ clear: "both", display: "grid", gridTemplateColumns: { base: "repeat(2, minmax(0, 1fr))", sm: "repeat(3, minmax(0, 1fr))" }, gap: { base: "2", md: "3" } })}>
        {group.options.map((option) => {
          const checked = selected.some((a) => a.optionId === option._id);
          const full = !checked && !single && count >= group.max_selectable;
          const price = option.price ? `+${formatPrice(option.price, store.currency)}` : "Free";
          const tile = css({
            position: "relative",
            display: "flex",
            flexDir: "column",
            justifyContent: "space-between",
            gap: "2",
            minH: "20",
            p: { base: "3", md: "3.5" },
            pr: { base: "9", md: "10" },
            rounded: "min(var(--radii-site), 14px)",
            bg: "site.surface",
            boxShadow: "inset 0 0 0 1px var(--colors-site-border)",
            textAlign: "left",
            transition: "box-shadow .2s, background .2s, transform .2s",
          });
          if (readOnly) {
            return (
              <div key={option._id} className={tile}>
                <span className={css({ fontSize: "sm", fontWeight: "600", lineHeight: "1.3" })}>{option.title}</span>
                <span className={css({ fontSize: "sm", color: "site.muted" })}>{price}</span>
              </div>
            );
          }
          return (
            <label
              key={option._id}
              data-checked={checked}
              data-disabled={full}
              className={cx(
                tile,
                css({
                  cursor: "pointer",
                  _hover: { boxShadow: "inset 0 0 0 1.5px var(--colors-site-primary)" },
                  _active: { transform: "scale(.98)" },
                  "&[data-checked=true]": { boxShadow: "inset 0 0 0 2px var(--colors-site-primary)", bg: "color-mix(in srgb, var(--colors-site-primary) 9%, var(--colors-site-surface))" },
                  "&[data-disabled=true]": { opacity: 0.45, cursor: "not-allowed", _hover: { boxShadow: "inset 0 0 0 1px var(--colors-site-border)" } },
                  "&:has(input:focus-visible)": { outline: "2px solid", outlineColor: "site.primary", outlineOffset: "2px" },
                }),
              )}
            >
              <input
                type={single ? "radio" : "checkbox"}
                name={single ? group._id : undefined}
                className={css({ srOnly: true })}
                checked={checked}
                disabled={full}
                // A radio can't be unticked by clicking it, so an optional pick one stays clearable with a second click.
                onClick={single && checked && min === 0 ? () => onToggle(option) : undefined}
                onChange={() => (single && checked ? undefined : onToggle(option))}
              />
              <span className={css({ fontSize: { base: "sm", md: "md" }, fontWeight: "600", lineHeight: "1.3" })}>{option.title}</span>
              <span className={cx(css({ fontSize: "sm", fontVariantNumeric: "tabular-nums" }), option.price ? css({ color: "site.primary", fontWeight: "600" }) : css({ color: "site.muted" }))}>{price}</span>
              <span
                aria-hidden
                className={cx(
                  css({ position: "absolute", top: { base: "3", md: "3.5" }, right: { base: "3", md: "3.5" }, w: "5", h: "5", display: "grid", placeItems: "center", color: "site.onPrimary", transition: "all .15s" }),
                  single ? css({ rounded: "full" }) : css({ rounded: "5px" }),
                  checked ? css({ bg: "site.primary" }) : css({ boxShadow: "inset 0 0 0 1.5px var(--colors-site-muted)" }),
                )}
              >
                {checked && (single ? <span className={css({ w: "2", h: "2", rounded: "full", bg: "site.onPrimary" })} /> : <CheckIcon size={14} />)}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

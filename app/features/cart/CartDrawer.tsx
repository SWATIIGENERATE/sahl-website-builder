import { Dialog } from "@ark-ui/react/dialog";
import { Portal } from "@ark-ui/react/portal";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { css, cx } from "styled-system/css";
import { formatPrice, lineTotal } from "~/lib/sahl/pricing";
import { resized } from "~/lib/site/images";
import { sectionFor } from "~/lib/site/pages";
import { useOrdering, useSite, useSiteLinks } from "~/templates/context";
import { BagIcon, CloseIcon, PhoneIcon } from "~/templates/icons";
import { Stepper } from "~/templates/Stepper";
import { headingStyle, siteButton } from "~/templates/ui";
import { AddOnList } from "./AddOnList";
import { dialogBackdrop, drawerContent, drawerPositioner, iconButton } from "./dialogStyles";
import { useCart, useCartDrawer, useStoreCart } from "./store";

function useCartSummary() {
  const { store } = useSite();
  const lines = useStoreCart(store.storeId);
  return {
    lines,
    count: lines.reduce((n, l) => n + l.quantity, 0),
    subtotal: lines.reduce((s, l) => s + lineTotal(l), 0),
  };
}

/** Header cart button. Bumps when something is added. Owns the cart drawer. */
export function CartButton() {
  return useOrdering() ? <CartButtonInner /> : <CallButton />;
}

/** Shown in place of the cart when online ordering is off. */
function CallButton() {
  const { site } = useSite();
  const contact = sectionFor(site, "contact");
  const phone = contact?.phone || contact?.whatsapp;
  if (!phone) return null;
  return (
    <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className={css(siteButton.raw({ size: "sm" }), { gap: "2", pl: "3.5" })} aria-label={`Call ${site.name}`}>
      <PhoneIcon size={16} />
      <span className={css({ hideBelow: "sm" })}>Call</span>
    </a>
  );
}

function CartButtonInner() {
  const { count } = useCartSummary();
  const setOpen = useCartDrawer((s) => s.setOpen);
  const [bump, setBump] = useState(false);
  const last = useRef(count);
  useEffect(() => {
    if (count > last.current) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 400);
      last.current = count;
      return () => clearTimeout(t);
    }
    last.current = count;
  }, [count]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
        className={cx(css(siteButton.raw({ size: "sm" }), { gap: "2", pl: "3.5" }), bump ? css({ animation: "pop .4s" }) : undefined)}
      >
        <BagIcon size={17} />
        <span className={css({ hideBelow: "sm" })}>Cart</span>
        {count > 0 && (
          <span
            className={css({
              minW: "5",
              h: "5",
              px: "1.5",
              rounded: "full",
              bg: "site.onPrimary",
              color: "site.primary",
              fontSize: "xs",
              fontWeight: "700",
              display: "grid",
              placeItems: "center",
              fontVariantNumeric: "tabular-nums",
            })}
          >
            {count}
          </span>
        )}
      </button>
      <CartDrawer />
    </>
  );
}

/** Sticky "View cart" bar for phones, shown once the cart has something in it. */
export function MobileCartBar() {
  const { store, preview } = useSite();
  const ordering = useOrdering();
  const { count, subtotal } = useCartSummary();
  const setOpen = useCartDrawer((s) => s.setOpen);
  if (count === 0 || preview || !ordering) return null;
  return (
    <div
      className={css({
        hideFrom: "md",
        position: "fixed",
        insetInline: "3",
        bottom: "max(12px, env(safe-area-inset-bottom))",
        zIndex: "30",
        animation: "riseIn .4s cubic-bezier(.2,.8,.2,1)",
      })}
    >
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={css(siteButton.raw({ size: "lg" }), { w: "full", justifyContent: "space-between", boxShadow: "0 16px 40px -12px rgba(0,0,0,.45)", _hover: { transform: "none" } })}
      >
        <span className={css({ display: "flex", alignItems: "center", gap: "2" })}>
          <BagIcon size={18} />
          View cart · {count}
        </span>
        <span>{formatPrice(subtotal, store.currency)}</span>
      </button>
    </div>
  );
}

function CartDrawer() {
  const { store, portalRef, menu } = useSite();
  const links = useSiteLinks();
  const { lines, count, subtotal } = useCartSummary();
  const setQuantity = useCart((s) => s.setQuantity);
  const { open, setOpen } = useCartDrawer();
  const images = useMemo(() => new Map(menu.flatMap((c) => c.itemsData).map((i) => [i._id, i.img_url])), [menu]);

  return (
    <Dialog.Root open={open} onOpenChange={(d) => setOpen(d.open)}>
      <Portal container={portalRef}>
        <Dialog.Backdrop className={dialogBackdrop} />
        <Dialog.Positioner className={drawerPositioner}>
          <Dialog.Content className={drawerContent}>
            <div className={css({ display: "flex", justifyContent: "space-between", alignItems: "center", px: "6", py: "4", borderBottomWidth: "1px", borderColor: "site.border" })}>
              <Dialog.Title className={css(headingStyle, { fontSize: "2xl" })}>
                Your order
                {count > 0 && <span className={css({ color: "site.muted", fontSize: "md", fontFamily: "siteBody", fontWeight: "500", ml: "2" })}>({count})</span>}
              </Dialog.Title>
              <Dialog.CloseTrigger aria-label="Close cart" className={iconButton}>
                <CloseIcon />
              </Dialog.CloseTrigger>
            </div>

            {lines.length === 0 ? (
              <div className={css({ flex: "1", display: "flex", flexDir: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap: "4", p: "8" })}>
                <span className={css({ w: "16", h: "16", rounded: "full", display: "grid", placeItems: "center", bg: "color-mix(in srgb, var(--colors-site-primary) 10%, transparent)", color: "site.primary" })}>
                  <BagIcon size={28} />
                </span>
                <p className={css(headingStyle, { fontSize: "xl" })}>Your cart is empty</p>
                <p className={css({ color: "site.muted", maxW: "30ch" })}>Add something delicious from the menu and it will show up here.</p>
                <a href={links.menu} onClick={() => setOpen(false)} className={siteButton()}>
                  Browse the menu
                </a>
              </div>
            ) : (
              <>
                <ul className={css({ flex: "1", overflowY: "auto", px: "6", py: "2" })}>
                  {lines.map((line) => {
                    const img = images.get(line.itemId);
                    return (
                      <li key={line.key} className={css({ display: "flex", gap: "4", py: "4", borderBottomWidth: "1px", borderColor: "site.border", _last: { borderBottomWidth: "0" } })}>
                        <div className={css({ w: "16", h: "16", flexShrink: 0, rounded: "min(var(--radii-site), 12px)", overflow: "hidden", bg: "site.bg" })}>
                          {img && <img src={resized(img, 160, 160)} alt="" className={css({ w: "full", h: "full", objectFit: "cover" })} />}
                        </div>
                        <div className={css({ flex: "1", minW: "0" })}>
                          <div className={css({ display: "flex", justifyContent: "space-between", gap: "3" })}>
                            <p className={css({ fontWeight: "600" })}>{line.title}</p>
                            <p className={css({ fontWeight: "600", whiteSpace: "nowrap" })}>{formatPrice(lineTotal(line), store.currency)}</p>
                          </div>
                          <AddOnList addOns={line.addOns} currency={store.currency} note={line.instructions} />
                          <div className={css({ mt: "3" })}>
                            <Stepper size="sm" removable value={line.quantity} label={line.title} onChange={(n) => setQuantity(store.storeId, line.key, n)} />
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <div className={css({ px: "6", pt: "4", pb: "max(1.5rem, env(safe-area-inset-bottom))", borderTopWidth: "1px", borderColor: "site.border" })}>
                  <p className={css({ display: "flex", justifyContent: "space-between", fontWeight: "700", fontSize: "lg" })}>
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal, store.currency)}</span>
                  </p>
                  <p className={css({ fontSize: "sm", color: "site.muted", mt: "1", mb: "4" })}>Taxes and delivery are worked out at checkout.</p>
                  <Link to={links.checkout} className={css(siteButton.raw({ size: "lg" }), { w: "full" })} onClick={() => setOpen(false)}>
                    Go to checkout
                  </Link>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

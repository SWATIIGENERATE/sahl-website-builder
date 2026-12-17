import { orderingOn } from "~/lib/site/pages";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, data, useFetcher, useNavigate } from "react-router";
import { css, cx } from "styled-system/css";
import { AddOnList } from "~/features/cart/AddOnList";
import { useCart, useStoreCart } from "~/features/cart/store";
import { getSahlClient } from "~/lib/sahl/client";
import { calculateTotals, formatPrice, lineTotal } from "~/lib/sahl/pricing";
import { SANDBOX_OTP, placeTestOrder } from "~/lib/sahl/sandbox";
import type { OrderType, PaymentType, PlaceOrderRequest } from "~/lib/sahl/types";
import { resized } from "~/lib/site/images";
import { checkoutOptions } from "~/lib/site/checkout";
import { loadSite } from "~/lib/site/load";
import { SiteRenderer } from "~/templates/SiteRenderer";
import { useSite } from "~/templates/context";
import { ArrowLeftIcon, CheckIcon } from "~/templates/icons";
import { Header } from "~/templates/sections/Header";
import { headingStyle, siteButton } from "~/templates/ui";
import { TestModeBanner } from "~/templates/TestModeBanner";
import type { Route } from "./+types/checkout";

const orderTypeInfo: Record<OrderType, { label: string; hint: string }> = {
  PICKUP: { label: "Pickup", hint: "Collect it from the restaurant" },
  DELIVERY: { label: "Delivery", hint: "We bring it to your door" },
  DINE_IN: { label: "Dine in", hint: "Ready at your table" },
  DRIVE_THROUGH: { label: "Drive-through", hint: "Pick up without leaving your car" },
};

const paymentInfo: Record<PaymentType, { label: string; hint: (t: OrderType) => string }> = {
  CASH: { label: "Cash", hint: (t) => (t === "DELIVERY" ? "Pay the rider in cash" : "Pay in cash when you collect") },
  CARD: { label: "Card", hint: (t) => (t === "DELIVERY" ? "Pay by card on delivery" : "Pay by card when you collect") },
  ONLINE: { label: "Pay online", hint: () => "Card, Apple Pay or Google Pay, now" },
};

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const site = await loadSite(params.slug);
  if (!orderingOn(site.site)) throw data("Online ordering is off for this restaurant", { status: 404 });
  const sahl = getSahlClient();
  const [taxes, charges] = await Promise.all([sahl.getTaxes(site.store.storeId), sahl.getCharges(site.store.storeId)]);
  return { ...site, taxes, charges };
}

export function meta({ loaderData }: Route.MetaArgs) {
  return [{ title: loaderData ? `Checkout | ${loaderData.site.name}` : "Checkout" }, { name: "robots", content: "noindex" }];
}

type ActionResult = { ok: true; step: "otp-sent" } | { ok: true; orderId: string } | { ok: false; error: string };

export async function clientAction({ request, params }: Route.ClientActionArgs) {
  const form = await request.formData();
  const intent = form.get("intent");
  const phone = String(form.get("phone") ?? "").replace(/[\s-]/g, "");
  const sahl = getSahlClient();
  const { store, sandbox, site } = await loadSite(params.slug);
  if (!orderingOn(site)) return data<ActionResult>({ ok: false, error: "Online ordering is off for this restaurant." }, { status: 403 });

  if (!/^\+?\d{8,15}$/.test(phone)) {
    return data<ActionResult>({ ok: false, error: "Enter a valid phone number with country code, like +971501234567." }, { status: 400 });
  }

  if (intent === "send-otp") {
    // Test mode never sends a real SMS.
    if (!sandbox) await sahl.sendOtp(phone);
    return data<ActionResult>({ ok: true, step: "otp-sent" });
  }

  // intent === "place-order": verify the OTP first, so fake orders never reach the kitchen.
  const otp = String(form.get("otp") ?? "").trim();
  const verified = sandbox ? otp === SANDBOX_OTP : await sahl.verifyOtp(phone, otp);
  if (!verified) {
    return data<ActionResult>({ ok: false, error: "That code isn't right. Check the SMS and try again." }, { status: 400 });
  }

  const name = String(form.get("name") ?? "").trim();
  if (name.length < 2) return data<ActionResult>({ ok: false, error: "Enter your name." }, { status: 400 });
  const orderType = String(form.get("orderType")) as OrderType;
  const paymentType = String(form.get("paymentType")) as PaymentType;
  const options = checkoutOptions(site, store);
  if (!options.orderTypes.includes(orderType) || !options.payments.includes(paymentType)) {
    return data<ActionResult>({ ok: false, error: "Choose an order type and payment method." }, { status: 400 });
  }
  const address = String(form.get("address") ?? "").trim();
  if (orderType === "DELIVERY" && address.length < 10) {
    return data<ActionResult>({ ok: false, error: "Enter your full delivery address." }, { status: 400 });
  }

  const cart = JSON.parse(String(form.get("cart") ?? "[]")) as PlaceOrderRequest["item"];
  if (cart.length === 0) return data<ActionResult>({ ok: false, error: "Your cart is empty." }, { status: 400 });

  const order: PlaceOrderRequest = {
    storeId: store.storeId,
    order_type: orderType,
    paymentType,
    source: "WEBSITE",
    customer: { name, phone, address: address || undefined },
    instructions: String(form.get("instructions") ?? "").trim() || undefined,
    item: cart.map(({ itemId, categoryId, quantity, addOns, instructions }) => ({ itemId, categoryId, quantity, addOns, instructions })),
  };

  try {
    // Re-price on the server from the live menu, never from the browser's numbers.
    const [menu, taxes, charges] = await Promise.all([sahl.getMenu(store.storeId), sahl.getTaxes(store.storeId), sahl.getCharges(store.storeId)]);
    const items = new Map(menu.flatMap((c) => c.itemsData).map((i) => [i._id, i]));
    for (const line of order.item) {
      const item = items.get(line.itemId);
      if (!item?.available) return data<ActionResult>({ ok: false, error: `${item?.title ?? "An item"} is no longer available. Remove it to continue.` }, { status: 400 });
      if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 99) return data<ActionResult>({ ok: false, error: "Check the quantities in your cart." }, { status: 400 });
      // Take add-on names and prices from the menu, not from the browser, and respect each group's limit.
      const resolved: typeof line.addOns = [];
      for (const a of line.addOns) {
        const group = item.addOns?.find((g) => g._id === a.groupId);
        const option = group?.options.find((o) => o._id === a.optionId);
        if (!group || !option) return data<ActionResult>({ ok: false, error: `The options for ${item.title} have changed. Remove it and add it again.` }, { status: 400 });
        resolved.push({ groupId: group._id, optionId: option._id, title: option.title, price: option.price });
      }
      for (const g of item.addOns ?? []) {
        const n = resolved.filter((a) => a.groupId === g._id).length;
        if (n > g.max_selectable || n < (g.min_selectable ?? 0)) return data<ActionResult>({ ok: false, error: `Check the options for ${item.title}.` }, { status: 400 });
      }
      line.addOns = resolved;
    }
    const totals = calculateTotals(
      order.item.map((l) => ({ unitPrice: items.get(l.itemId)!.price, quantity: l.quantity, addOns: l.addOns })),
      taxes,
      charges,
      orderType,
    );
    if (options.minOrder && totals.subtotal < options.minOrder) {
      return data<ActionResult>({ ok: false, error: `The minimum order is ${formatPrice(options.minOrder, store.currency)}. Add a little more to continue.` }, { status: 400 });
    }
    if (paymentType === "CASH" && store.cashOrderLimit && totals.total > store.cashOrderLimit) {
      return data<ActionResult>(
        { ok: false, error: `Cash orders are limited to ${formatPrice(store.cashOrderLimit, store.currency)}. Please choose another way to pay.` },
        { status: 400 },
      );
    }
    const placed = sandbox ? placeTestOrder(store.storeId, totals.total) : await sahl.placeOrder(order);
    return data<ActionResult>({ ok: true, orderId: placed.orderId });
  } catch (e) {
    const message = e instanceof Response ? await e.text() : "Could not place the order. Please try again.";
    return data<ActionResult>({ ok: false, error: message }, { status: 400 });
  }
}

export default function Checkout({ loaderData }: Route.ComponentProps) {
  return (
    <SiteRenderer data={loaderData} cartBar={false}>
      <Header solid />
      <CheckoutForm taxes={loaderData.taxes} charges={loaderData.charges} />
    </SiteRenderer>
  );
}

const fieldLabel = css({ display: "block", fontWeight: "600", mb: "2", fontSize: "sm" });
const input = css({
  w: "full",
  h: "12",
  px: "4",
  rounded: "min(var(--radii-site), 14px)",
  bg: "site.bg",
  color: "site.text",
  boxShadow: "inset 0 0 0 1px var(--colors-site-border)",
  transition: "box-shadow .2s",
  _placeholder: { color: "site.muted", opacity: 0.8 },
  _focusVisible: { outline: "none", boxShadow: "inset 0 0 0 2px var(--colors-site-primary)" },
});
const panel = css({ bg: "site.surface", rounded: "min(var(--radii-site), 20px)", boxShadow: "0 0 0 1px var(--colors-site-border)", p: { base: "5", md: "7" } });

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className={panel}>
      <h2 className={css({ display: "flex", alignItems: "center", gap: "3", mb: "5" })}>
        <span className={css({ w: "7", h: "7", rounded: "full", bg: "site.primary", color: "site.onPrimary", display: "grid", placeItems: "center", fontSize: "sm", fontWeight: "700", flexShrink: 0 })}>{n}</span>
        <span className={css(headingStyle, { fontSize: { base: "xl", md: "2xl" } })}>{title}</span>
      </h2>
      {children}
    </section>
  );
}

/** Large radio tiles for order type and payment. */
function ChoiceTiles<T extends string>({ name, value, options, onChange }: { name: string; value: T; options: { value: T; label: string; hint: string }[]; onChange: (v: T) => void }) {
  return (
    <div className={css({ display: "grid", gap: "3", gridTemplateColumns: { base: "1fr", sm: "repeat(auto-fit, minmax(160px, 1fr))" } })}>
      {options.map((o) => {
        const checked = o.value === value;
        return (
          <label
            key={o.value}
            data-checked={checked}
            className={css({
              position: "relative",
              display: "flex",
              flexDir: "column",
              gap: "1",
              p: "4",
              pr: "10",
              cursor: "pointer",
              rounded: "min(var(--radii-site), 14px)",
              boxShadow: "inset 0 0 0 1px var(--colors-site-border)",
              transition: "box-shadow .2s, background .2s",
              "&[data-checked=true]": { boxShadow: "inset 0 0 0 2px var(--colors-site-primary)", bg: "color-mix(in srgb, var(--colors-site-primary) 6%, transparent)" },
              "&:has(input:focus-visible)": { outline: "2px solid", outlineColor: "site.accent", outlineOffset: "2px" },
            })}
          >
            <input type="radio" name={name} value={o.value} checked={checked} onChange={() => onChange(o.value)} className={css({ srOnly: true })} />
            <span className={css({ fontWeight: "700" })}>{o.label}</span>
            <span className={css({ fontSize: "sm", color: "site.muted" })}>{o.hint}</span>
            <span
              aria-hidden
              className={css({
                position: "absolute",
                top: "4",
                right: "4",
                w: "5",
                h: "5",
                rounded: "full",
                display: "grid",
                placeItems: "center",
                boxShadow: checked ? "none" : "inset 0 0 0 1.5px var(--colors-site-muted)",
                bg: checked ? "site.primary" : "transparent",
                color: "site.onPrimary",
              })}
            >
              {checked && <CheckIcon size={13} />}
            </span>
          </label>
        );
      })}
    </div>
  );
}

function CheckoutForm({ taxes, charges }: Pick<Route.ComponentProps["loaderData"], "taxes" | "charges">) {
  const { site, store, menu, sandbox } = useSite();
  const lines = useStoreCart(store.storeId);
  const clear = useCart((s) => s.clear);
  const navigate = useNavigate();
  const fetcher = useFetcher<ActionResult>();
  const options = checkoutOptions(site, store);
  const [orderType, setOrderType] = useState<OrderType>(options.orderTypes[0]!);
  const [paymentType, setPaymentType] = useState<PaymentType>(options.payments[0]!);
  const [otpSent, setOtpSent] = useState(false);
  const [address, setAddress] = useState("");
  const images = useMemo(() => new Map(menu.flatMap((c) => c.itemsData).map((i) => [i._id, i.img_url])), [menu]);

  const result = fetcher.data;
  useEffect(() => {
    if (result?.ok && "step" in result) setOtpSent(true);
    if (result?.ok && "orderId" in result) {
      clear(store.storeId);
      navigate(`/s/${site.slug}/order/${result.orderId}`);
    }
  }, [result, clear, navigate, site.slug, store.storeId]);

  const totals = calculateTotals(lines, taxes, charges, orderType);
  const busy = fetcher.state !== "idle";
  const placing = busy && fetcher.formData?.get("intent") === "place-order";
  const overCashLimit = paymentType === "CASH" && !!store.cashOrderLimit && totals.total > store.cashOrderLimit;
  const underMinimum = options.minOrder > 0 && totals.subtotal < options.minOrder;

  if (lines.length === 0 && !(result?.ok && "orderId" in result)) {
    return (
      <main className={css({ maxW: "xl", mx: "auto", px: "5", py: { base: "16", md: "24" }, textAlign: "center", display: "flex", flexDir: "column", alignItems: "center", gap: "4" })}>
        <h1 className={css(headingStyle, { fontSize: "4xl" })}>Your cart is empty</h1>
        <p className={css({ color: "site.muted" })}>Add a few dishes from the menu, then come back to check out.</p>
        <Link to={`/s/${site.slug}/menu`} className={siteButton({ size: "lg" })}>
          Browse the menu
        </Link>
      </main>
    );
  }

  return (
    <main className={css({ maxW: "6xl", mx: "auto", px: { base: "4", md: "8" }, pt: { base: "6", md: "10" }, pb: { base: "16", md: "24" } })}>
      <Link to={`/s/${site.slug}/menu`} className={css({ display: "inline-flex", alignItems: "center", gap: "2", fontSize: "sm", color: "site.muted", _hover: { color: "site.text" } })}>
        <ArrowLeftIcon size={16} /> Back to menu
      </Link>
      <h1 className={css(headingStyle, { fontSize: "clamp(2.2rem, 5vw, 3.5rem)", mt: "3", mb: { base: "6", md: "8" } })}>Checkout</h1>
      {sandbox && <TestModeBanner />}

      <fetcher.Form
        method="post"
        className={css({ display: "grid", gap: { base: "4", md: "6" }, gridTemplateColumns: { base: "1fr", lg: "minmax(0, 1.45fr) minmax(0, 1fr)" }, alignItems: "start" })}
      >
        <input type="hidden" name="cart" value={JSON.stringify(lines)} />
        <div className={css({ display: "flex", flexDir: "column", gap: { base: "4", md: "6" } })}>
          <Step n={1} title="How would you like it?">
            <ChoiceTiles
              name="orderType"
              value={orderType}
              onChange={setOrderType}
              options={options.orderTypes.map((t) => ({ value: t, label: orderTypeInfo[t].label, hint: orderTypeInfo[t].hint }))}
            />
            {orderType === "DELIVERY" && (
              <div className={css({ mt: "5" })}>
                <label htmlFor="address" className={fieldLabel}>
                  Delivery address
                </label>
                <textarea id="address" name="address" value={address} onChange={(e) => setAddress(e.target.value)} required rows={3} autoComplete="street-address" placeholder="Building, street, area and landmark" className={cx(input, css({ h: "auto", py: "3", resize: "vertical" }))} />
              </div>
            )}
          </Step>

          <Step n={2} title="Your details">
            <div className={css({ display: "grid", gap: "5" })}>
              <div>
                <label htmlFor="name" className={fieldLabel}>
                  Name
                </label>
                <input id="name" name="name" required autoComplete="name" placeholder="Your full name" className={input} />
              </div>
              <div>
                <label htmlFor="phone" className={fieldLabel}>
                  Mobile number
                </label>
                <div className={css({ display: "flex", gap: "2", flexDir: { base: "column", sm: "row" } })}>
                  <input id="phone" name="phone" type="tel" required autoComplete="tel" placeholder="+971 50 123 4567" className={input} />
                  <button type="submit" name="intent" value="send-otp" className={otpSent ? css(siteButton.raw({ tone: "outline" }), { h: "12", flexShrink: 0 }) : css(siteButton.raw({ tone: "primary" }), { h: "12", flexShrink: 0 })} disabled={busy} formNoValidate>
                    {otpSent ? "Resend code" : "Send code"}
                  </button>
                </div>
                <p className={css({ fontSize: "xs", color: "site.muted", mt: "2" })}>We text you a code to confirm the order is really from you.</p>
              </div>
              {otpSent && (
                <div className={css({ animation: "riseIn .4s both" })}>
                  <label htmlFor="otp" className={fieldLabel}>
                    Verification code
                  </label>
                  <input id="otp" name="otp" inputMode="numeric" autoComplete="one-time-code" placeholder="4-digit code" maxLength={6} className={cx(input, css({ letterSpacing: "0.3em", fontWeight: "600", maxW: { sm: "48" } }))} />
                  {sandbox && <p className={css({ fontSize: "xs", color: "site.muted", mt: "2" })}>Test mode: the code is {"1234"}.</p>}
                </div>
              )}
            </div>
          </Step>

          <Step n={3} title="Payment">
            <ChoiceTiles
              name="paymentType"
              value={paymentType}
              onChange={setPaymentType}
              options={options.payments.map((p) => ({ value: p, label: paymentInfo[p].label, hint: paymentInfo[p].hint(orderType) }))}
            />
            {overCashLimit && store.cashOrderLimit && (
              <p role="status" className={css({ fontSize: "sm", color: "nonVeg", mt: "3" })}>
                Cash orders are limited to {formatPrice(store.cashOrderLimit, store.currency)}. Please choose another way to pay.
              </p>
            )}
            <div className={css({ mt: "5" })}>
              <label htmlFor="instructions" className={fieldLabel}>
                Note for the kitchen <span className={css({ color: "site.muted", fontWeight: "400" })}>(optional)</span>
              </label>
              <input id="instructions" name="instructions" placeholder="Allergies, spice level, cutlery…" className={input} />
            </div>
          </Step>
        </div>

        <aside className={cx(panel, css({ position: { lg: "sticky" }, top: { lg: "6rem" } }))}>
          <h2 className={css(headingStyle, { fontSize: { base: "xl", md: "2xl" }, mb: "4" })}>Your order</h2>
          <ul className={css({ display: "flex", flexDir: "column", gap: "4", mb: "5" })}>
            {lines.map((l) => {
              const img = images.get(l.itemId);
              return (
                <li key={l.key} className={css({ display: "flex", gap: "3", alignItems: "flex-start" })}>
                  <div className={css({ position: "relative", w: "12", h: "12", flexShrink: 0 })}>
                    <div className={css({ w: "full", h: "full", rounded: "min(var(--radii-site), 10px)", overflow: "hidden", bg: "site.bg" })}>
                      {img && <img src={resized(img, 120, 120)} alt="" className={css({ w: "full", h: "full", objectFit: "cover" })} />}
                    </div>
                    <span className={css({ position: "absolute", top: "-1.5", right: "-1.5", minW: "5", h: "5", px: "1", rounded: "full", bg: "site.text", color: "site.surface", fontSize: "xs", fontWeight: "700", display: "grid", placeItems: "center" })}>
                      {l.quantity}
                    </span>
                  </div>
                  <div className={css({ flex: "1", minW: "0", fontSize: "sm" })}>
                    <p className={css({ fontWeight: "600" })}>{l.title}</p>
                    <AddOnList addOns={l.addOns} currency={store.currency} note={l.instructions} />
                  </div>
                  <span className={css({ fontSize: "sm", fontWeight: "600", whiteSpace: "nowrap" })}>{formatPrice(lineTotal(l), store.currency)}</span>
                </li>
              );
            })}
          </ul>
          <dl className={css({ borderTopWidth: "1px", borderColor: "site.border", pt: "4", fontSize: "sm", display: "grid", gridTemplateColumns: "1fr auto", rowGap: "2", columnGap: "4", "& dd": { textAlign: "right" }, "& dt": { color: "site.muted" } })}>
            <dt>Subtotal</dt>
            <dd>{formatPrice(totals.subtotal, store.currency)}</dd>
            {totals.charges.map((c) => (
              <Row key={c.name} label={c.name} value={formatPrice(c.amount, store.currency)} />
            ))}
            {totals.taxes.map((t) => (
              <Row key={t.name} label={`${t.name}${t.inclusive ? " (included)" : ""}`} value={formatPrice(t.amount, store.currency)} />
            ))}
          </dl>
          <p className={css({ display: "flex", justifyContent: "space-between", borderTopWidth: "1px", borderColor: "site.border", mt: "4", pt: "4", fontWeight: "700", fontSize: "lg" })}>
            <span>Total</span>
            <span>{formatPrice(totals.total, store.currency)}</span>
          </p>

          {result && !result.ok && (
            <p role="alert" className={css({ color: "nonVeg", mt: "4", fontSize: "sm", bg: "color-mix(in srgb, var(--colors-non-veg) 8%, transparent)", p: "3", rounded: "md" })}>
              {result.error}
            </p>
          )}

          <button type="submit" name="intent" value="place-order" disabled={busy || !otpSent || overCashLimit || underMinimum} className={css(siteButton.raw({ size: "lg" }), { w: "full", mt: "5" })}>
            {placing ? "Placing your order…" : `Place order · ${formatPrice(totals.total, store.currency)}`}
          </button>
          <p className={css({ fontSize: "xs", color: "site.muted", mt: "3", textAlign: "center" })}>
            {underMinimum
              ? `The minimum order is ${formatPrice(options.minOrder, store.currency)}. Add ${formatPrice(options.minOrder - totals.subtotal, store.currency)} more to continue.`
              : !otpSent
                ? "Verify your mobile number to place the order."
                : paymentType === "ONLINE"
                  ? sandbox
                    ? "Test mode: no card is charged."
                    : "You'll pay securely online to place the order."
                  : "Nothing is charged online. You pay when your order arrives or when you collect it."}
          </p>
        </aside>
      </fetcher.Form>
    </main>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </>
  );
}

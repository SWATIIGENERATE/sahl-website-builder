# Ordering flows

Everything a customer does on a restaurant site, from landing to a placed order, and how test mode keeps demos and previews safe.

```
Home ──► Menu teaser ──► Full menu ──► Item dialog ──► Cart drawer ──► Checkout ──► Order status
            │                 ▲  search, categories        │                 │
            └──── "View full menu" ───────┘                └ quick add       └ OTP, payment, totals
```

## 1. Menu

**Source.** `getMenu(storeId)` returns Sahl categories with their items (`SahlCategory.itemsData`). Each item has title, description, price, photo, food type (veg, non-veg, egg), availability and add-on groups. The website never stores menu data; it reads it on every request (cache can be added later).

**Home page teaser.** The menu section on the home page shows a few dishes (6 for cards and list, 8 for tiles), picked round-robin across categories with photographed dishes first, so the teaser looks rich and covers the whole menu. "View full menu" buttons lead to the menu page.

**Full menu page** (`/s/:slug/menu`):

- Title band with the restaurant name and available order types.
- Sticky bar with **category chips** (the current one highlights as you scroll) and **search** across names and descriptions, with a clear "no results" state.
- Each category shows its item count.
- Every card is clickable and opens the item dialog. The **+** button adds directly when the item has no options, or opens the dialog when it does.
- Unavailable items show **Sold out** and can't be added.

## 2. Item dialog

`app/features/cart/ItemDialog.tsx`. A bottom sheet on mobile, a centred card from tablet up.

- Square photo beside the food type mark, name and price, with the description and a **− quantity +** stepper (full width under the photo on phones).
- Each add-on group from Sahl is a soft panel with a chip that states the rule. A group with `max_selectable = 1` is **Pick 1** (round buttons; tap again to clear); others are **Up to N** (tick boxes, with a count of what's chosen and the rest disabled once the group is full). Price differences show as **+AED 6.00**; free options say **Free**.
- Each option group uses Sahl's `min_selectable` and `max_selectable`: a group with a minimum of 1 or more is required (for example a cake size), and the dialog stops further picks once the maximum is reached.
- **Add to order · total** stays visible at the bottom and updates live. When the cart already has something, **Add & view cart** adds and opens the cart.
- **Message on the cake.** When an item has an option group whose name mentions a message (for example "Message on the cake") and the guest picks one of its options, a text field appears under the group (up to 60 characters, required once the option is chosen). The text is sent as the line's note (`instructions`) and shows in quotes under the options in the cart and at checkout. Lines with different messages stay separate.
- With online ordering off, the dialog shows the same details and options as a list, without the order controls.

## 3. Cart

`app/features/cart/store.ts` (Zustand, saved in the browser, one cart per store) and `CartDrawer.tsx`.

- Header cart button with a count badge that pops when the count goes up.
- Drawer with dish thumbnails, chosen options (and the message on the cake, if any), quantity stepper (a bin icon at 1 removes the line), subtotal, and **Go to checkout**.
- Empty state with **Browse the menu**.
- On mobile, a fixed **cart bar** at the bottom shows the count and total.

## 4. Checkout

`app/routes/checkout.tsx`. Three numbered steps and a summary.

| Step | What happens |
| --- | --- |
| 1. How would you like it? | Order types the store allows (pickup, delivery, dine-in) as tiles with a hint each. Delivery asks for the address. |
| 2. Your details | Name and mobile number. **Send code** sends a one-time code by SMS; the customer enters it. |
| 3. Payment | Payment types the store allows (cash, card), worded for the order type ("Pay the rider in cash", "Pay by card when you collect"). If the store has a **cash limit** and the total is above it, cash is blocked with a clear message. Optional note for the kitchen. |
| Summary | Dishes with thumbnails and quantities, subtotal, charges (packaging, delivery fee), taxes (shown as included or added), total, and **Place order · total**. Sticky on desktop. |

**What the server checks** (the action, never trusted to the browser):

1. Phone number format.
2. The OTP (verified with Sahl before anything else, so fake orders never reach the kitchen).
3. Name, order type, payment type, and address for delivery.
4. Every cart line against the live menu: the item still exists and is available, the quantity is sensible, and each add-on exists and stays within its group limit. Add-on names and prices are taken from the menu, not from the browser.
5. Prices and totals are **recalculated** from the menu, taxes and charges (`app/lib/sahl/pricing.ts`).
6. The cash limit.

Then it calls `placeOrder` and redirects to the order page. Errors are shown inline, in plain language.

**Payment.** There is no online payment gateway. Customers pay cash or card on delivery or at pickup, exactly like orders taken in punching.

## 5. Order status

`/s/:slug/order/:orderId`: confirmation with order number and total, a status timeline (Order placed, Restaurant confirms, Being prepared, Ready or on the way), and buttons to order again or go back to the restaurant. Live status updates come with the Sahl order API.

## Test mode

Demo sites and every builder preview run in **test mode** (`app/lib/sahl/sandbox.server.ts`). The whole flow works, but nothing is real:

| Step | Live site | Test mode |
| --- | --- | --- |
| Menu | Live Sahl menu | Same menu data (sample stores today, the restaurant's real menu once connected) |
| Send code | Real SMS through Sahl | No SMS. The code is always **1234** and the page says so |
| Place order | `placeOrder` creates a real order in punching | Order is kept in memory only, numbered `TEST-xxxx` |
| Order page | Real order | Shows a **TEST** banner |

A yellow **TEST** banner on checkout and the order page makes it obvious. A site is in test mode when it is a demo site (`isSandboxSite(slug)`); builder previews are always test mode. This is what lets a restaurant try its own site end to end, with its real menu, without sending anything to the kitchen.

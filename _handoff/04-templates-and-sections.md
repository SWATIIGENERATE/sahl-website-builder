# Templates and sections

## Templates

A template is a starting `SiteConfig` plus metadata (`app/lib/site/templates/`):

```ts
Template { id, name, fits, preview, demo, config }
```

`demo` is the store slug used for its demo site and builder preview.

| Template | Fits | Fonts | Header and footer | Hero | Menu | Story | Facts | Offers | Gallery | Reviews | Call to action | Contact |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Hearth** (`hearth`) | Restaurants, grills, bistros, family dining | Playfair Display + Manrope, Satisfy accents | `bar`, over the hero | `showcase` | `classic` | `collage` | `band` | `cards` | `mosaic` | `spotlight` | `booking` | `split` |
| **Maison** (`maison`) | Fine dining, upscale and heritage | Cormorant Garamond + Jost, small capitals | `centered` | `editorial` | `course` | `chapter` | `row` | `cards` | `filmstrip` | `press` | `invitation` | `columns` |
| **Slice** (`slice`) | Pizza, burgers, quick service | Unbounded + Outfit, Caveat accents | `pill` | `product` | `grid` | `split` | `stickers` | `banner` | `scatter` | `bubbles` | `banner` | `poster` |
| **Brew** (`brew`) | Coffee, drinks, desserts, bakeries | Space Grotesk + DM Sans, Caveat accents | `split` | `typographic` | `tiles` | `statement` | `tiles` | `coupon` | `squares` | `tickets` | `split` | `ticket` |
| **Garden** (`garden`) | Cafes, healthy food, brunch, family | Fraunces + Karla, Dancing Script accents | `announce` | `split` | `rows` | `overlap` | `pills` | `rows` | `masonry` | `avatars` | `panel` | `mapcard` |
| **Pour** (`pour`) | Coffee to go, bubble tea, juice and smoothie bars | Bricolage Grotesque + Plus Jakarta Sans | `chips` | `stage` | `cups` | `reveal` | `steps` | `sticker` | `marquee` | `cards` | `blob` | `chips` |

No two templates share a header, hero, menu, gallery, reviews, call to action or contact layout by default, so each one reads as its own design in light and in dark. Every template can still use every layout (Theme → Header and footer style, and each section's Layout), so a restaurant is never stuck with a template's defaults. Every template offers light and dark (`appearance: "both"`).

The layouts are grouped by look: `app/templates/sections/Editorial.tsx` (Maison), `HeaderCentered.tsx` (Maison's header and footer), `HeaderKit.tsx` (the pill, split, announce and chips headers with their footers) and `Kits.tsx` (the Slice, Brew, Garden and Pour section layouts).

## One page or multi page

`layout.mode` (`app/lib/site/pages.ts`):

| Mode | How it works |
| --- | --- |
| **One page** (`single`) | Everything is a section on the home page. The navigation scrolls to sections. **Full menu** and **Book a table** open as full-screen overlays over the page (`#full-menu`, `#book-a-table`), so guests never leave it. |
| **Multi page** (`multi`) | Each area gets its own page and a link in the navigation. The home page keeps the sections chosen in Sections. |

## Pages

| Page | URL (multi page) | Contents |
| --- | --- | --- |
| Home | `/s/:slug` | Header, the visible sections in the chosen order, footer, mobile cart bar |
| Full menu | `/s/:slug/menu` | Title band with order types, sticky category chips that follow your scroll, search, every category with item counts |
| About | `/s/:slug/about` | Story, highlights, three reviews, call to action |
| Offers | `/s/:slug/offers` | All offers as cards, call to action |
| Gallery | `/s/:slug/gallery` | Photo mosaic, call to action |
| Reviews | `/s/:slug/reviews` | Every review in a grid, call to action |
| Contact | `/s/:slug/contact` | Address, map, phone, WhatsApp, email, opening hours |
| Book a table | `/s/:slug/reserve` | Intro, photo, opening hours, address and phone beside the booking form |
| Checkout, Order | | See [Ordering flows](05-ordering-flows.md) |

Home and Menu are always on. Every other page can be switched off in `layout.pages`; the navigation, footer and links follow, and a switched-off page returns 404. A page also stays off until it has content (for example a gallery with at least one photo). In one page mode a page URL redirects to its section on the home page.

**Book a table** works in both modes. The form (date, 30-minute time slots, guests up to `reservation.maxGuests`, name, phone, note) sends the request to the restaurant's WhatsApp, written out in full so staff can confirm with one reply; without WhatsApp it opens an email; without either it shows a Call button. It needs a phone, WhatsApp or email in Contact.

## Online ordering on or off

`ordering.enabled` (missing means on). With ordering off the site is a showcase: the menu shows dishes, prices and options, but there are no Add buttons, cart or cart bar; the header shows a **Call** button instead; offers say "See the menu"; the checkout page returns 404 and the server refuses orders.

## Light and dark

`theme.appearance` is `light`, `dark` or `both`. The colour fields of the theme are the light set and `theme.dark` is the dark set (worked out from the light one if missing). Colours are written as a small stylesheet for the site root, so with **Both** the site follows the guest's system setting from the first paint, and a sun/moon button in the header lets them switch (remembered in the browser).

## Section types

| Type | Layouts | Notes |
| --- | --- | --- |
| `hero` | `image` full-screen photo · `split` text and photo · `product` brand colour with spinning product · `typographic` big type with animated badge · `showcase` full-screen photos that slowly zoom and cross-fade (up to 5), centred script line, heading and ornament, with today's hours, phone and address in a glass strip · `stage` up to five menu drinks take turns on a round stage in a morphing colour blob (each spins in as the last spins out), a floating card with name, price and Add, a ring of text (`badgeText`), stickers that follow the pointer, and a tilt as you scroll away | Primary button goes to the menu, secondary to the story (or menu if there's no about section) |
| `highlights` | `row` facts between thin lines · `band` big numbers over a still photo that count up when scrolled to · `stickers` round tilted stickers · `tiles` ruled tiles, one in the brand colour · `pills` soft pills with a leaf · `steps` how-it-works story: the section pins while a clear cup fills, the step number rolls over and each step comes into focus; clickable progress bars | Short facts such as "30 min delivery" or "25+ years" |
| `marquee` | `band` one tilted moving band · `cross` two bands crossing like tape that speed up and turn round with scrolling | Still for reduced motion |
| `offers` | `cards` · `banner` · `coupon` tear-off coupons · `sticker` round tilted stickers · `rows` alternating photo rows | Banner is two columns from large screens, photo first on smaller ones |
| `menu` | `grid` photo cards · `list` elegant list · `tiles` photo tiles · `classic` round photos, dotted price leaders, a tab per category on the home page · `course` a framed printed menu, categories as numbered courses · `rows` soft rounded rows, photo on the left · `cups` round photos rising out of cards that tilt toward the pointer and turn with scrolling; adding sends the photo flying into the cart | Home shows a **teaser**: a few dishes picked across categories, photos first, with "View full menu". The full menu page uses the same layout. |
| `about` | `split` · `statement` · `collage` two framed photos, a round badge ("Since 1998"), ornament and a handwritten signature · `reveal` the statement lights up word by word as you scroll and the photo opens from a circle into a wide frame · `chapter` numbered heading, drop-cap story and a wide captioned photo · `overlap` the story on a card over a large rounded photo | Story with photo, or one big statement |
| `gallery` | `mosaic` · `filmstrip` tall captioned photos scrolling sideways · `scatter` tilted instant photos · `squares` even squares with captions on hover · `masonry` soft rounded columns · `marquee` two gliding rows (the Gallery page shows a still masonry) | First photo large; last photo widens so rows end flush |
| `testimonials` | `cards` grid on large screens, swipeable below · `spotlight` one quote at a time over a still photo, with stars and dots · `press` one large italic quote with a counter and arrows · `bubbles` speech bubbles on the accent colour · `tickets` order tickets with a tear line · `avatars` soft cards with initials | Spotlight pauses on hover and for reduced motion |
| `cta` | `banner` full-bleed photo with one button · `split` half photo, half brand colour · `blob` a morphing colour blob · `booking` opening hours and the booking form over a photo · `invitation` the booking form on a framed card · `panel` the booking form on a soft panel beside a photo | |
| `contact` | `split` address and buttons beside the hours · `columns` three ruled columns · `poster` a brand-colour poster · `ticket` a receipt beside the map · `mapcard` a card over a wide map · `chips` colourful cards. All show address, phone, WhatsApp, email, Directions, social icons, hours and the map | Map can be hidden |

Header: logo or name, navigation (pages in multi page mode, sections in one page mode), Book a table, the light/dark switch when the site offers both, and the cart button with count (a Call button when ordering is off). On mobile it shows a Menu link, the cart and a menu button that opens a side sheet with every link. `layout.header` chooses a solid bar or a transparent header over the hero that turns solid on scroll. `layout.nav` chooses the header and footer style: `bar`, `centered` (name in the middle over a ruled row of links, full-screen menu on phones), `pill` (floating rounded bar), `split` (links in an outlined capsule), `announce` (a strip with today's hours that folds away on scroll) or `chips` (candy chips). Each has a matching footer.

Footer: logo or name, note, social icons, the same links as the header, address and phone, legal line.

**Decorative options** (`theme`): `fontAccent` turns the small lines above headings into a handwritten script; `decor: "ornament"` centres section headings over a small flourish; `reveal: "focus"` makes content come into focus (blurred to sharp) as it scrolls in, instead of fading up.

## Scroll-linked motion

`app/templates/motion.ts` runs one passive scroll listener that writes `--p` (progress 0 to 1) and `--v` (scroll speed) on registered elements once per frame, so styles animate with `calc()` and React never re-renders on scroll. `useRichMotion()` is false on the server, for reduced motion and unless `theme.motion` is `rich`, and every layout above looks finished without the variables. `flyToCart()` sends a copy of a photo into the header cart. Stickers are in `app/templates/Stickers.tsx`.

## Responsive rules

Checked at 1440 (desktop), 820 (tablet) and 390 (mobile) on every page:

- Menu cards become compact horizontal rows on mobile (photo on the right), so more dishes fit on screen.
- The item dialog is a bottom sheet on mobile and a centred card from tablet up.
- The cart is a full-width drawer on mobile.
- Checkout is one column with the summary below on mobile and tablet, two columns with a sticky summary on desktop.
- A fixed cart bar appears at the bottom on mobile once something is in the cart.

## Adding a section type

1. Add its Zod schema in `app/lib/site/schema.ts` and include it in `sectionSchema`.
2. Create `app/templates/sections/<Name>.tsx`. Use `sectionWrap`, `sectionInner`, `sectionHeading` and `siteButton` from `app/templates/ui.ts`, and `data-reveal` for scroll animation.
3. Render it in `renderSection` in `app/templates/SiteRenderer.tsx`.
4. Builder: add its label in `sectionLabels`, a summary in `sectionSummary`, defaults in `newSection` (`app/features/builder/sections.tsx`), and an editor in `SectionEditor.tsx`.
5. Check it at all three widths.

## Adding a template

1. Create `app/lib/site/templates/<id>.ts` exporting a `Template` (copy an existing one).
2. Register it in `app/lib/site/templates/index.ts`.
3. Add a demo store in `app/lib/sahl/mock/data.ts` and a demo site in `app/lib/site/sites.server.ts`.
4. Give it its own font pairing with `fontStack("<Family>")`. If the font is new, add it to `fontCatalog` in `app/lib/site/fonts.ts`.

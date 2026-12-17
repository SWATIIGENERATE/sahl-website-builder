# Architecture

## Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Build | Vite 8 | Fast dev server and builds |
| UI | React 19 + TypeScript (strict) | Typed components end to end |
| Routing and server | React Router 8, framework mode | Server rendering for SEO, loaders and actions for data and forms, type-safe route params |
| Styling | Panda CSS 2 | Type-safe styles compiled to static CSS at build time, design tokens, no runtime CSS-in-JS cost |
| Components | Ark UI | Unstyled accessible primitives (dialog, portal, tabs) |
| State | Zustand (+ persist) | Cart per store, saved in the browser |
| Validation | Zod 4 | One schema validates every site config, in the builder, the preview and on the server |

## The big idea: a site is a JSON config

Every restaurant site is a single `SiteConfig` object (see `app/lib/site/schema.ts`):

```ts
SiteConfig {
  id, slug, orderingURL, templateId
  name, tagline, logo?            // brand
  theme: Theme                    // colours, fonts, heading style, corners, motion
  layout: { header: "solid" | "overlay" }
  seo: { title, description }
  footer: { note, legal }
  social?: { instagram?, facebook?, tiktok?, x?, youtube? }
  sections: Section[]             // ordered; each has id, type, visible, and its own fields
}
```

`Section` is a discriminated union on `type`: `hero`, `highlights`, `marquee`, `offers`, `menu`, `about`, `gallery`, `testimonials`, `cta`, `contact`. Each type has its own fields and layout variants (see [Templates and sections](04-templates-and-sections.md)).

Because a site is plain, validated data:

- The builder is a form over this object. Undo and redo are snapshots of it.
- The preview receives it by `postMessage` and renders it instantly.
- Saving and publishing are storing this object (plus a version number).
- AI features later only need to produce a valid `SiteConfig` patch; Zod rejects anything invalid.
- Text is rendered by React, so it is always escaped. No user content is ever injected as HTML.

Images are either `https://` URLs or uploaded images stored as compressed `data:image/...` URLs (max about 540 KB each; the builder resizes and converts to WebP). When file storage is added, uploads will move to storage and the config will hold their URLs.

## Rendering

```
SiteConfig + Store + Menu  ──►  SiteRenderer  ──►  Header
                                             ├─►  sections in order (only visible ones)
                                             ├─►  Footer
                                             └─►  MobileCartBar
```

- `app/templates/SiteRenderer.tsx` applies the theme and renders each visible section with its component from `app/templates/sections/`.
- `app/templates/context.tsx` provides `useSite()` (site, store, menu, preview, sandbox) and `useSiteLinks()`, which builds correct links for a live site (`/s/:slug/menu`) or for a preview (in-page anchors).
- Shared visual building blocks (buttons, headings, cards, section spacing) live in `app/templates/ui.ts`.

The **same renderer** is used for:

| Where | Route | Data source |
| --- | --- | --- |
| Published site | `/s/:slug`, `/s/:slug/menu`, `/s/:slug/:page` | Saved config + Sahl store and menu |
| Template preview | `/t/:templateId` (iframe of the demo site) | Demo config |
| Builder live preview | `/builder/frame?store=` (iframe) | Draft sent from the builder by `postMessage` |
| Draft in a new tab | `/builder/frame?store=&draft=` | Draft read from browser storage, updates live |

## Theming

Panda defines semantic tokens such as `site.primary`, `site.bg`, `fonts.siteHeading` and `radii.site`. They compile to CSS variables (`--colors-site-primary`, ...). `app/templates/theme.ts` sets the font, radius and heading variables inline on each site's root element (`data-site-root`), and writes the colour variables as a small stylesheet for that root: the light set, the dark set, or both with a `prefers-color-scheme` rule and a `data-scheme` override for the guest's choice. So any colour or font change is instant and needs no CSS rebuild, and a site with both sets shows the right one on first paint. Colour sets live in `app/lib/site/palettes.ts`.

Fonts: `app/lib/site/fonts.ts` is the catalog of 43 free Google Fonts (serif, sans, display, script) with ready-made pairings. A theme stores the CSS font stack. Each page loads **only the fonts it uses**: `SiteFonts` in `SiteRenderer.tsx` renders one Google Fonts stylesheet for the site's heading and body fonts, which React places in `<head>`. The builder loads the whole catalog only while the Design panel is open.

Motion: `theme.motion` (`none`, `subtle`, `rich`) is set as `data-motion` on the site root. Elements with `data-reveal` fade in on scroll (IntersectionObserver). The `_motionOff` and `_motionRich` Panda conditions switch animations per level, and `prefers-reduced-motion` always wins.

## Previews and the builder

- `DeviceFrame` (`app/components/DeviceFrame.tsx`) renders an iframe at the real device width (desktop 1440, tablet 820, mobile 390) and scales it to fit, with a device bezel for tablet and mobile. Media queries inside therefore behave exactly as on a real device.
- Builder ↔ preview messages (same-origin only, validated with Zod):

| Message | Direction | Purpose |
| --- | --- | --- |
| `sahl-builder-preview` `{ site }` | builder → frame | Render this draft |
| `sahl-builder-preview-ready` | frame → builder | Frame loaded; send the draft |
| `sahl-builder-preview-focus` `{ id }` | builder → frame | Scroll to and outline the section being edited |
| `sahl-builder-preview-select` `{ id }` | frame → builder | User pressed "Edit" on a section in the preview |

## The Sahl API layer

All Sahl calls go through one interface, `SahlClient` in `app/lib/sahl/client.ts`:

```ts
getStore(orderingURL)  getMenu(storeId)  getTaxes(storeId)  getCharges(storeId)
sendOtp(phone)  verifyOtp(phone, otp)  placeOrder(order)  getOrder(storeId, orderId)
```

- `SAHL_API_MODE=mock` (default) uses `app/lib/sahl/mock/` with four sample stores shaped exactly like the Sahl API responses.
- `SAHL_API_MODE=live` with `SAHL_API_URL` uses `app/lib/sahl/http.ts`.
- These calls run **on the server** (loaders and actions), so browser CORS rules do not apply and no keys reach the browser.
- Prices are always recalculated on the server at checkout (`app/lib/sahl/pricing.ts`), so a customer can't change a price in the browser.
- `app/lib/sahl/sandbox.server.ts` implements test mode (see [Ordering flows](05-ordering-flows.md#test-mode)).

## Sahl branding

The builder, template gallery and template preview are Sahl product pages and use the Sahl brand from sahlhub.com: the Sahl wordmark (`app/components/SahlLogo.tsx`), the Geist font, and the `sahl.*` colour tokens in `panda.config.ts` (brand green `#00ba6a`, ink `#101914`). `app/components/SahlChrome.tsx` has the Sahl header, footer and button styles. Restaurant sites never use these; they only show a small "Ordering by Sahl" line in their footer.

## Folder structure

```
app/
  root.tsx                    HTML shell, fonts, global CSS
  routes.ts                   route table
  routes/
    home.tsx                  template gallery
    template-preview.tsx      /t/:templateId, device switch around the demo site
    builder.tsx               the builder
    builder-frame.tsx         live preview page used inside the builder iframe
    site.tsx                  /s/:slug home page
    menu.tsx                  /s/:slug/menu full menu
    checkout.tsx              /s/:slug/checkout (loader + action)
    order.tsx                 /s/:slug/order/:orderId
  components/
    DeviceFrame.tsx           device switch + scaled iframe
    SahlLogo.tsx, SahlChrome.tsx  Sahl wordmark, header, footer, buttons
    FoodTypeMark.tsx          veg / non-veg / egg mark
  features/
    builder/                  builder panels, fields, section list and editors, undo history
    cart/                     cart store, item dialog, cart drawer, mobile cart bar
  templates/
    SiteRenderer.tsx          renders a SiteConfig
    context.tsx               useSite, useSiteLinks
    theme.ts, ui.ts           theme variables and shared styles
    sections/                 one component per section type + Header, Footer
    Social.tsx, Stepper.tsx, TestModeBanner.tsx, icons.tsx
  lib/
    site/                     schema, templates, demo sites, images, preview constants, loader helper
    sahl/                     API types, client interface, mock + live clients, pricing, test mode
docs/                         this documentation
panda.config.ts               tokens, conditions, keyframes, global CSS
```

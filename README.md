# Sahl Website Builder

A Sahl product: a website builder for restaurants that already use Sahl. A restaurant picks a premium template, makes it their own (one page or multi page, which pages to show, light or dark, logo, colours, fonts, text, photos, section order) and publishes a site where customers browse the live Sahl menu, add dishes to a cart and place orders that go straight into Sahl punching.

- **No coding for the restaurant.** Everything is edited section by section with a live preview at desktop, tablet and mobile sizes.
- **One menu, one source of truth.** Dishes, prices, photos, add-ons, taxes and charges come from Sahl. The restaurant never types its menu twice.
- **Universal.** Currency, tax rules, order types and payment types come from each store, so the same template works in India, the UAE or anywhere else.
- **Safe previews.** Demos and builder previews run in test mode: the whole order flow works, but nothing reaches a real kitchen.

## Quick start

Needs **Node 22.12+**.

```bash
npm install
npm run dev            # http://localhost:5173
```

| URL | What you see |
| --- | --- |
| `/` | Template gallery. Each card has **Preview** (opens a new tab) and **Open builder** |
| `/t/:templateId` | Template preview with a desktop / tablet / mobile switch |
| `/builder?template=:id` | The builder for one template |
| `/s/:slug` | A published restaurant site (home) |
| `/s/:slug/menu` | Full menu with category chips and search |
| `/s/:slug/:page` | About, offers, gallery, reviews, contact or book a table (multi page sites) |
| `/s/:slug/checkout` | Checkout: order type, details with phone OTP, payment |
| `/s/:slug/order/:orderId` | Order confirmation and status |

Demo sites: `olive-and-ember` (Hearth, the showcase template), `spice-garden` (Maison), `slice-house` (Slice), `brew-lab` (Brew), `al-bait` (Garden). In test mode the OTP is **1234**.

## Documentation

| Doc | Read it for |
| --- | --- |
| [Product overview](docs/01-product-overview.md) | What the product does, for whom, and the principles behind it |
| [Architecture](docs/02-architecture.md) | Stack, data model, rendering, theming, API layer, folder structure |
| [The builder](docs/03-builder.md) | Every panel and control in the builder, and how editing, preview and saving work |
| [Templates and sections](docs/04-templates-and-sections.md) | The templates, every section type and its layouts, and how to add more |
| [Ordering flows](docs/05-ordering-flows.md) | Menu, item options, cart, checkout, OTP, payment, order status, and test mode |
| [Publishing](docs/06-publishing.md) | How a draft becomes a live site, now and when the Sahl API is connected |
| [Development guide](docs/07-development.md) | Scripts, environment, conventions, checks, and how to add things safely |
| [Roadmap](docs/08-roadmap.md) | What is done and what comes next |

## Stack at a glance

Vite 8 · React 19 · TypeScript · React Router 8 (framework mode, server rendering) · Panda CSS 2 · Ark UI · Zustand · Zod

## Test deployment (Firebase Hosting, free plan)

Live at https://sahl-website-builder.web.app (project `sahl-website-996fe`, site `sahl-website-builder`).
The app is built as a static single-page app (`ssr: false`), so it needs no server:

```bash
npm run build && firebase deploy --only hosting
```

Limits of the static build: everything runs in the browser with the mock Sahl data.
Sites published from the builder, test orders and booking requests are kept in that
browser only, so a site published on one computer does not open on another. Pages are
not server-rendered, so they are not ready for Google indexing yet.

# The builder

Open it from the template gallery (`/`) with **Open builder**, or directly at `/builder?template=<id>`.

## Layout

```
┌───────────────────────────────────────────────────────────────────────────────┐
│ ‹ Templates   Name · status       [Desktop|Tablet|Mobile]   ↶ ↷  Preview  Save  Publish │
├──────┬──────────────────────┬─────────────────────────────────────────────────┤
│ Rail │ Panel                │ Live preview (real device width, scaled)        │
│      │                      │                                                 │
│Sections                     │   Point at a section → "Edit <section>" chip    │
│Design│                      │                                                 │
│Brand │                      │                                                 │
│& SEO │                      │                                                 │
│Reset │                      │   Test mode note                                │
└──────┴──────────────────────┴─────────────────────────────────────────────────┘
```

- **Top bar:** back to templates, site name with a save status dot (green saved, amber unsaved changes, red needs a fix), device switch, undo and redo, **Preview** (opens your draft as a full page in a new tab that updates live as you edit), **Save**, **Publish** (enabled once the Sahl connection is live, see [Publishing](06-publishing.md)).
- **Rail:** switches between the three panels. **Reset** returns the draft to the template's original state (asks first).
- **Panel:** the controls for the selected area.
- **Preview:** the real site rendered at the chosen device width.

On phones and small tablets the builder shows an **Edit / Preview** toggle under the top bar, so both the panel and the preview get the full screen.

## Sections panel

A list of the page's sections in order. Each row shows the section name, a one-line summary (for example "4 photos" or the hero layout) and:

| Control | What it does |
| --- | --- |
| Grip handle | Drag to reorder. A violet line shows where the section will drop. With the keyboard, focus the handle and press ↑ or ↓; screen readers announce the new position. |
| Eye | Show or hide the section without deleting its content |
| Row | Opens that section's editor |
| **Add section** | Lists the section types you can add, with a short description. Hero, menu and contact can only appear once. New sections are placed before the contact section. |

### Section editors

Clicking a section opens its editor with a **‹** back button, the section's name and purpose, and **Remove** (not for hero and menu). The preview scrolls to that section and outlines it.

Each editor groups its fields under clear headings:

| Section | Groups and fields |
| --- | --- |
| Hero | **Layout** (visual picker: full-screen photo, text and photo, brand colour with spinning product, big type with animated badge) · **Text** (small text above, headline, supporting text, button label) · **Photo** |
| Highlights | Up to 4 facts (title and text) |
| Scrolling text | Up to 8 words or phrases |
| Offers | **Style** (photo cards or one big banner) · offers list (title, text, code, photo) |
| Menu preview | **Style** (photo cards, elegant list, photo tiles; also used on the full menu page) · **Text** (small text above, heading) · a note explaining dishes come from Sahl |
| About | **Layout** (photo and text, or big statement) · text · photo |
| Gallery | Heading · up to 8 photos with a description (alt text) each |
| Reviews | Heading · up to 6 quotes with author |
| Call to action | Heading, text, button label, background photo |
| Contact and hours | Heading, address, phone, WhatsApp, email, **Map** (show or hide an embedded map) · opening hours rows |

### Field types

| Field | Behaviour |
| --- | --- |
| Text | Label, character counter against the limit, optional hint. Multi-line where it helps. |
| Layout picker | Small sketches of each layout, so the choice is visual, not a word in a dropdown |
| Segmented | For short choices (corners, animation, header style) |
| Colour | Swatch (opens the colour picker) plus a hex box you can type into |
| Image | Upload from the computer or **drop a file**, choose from the **Free photos** library, replace or remove. Uploads are resized and compressed to WebP in the browser. PNG, JPG, WebP and SVG accepted. |
| List | Accordion of items with add and remove, and a maximum per section |
| Select | Custom-styled select with a properly spaced chevron (used only where a list is long) |

## Pages panel

| Group | Controls |
| --- | --- |
| Online ordering | On/off. Off makes the site a showcase with a Call button instead of the cart. |
| Site type | **One page** or **Multi page**, with sketches |
| Pages | Home and Full menu (always on), then About, Offers, Gallery, Reviews, Contact and Book a table, each with an on/off switch and an arrow that opens its content in the section editor (creating the section if the site has none). In multi page mode, clicking a page name shows it in the preview. In one page mode the switches show or hide the matching home page section. |
| Table booking | What guests send (table bookings or custom orders, such as celebration cakes), heading, text, and the largest group (or how many a custom order may serve) |

## Design panel

| Group | Controls |
| --- | --- |
| Light and dark | **Light**, **Dark** or **Both**. With Both, an "Edit colours for Light / Dark" switch picks which set the fields below change, and the preview follows. |
| Colour sets | Seven ready-made sets (Ember, Midnight gold, Tomato, Espresso, Garden, Berry, Ocean), each with a light and a dark version. One click applies both. |
| Brand colours | Main colour, text on main colour, accent. Warns if button text contrast is below 4.5:1. |
| Page colours | Background, cards, text, secondary text, lines. Warns if text contrast is below 4.5:1. |
| Typography | **Font pairings**: 12 ready-made heading + body combinations (Grand dining, Street food, Coffee lab, Patisserie, Arabic friendly, ...), one click each · **Heading font**: 43 fonts with Serif / Sans / Display / Script filters, each tile drawn in its own font · **Body font**: only fonts that read well in paragraphs · heading weight · heading case · letter spacing · **small lines above headings** in small capitals or a handwritten font · **ornaments** on or off |
| Style | Corners (square to round) · animation (none, subtle, rich) · header (solid bar or over the hero photo) |

## Brand & SEO panel

| Group | Controls |
| --- | --- |
| Identity | Restaurant name, tagline, **logo upload**. With a logo, the header and footer show the logo instead of the name. |
| Footer | Short note, legal line (licence, tax or registration numbers) |
| Social media | Instagram, Facebook, TikTok, X and YouTube links. Shown as icons in the footer and contact section. |
| Google and social sharing | Page title (70 characters) and description (160), with a live Google result preview |

## Live preview

- Renders the draft with the real site components, real menu data for the store, and **test mode** on.
- **Desktop / Tablet / Mobile** switch renders at 1440, 820 and 390 px and scales to fit, so breakpoints behave exactly as on a device.
- In multi page mode, **page tabs** above the preview switch between pages, and links clicked inside the preview move the tabs too.
- With Light and Dark both on, a **Light / Dark** switch above the preview shows either set.
- Pointing at any section shows an **Edit** chip. Pressing it opens that section's editor.
- The cart, item options and checkout all work in the preview, with test data.

## Undo, redo, save

- **Undo / redo** in the top bar, or Ctrl/⌘ Z, Ctrl/⌘ Shift Z, Ctrl Y. Typing in quick succession is grouped into one step. Up to 60 steps.
- **Save** (or Ctrl/⌘ S) stores the draft. Today drafts are kept in the browser per template; with the Sahl connection they are saved to the server (see [Publishing](06-publishing.md)).
- Leaving the page with unsaved changes asks for confirmation.
- Every change is validated against the site schema. If something is invalid (for example a link without `https://`), the panel shows the message and Save is disabled until it's fixed.

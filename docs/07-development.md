# Development guide

## Requirements

Node **22.12+**, npm.

## Scripts

| Command | What it does |
| --- | --- |
| `npm install` | Installs and runs `panda codegen` (generates `styled-system/`) |
| `npm run dev` | Dev server at http://localhost:5173 |
| `npm run typecheck` | Route type generation + TypeScript |
| `npm run build` | Production build into `build/` |
| `npm start` | Serves the production build |

If the dev server ever shows a blank builder after dependency changes, stop it, delete `node_modules/.vite`, and start again.

To keep the dev server running after closing the terminal:

```bash
nohup npm run dev > .dev-server.log 2>&1 &
```

## Environment

Copy `.env.example` to `.env`.

| Variable | Default | Meaning |
| --- | --- | --- |
| `SAHL_API_MODE` | `mock` | `mock` uses sample stores; `live` calls the Sahl API |
| `SAHL_API_URL` | | Base URL of the Sahl API, required for `live` |

## Conventions

- **TypeScript strict.** No `any`, no `@ts-ignore`.
- **One schema.** Any new site field goes into `app/lib/site/schema.ts` first; the builder, preview and server all validate against it.
- **Panda CSS.** Styles must be static so Panda can extract them: no runtime values inside `css()`. Use conditional class names, the `style` prop, or CSS variables for values that change at runtime. Use `site.*` tokens inside templates so theming works.
- **Route modules** export only route things (loader, action, meta, default component). Shared constants go in `app/lib/`.
- **Server-only code** lives in `*.server.ts` files.
- **Sahl access** only through `getSahlClient()`, only on the server.
- **Copy.** Plain, friendly sentences in the UI. Errors say what to do next.
- **Accessibility.** Buttons for actions, links for navigation, labels on every field, `aria-label` on icon buttons, visible focus, alt text on images.
- **Motion.** Use `data-reveal` and the `_motionOff` / `_motionRich` conditions; never animate without a reduced-motion fallback.

## Checking your work

Before handing over a change:

1. `npm run typecheck` and `npm run build` pass.
2. Open the affected pages at 1440, 820 and 390 widths (the builder's device switch and `/t/:id` make this quick).
3. Run the order flow on a demo site: add an item with options, open the cart, check out with code 1234, see the order page.
4. In the builder, edit, reorder, hide, undo and redo, and check the preview follows.

## Where to change what

| I want to... | Go to |
| --- | --- |
| Change how a section looks | `app/templates/sections/<Name>.tsx` |
| Change a section's fields in the builder | `app/features/builder/SectionEditor.tsx` |
| Add a colour set | `app/features/builder/ThemePanel.tsx` |
| Add a font or font pairing | `app/lib/site/fonts.ts` (`fontCatalog`, `fontPairings`). It is loaded automatically. Check the Google Fonts axes spec, or the stylesheet request fails. |
| Change the Sahl header, footer or buttons | `app/components/SahlChrome.tsx` |
| Change shared site buttons, headings, spacing | `app/templates/ui.ts` |
| Change design tokens or animations | `panda.config.ts` |
| Change checkout rules | `app/routes/checkout.tsx` (action) and `app/lib/sahl/pricing.ts` |
| Connect a real endpoint | `app/lib/sahl/http.ts` |
| Add sample data | `app/lib/sahl/mock/data.ts` |

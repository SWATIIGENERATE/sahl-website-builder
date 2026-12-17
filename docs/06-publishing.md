# Publishing

## Today (dummy data phase)

- The builder saves drafts in the browser, one per template (`sahl-builder-draft-v3:<templateId>`).
- The four demo sites are defined in `app/lib/site/sites.server.ts` and served at `/s/:slug`.
- **Publish** in the builder opens the Publish steps (below). Published sites are kept in `.data/published-sites.json` on the dev server and served at `/s/:subdomain`, in test mode until `SAHL_API_MODE=live`.

## Publish steps in the builder

`app/features/publish/PublishWizard.tsx`, backed by the JSON endpoint `POST /builder/publish` (`app/routes/builder-publish.tsx` → `app/lib/publish/publish.server.ts`). Every answer is saved in the draft (`ordering` and `publish` in the site config), so it is part of undo and Save.

1. **Menu.** The store is not asked for: it is the Sahl store the builder is signed in to (`app/lib/publish/account.server.ts`), used for the preview from the start and forced again on publish. The step shows that menu's summary and asks *Order online* or *Browse only* (showcase, no cart).
2. **Checkout** (only with online ordering). Order types (delivery, pickup, dine in, drive-through) and payment (pay online, cash, card on delivery), limited to what the store supports in Sahl; minimum order. The site checkout (`app/routes/checkout.tsx`) offers only these and checks them again on the server (`app/lib/site/checkout.ts`).
3. **Web address.** A free `<name>.sahl.site` address, checked for availability as you type. Optionally the restaurant's own domain: the step shows the DNS records to add (A for a bare domain plus `www` CNAME, or one CNAME for a subdomain) and checks public DNS for them. Publishing does not wait for DNS.
4. **Review & publish.** A summary with Change links and anything that still blocks publishing. Publishing stores a new numbered version (last 20 kept) and shows the live link. The builder then shows **Live** and the button becomes **Publish changes** once the draft differs.

Placeholders to replace: `SITES_DOMAIN` and `DNS_TARGET` in `app/lib/publish/address.ts`; the signed-in store (`getBuilderStore`: `SAHL_BUILDER_STORE`, else the template's demo store, until sign-in from Sahl); `ONLINE` payment needs the gateway redirect in live mode.

## With the Sahl connection

The flow below needs two backend pieces: a `sites` store and file storage for images.

```
Builder draft ──Save──► sites (draft config, per restaurant)
             └─Publish─► site_versions (immutable, numbered) ──► sites.published_version
                                                                     │
Customer ──► https://<slug>.<domain> or custom domain ──► /s/:slug loader reads published config
```

1. **Sign-in.** The restaurant opens the builder from their Sahl account, so the builder knows their store (`orderingURL`). The preview then uses their **real menu** in test mode.
2. **Save** writes the draft config to the server (validated with the same Zod schema). Drafts survive across devices.
3. **Publish**:
   - Validates the config.
   - Moves uploaded images from data URLs to file storage and replaces them with URLs.
   - Stores an immutable version (`site_versions`) and points the site at it.
   - The live site reads the published version on each request, so publishing is instant; rolling back is pointing at an earlier version.
4. **Address.** Each site gets `<slug>.<our domain>`. A custom domain can be added later with a CNAME and automatic HTTPS.
5. **Live mode.** Published sites are not sandbox sites, so OTP and orders go to Sahl for real.

## Checklist for go-live

- [ ] Set `SAHL_API_MODE=live` and `SAHL_API_URL`, and map the remaining endpoints in `app/lib/sahl/http.ts`.
- [ ] Sites and versions storage, and image storage.
- [ ] Auth from Sahl into the builder.
- [ ] Wildcard domain and HTTPS.
- [ ] Sitemap and Open Graph tags per site.

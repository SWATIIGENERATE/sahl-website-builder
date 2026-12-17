import { css } from "styled-system/css";
import type { SiteConfig } from "~/lib/site/schema";
import { ImageField, Segmented, TextField } from "./fields";
import { networks } from "~/templates/Social";
import { group, hint, sectionTitle } from "./styles";

const showOptions: { value: "logo" | "name" | "both"; label: string }[] = [
  { value: "logo", label: "Logo" },
  { value: "name", label: "Name" },
  { value: "both", label: "Both" },
];

/** Name, logo, footer and search-engine details. */
export function BrandPanel({ site, update }: { site: SiteConfig; update: (p: Partial<SiteConfig>) => void }) {
  return (
    <>
      <div className={group}>
        <p className={sectionTitle}>Identity</p>
        <TextField label="Restaurant name" value={site.name} max={60} onChange={(name) => update({ name })} />
        <TextField label="Tagline" value={site.tagline} max={80} onChange={(tagline) => update({ tagline })} />
        <ImageField
          label="Logo"
          compact
          maxWidth={600}
          value={site.logo ?? ""}
          onChange={(logo) => update({ logo })}
          hint="A PNG or SVG with a transparent background works best. Choose below where it shows."
        />
        {site.logo ? (
          <>
            <Segmented
              label="Header shows"
              value={site.brand?.header ?? "logo"}
              options={showOptions}
              onChange={(header) => update({ brand: { ...site.brand, header } })}
            />
            <Segmented
              label="Footer shows"
              value={site.brand?.footer ?? "logo"}
              options={showOptions}
              onChange={(footer) => update({ brand: { ...site.brand, footer } })}
            />
          </>
        ) : (
          <p className={hint}>Without a logo, the header and footer show the restaurant name.</p>
        )}
      </div>
      <div className={group}>
        <p className={sectionTitle}>Footer</p>
        <TextField label="Short note" value={site.footer.note} max={160} onChange={(note) => update({ footer: { ...site.footer, note } })} />
        <TextField label="Legal line" value={site.footer.legal} max={200} onChange={(legal) => update({ footer: { ...site.footer, legal } })} hint="Licence, tax or registration numbers your country requires." />
      </div>
      <div className={group}>
        <p className={sectionTitle}>Social media</p>
        {networks.map((n) => (
          <TextField
            key={n.key}
            label={n.label}
            value={site.social?.[n.key] ?? ""}
            max={200}
            placeholder={`https://${n.key === "x" ? "x" : n.key}.com/yourrestaurant`}
            onChange={(v) => update({ social: { ...site.social, [n.key]: v.trim() } })}
          />
        ))}
        <p className={hint}>Shown as icons in the footer and the contact section. Leave empty to hide.</p>
      </div>
      <div className={group}>
        <p className={sectionTitle}>Google and social sharing</p>
        <TextField label="Page title" value={site.seo.title} max={70} onChange={(title) => update({ seo: { ...site.seo, title } })} />
        <TextField label="Description" value={site.seo.description} max={160} multiline rows={3} onChange={(description) => update({ seo: { ...site.seo, description } })} />
        <div className={css({ rounded: "xl", p: "4", bg: "gray.50", fontFamily: "arial, sans-serif" })} aria-label="Search result preview">
          <p className={css({ fontSize: "12px", color: "gray.600" })}>yourrestaurant.com</p>
          <p className={css({ fontSize: "17px", color: "#1a0dab", lineHeight: "1.3", mt: "0.5" })}>{site.seo.title || site.name}</p>
          <p className={css({ fontSize: "13px", color: "gray.700", lineHeight: "1.45", mt: "1", lineClamp: "2" })}>{site.seo.description || "Add a description so people know what you serve."}</p>
        </div>
      </div>
    </>
  );
}

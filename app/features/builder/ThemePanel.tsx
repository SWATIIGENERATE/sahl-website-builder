import { useState } from "react";
import { css, cx } from "styled-system/css";
import { familyOf, fontCatalog, fontPairings, fontStack, type FontCategory } from "~/lib/site/fonts";
import { SiteFonts } from "~/templates/SiteRenderer";
import { colorSets, darkPalette, lightPalette } from "~/lib/site/palettes";
import type { Palette, SiteConfig, Theme } from "~/lib/site/schema";
import { ColorField, Segmented, SelectField } from "./fields";
import { IconCheck } from "./icons";
import { fieldLabel, group, hint, sectionTitle, smallButton } from "./styles";


const colorGroups: { title: string; fields: { key: keyof Palette; label: string }[] }[] = [
  {
    title: "Brand",
    fields: [
      { key: "primary", label: "Main colour" },
      { key: "onPrimary", label: "Text on main colour" },
      { key: "accent", label: "Accent" },
    ],
  },
  {
    title: "Page",
    fields: [
      { key: "bg", label: "Background" },
      { key: "surface", label: "Cards" },
      { key: "text", label: "Text" },
      { key: "muted", label: "Secondary text" },
      { key: "border", label: "Lines and borders" },
    ],
  },
];

/** WCAG contrast ratio between two hex colours. */
function contrast(a: string, b: string) {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
  };
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x! + 0.05) / (y! + 0.05);
}

const categories: { id: FontCategory | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "serif", label: "Serif" },
  { id: "sans", label: "Sans" },
  { id: "display", label: "Display" },
  { id: "script", label: "Script" },
];

/** Grid of font tiles, each drawn in its own font, with category filters. */
function FontPicker({ label, value, onChange, bodyOnly, scriptOnly }: { label: string; value: string; onChange: (stack: string) => void; bodyOnly?: boolean; scriptOnly?: boolean }) {
  const current = familyOf(value);
  const [cat, setCat] = useState<FontCategory | "all">(scriptOnly ? "script" : "all");
  const [showAll, setShowAll] = useState(false);
  const pool = fontCatalog.filter((f) => (!bodyOnly || f.body || f.family === current) && (cat === "all" || f.category === cat));
  // Keep the list short until asked; the chosen font always stays visible.
  const limit = 8;
  const list = showAll || pool.length <= limit ? pool : [...pool.slice(0, limit), ...pool.slice(limit).filter((f) => f.family === current)];
  return (
    <div>
      <p className={fieldLabel}>
        <span>{label}</span>
        <span className={css({ fontWeight: "500", color: "gray.500" })} style={{ fontFamily: value }}>
          {current}
        </span>
      </p>
      {!bodyOnly && !scriptOnly && (
        <div role="tablist" aria-label={`${label} styles`} className={css({ display: "flex", gap: "1", flexWrap: "wrap", mb: "2.5" })}>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={cat === c.id}
              onClick={() => {
                setCat(c.id);
                setShowAll(false);
              }}
              className={cx(css({ h: "7", px: "2.5", rounded: "full", fontSize: "12px", fontWeight: "600", cursor: "pointer", transition: "all .15s" }), cat === c.id ? css({ bg: "sahl.fg", color: "white" }) : css({ color: "gray.600", _hover: { bg: "gray.100" } }))}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}
      <div role="radiogroup" aria-label={label} className={css({ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2" })}>
        {list.map((f) => {
          const on = current === f.family;
          return (
            <button
              key={f.family}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(fontStack(f.family))}
              className={cx(
                css({ textAlign: "left", p: "2.5", rounded: "lg", cursor: "pointer", transition: "box-shadow .15s", minW: "0" }),
                on ? css({ bg: "sahl.soft", boxShadow: "inset 0 0 0 2px token(colors.sahl.brand)" }) : css({ boxShadow: "inset 0 0 0 1px token(colors.gray.200)", _hover: { boxShadow: "inset 0 0 0 1px token(colors.gray.400)" } }),
              )}
            >
              <span className={css({ display: "block", fontSize: "19px", lineHeight: "1.2", color: "gray.900", truncate: true })} style={{ fontFamily: fontStack(f.family) }}>
                {f.family}
              </span>
              <span className={css({ display: "block", fontSize: "11px", color: "gray.500", mt: "1", truncate: true })}>{f.note}</span>
            </button>
          );
        })}
      </div>
      {pool.length > limit && (
        <button type="button" onClick={() => setShowAll((v) => !v)} className={cx(smallButton, css({ w: "full", mt: "2", boxShadow: "none", color: "sahl.ink" }))}>
          {showAll ? "Show fewer" : `Show all ${pool.length} fonts`}
        </button>
      )}
    </div>
  );
}

/** One-click heading + body combinations. */
function Pairings({ heading, body, onPick }: { heading: string; body: string; onPick: (h: string, b: string) => void }) {
  return (
    <div>
      <p className={fieldLabel}>Font pairings</p>
      <div className={css({ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2" })}>
        {fontPairings.map((p) => {
          const on = familyOf(heading) === p.heading && familyOf(body) === p.body;
          return (
            <button
              key={p.name}
              type="button"
              aria-pressed={on}
              onClick={() => onPick(fontStack(p.heading), fontStack(p.body))}
              className={cx(
                css({ textAlign: "left", p: "3", rounded: "lg", cursor: "pointer", minW: "0" }),
                on ? css({ bg: "sahl.soft", boxShadow: "inset 0 0 0 2px token(colors.sahl.brand)" }) : css({ boxShadow: "inset 0 0 0 1px token(colors.gray.200)", _hover: { boxShadow: "inset 0 0 0 1px token(colors.gray.400)" } }),
              )}
            >
              <span className={css({ display: "block", fontSize: "18px", lineHeight: "1.15", color: "gray.900", truncate: true })} style={{ fontFamily: fontStack(p.heading) }}>
                {p.name}
              </span>
              <span className={css({ display: "block", fontSize: "12px", color: "gray.600", mt: "1", truncate: true })} style={{ fontFamily: fontStack(p.body) }}>
                {p.heading} + {p.body}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ThemePanel({
  site,
  updateTheme,
  update,
  scheme,
  onScheme,
}: {
  site: SiteConfig;
  updateTheme: (p: Partial<Theme>) => void;
  update: (p: Partial<SiteConfig>) => void;
  /** Colour set being edited (and shown in the preview). */
  scheme: "light" | "dark";
  onScheme: (s: "light" | "dark") => void;
}) {
  const t = site.theme;
  const appearance = t.appearance ?? "light";
  // Which set the colour fields edit: the only one shown, or the one picked when both are on.
  const editing: "light" | "dark" = appearance === "both" ? scheme : appearance;
  const colors = editing === "dark" ? darkPalette(t) : lightPalette(t);
  const setColor = (patch: Partial<Palette>) => (editing === "dark" ? updateTheme({ dark: { ...colors, ...patch } }) : updateTheme(patch));
  const textContrast = contrast(colors.text, colors.bg);
  const buttonContrast = contrast(colors.onPrimary, colors.primary);
  return (
    <>
      <div className={group}>
        <Segmented
          label="Light and dark"
          value={appearance}
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
            { value: "both", label: "Both" },
          ]}
          onChange={(a) => {
            updateTheme({ appearance: a, dark: darkPalette(t) });
            if (a !== "both") onScheme(a);
          }}
        />
        <p className={hint}>
          {appearance === "both"
            ? "Guests see the colours their phone or computer is set to, and can switch with the sun and moon button in the header."
            : `Your website always shows the ${appearance} colours.`}
        </p>
      </div>

      <div className={group}>
        <p className={sectionTitle}>Colour sets</p>
        <div className={css({ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "2" })}>
          {colorSets.map((set) => {
            const p = { name: set.name, colors: editing === "dark" ? set.dark : set.light };
            const on = set.light.primary === t.primary && set.light.bg === t.bg;
            return (
              <button
                key={p.name}
                type="button"
                onClick={() => updateTheme({ ...set.light, dark: set.dark })}
                aria-pressed={on}
                className={cx(css({ p: "2", rounded: "lg", cursor: "pointer", textAlign: "left", position: "relative" }), on ? css({ boxShadow: "inset 0 0 0 2px token(colors.sahl.brand)" }) : css({ boxShadow: "inset 0 0 0 1px token(colors.gray.200)", _hover: { boxShadow: "inset 0 0 0 1px token(colors.gray.400)" } }))}
              >
                <span className={css({ display: "flex", h: "8", rounded: "md", overflow: "hidden" })} style={{ background: p.colors.bg }}>
                  <span className={css({ flex: "2" })} style={{ background: p.colors.primary }} />
                  <span className={css({ flex: "1" })} style={{ background: p.colors.accent }} />
                  <span className={css({ flex: "1" })} style={{ background: p.colors.bg }} />
                </span>
                <span className={css({ display: "block", fontSize: "11px", fontWeight: "600", mt: "1.5", color: "gray.700", truncate: true })}>{p.name}</span>
                {on && (
                  <span className={css({ position: "absolute", top: "1", right: "1", bg: "sahl.brand", color: "white", rounded: "full", p: "0.5" })}>
                    <IconCheck size={10} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {appearance === "both" && (
        <div className={group}>
          <Segmented
            label="Edit colours for"
            value={editing}
            options={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
            ]}
            onChange={onScheme}
          />
          <p className={hint}>The preview switches to match.</p>
        </div>
      )}

      {colorGroups.map((g) => (
        <div key={g.title} className={group}>
          <p className={sectionTitle}>
            {g.title} colours{appearance === "both" ? ` (${editing})` : ""}
          </p>
          {g.fields.map((f) => (
            <ColorField key={f.key} label={f.label} value={colors[f.key]} onChange={(v) => setColor({ [f.key]: v })} />
          ))}
          {g.title === "Brand" && buttonContrast < 4.5 && <p className={css({ fontSize: "12px", color: "amber.700", bg: "amber.50", p: "2.5", rounded: "lg" })}>Button text may be hard to read on the main colour (contrast {buttonContrast.toFixed(1)}:1, aim for 4.5:1).</p>}
          {g.title === "Page" && textContrast < 4.5 && <p className={css({ fontSize: "12px", color: "amber.700", bg: "amber.50", p: "2.5", rounded: "lg" })}>Text may be hard to read on the background (contrast {textContrast.toFixed(1)}:1, aim for 4.5:1).</p>}
        </div>
      ))}

      <div className={group}>
        <p className={sectionTitle}>Typography</p>
        <SiteFonts families={fontCatalog.map((f) => f.family)} />
        <Pairings heading={t.fontHeading} body={t.fontBody} onPick={(fontHeading, fontBody) => updateTheme({ fontHeading, fontBody })} />
        <FontPicker label="Heading font" value={t.fontHeading} onChange={(fontHeading) => updateTheme({ fontHeading })} />
        <FontPicker label="Body font" value={t.fontBody} onChange={(fontBody) => updateTheme({ fontBody })} bodyOnly />
        <Segmented
          label="Small lines above headings"
          value={t.fontAccent ? "script" : "caps"}
          onChange={(v) => updateTheme({ fontAccent: v === "script" ? (t.fontAccent ?? fontStack("Satisfy")) : undefined })}
          options={[
            { value: "caps", label: "Small capitals" },
            { value: "script", label: "Handwritten" },
          ]}
        />
        {t.fontAccent && <FontPicker label="Handwritten font" value={t.fontAccent} onChange={(fontAccent) => updateTheme({ fontAccent })} scriptOnly />}
        <Segmented
          label="Ornaments"
          value={t.decor === "ornament" ? "on" : "off"}
          onChange={(v) => updateTheme({ decor: v === "on" ? "ornament" : "none" })}
          options={[
            { value: "off", label: "Off" },
            { value: "on", label: "On" },
          ]}
        />
        <Segmented
          label="Heading weight"
          value={t.headingWeight}
          onChange={(headingWeight) => updateTheme({ headingWeight })}
          options={[
            { value: "400", label: "Light" },
            { value: "500", label: "Regular" },
            { value: "600", label: "Medium" },
            { value: "700", label: "Bold" },
            { value: "800", label: "Black" },
          ]}
        />
        <Segmented
          label="Heading case"
          value={t.headingTransform}
          onChange={(headingTransform) => updateTheme({ headingTransform })}
          options={[
            { value: "none", label: "As typed" },
            { value: "uppercase", label: "UPPERCASE" },
          ]}
        />
        <Segmented
          label="Letter spacing"
          value={t.headingTracking}
          onChange={(headingTracking) => updateTheme({ headingTracking })}
          options={[
            { value: "-0.04em", label: "Tight" },
            { value: "-0.02em", label: "Snug" },
            { value: "0em", label: "Normal" },
            { value: "0.06em", label: "Wide" },
          ]}
        />
      </div>

      <div className={group}>
        <p className={sectionTitle}>Style</p>
        <Segmented
          label="Corners"
          value={t.radius}
          onChange={(radius) => updateTheme({ radius })}
          options={(["0px", "6px", "12px", "24px"] as const).map((r) => ({
            value: r,
            title: { "0px": "Square", "6px": "Slightly rounded", "12px": "Rounded", "24px": "Round" }[r],
            label: <span className={css({ display: "inline-block", w: "4", h: "4", borderTopWidth: "2px", borderLeftWidth: "2px", borderColor: "currentColor" })} style={{ borderTopLeftRadius: r === "24px" ? 12 : parseInt(r) / 1.5 }} />,
          }))}
        />
        <Segmented
          label="Animation"
          value={t.motion}
          onChange={(motion) => updateTheme({ motion })}
          options={[
            { value: "none", label: "None" },
            { value: "subtle", label: "Subtle" },
            { value: "rich", label: "Rich" },
          ]}
        />
        <p className={hint}>Rich adds moving text, spinning badges, scroll stories and staggered reveals. Visitors who turn off motion on their device always get none.</p>
        {t.motion !== "none" && (
          <Segmented
            label="Content appears"
            value={t.reveal ?? "rise"}
            onChange={(reveal) => updateTheme({ reveal })}
            options={[
              { value: "rise", label: "Fades up" },
              { value: "focus", label: "Comes into focus" },
            ]}
          />
        )}
        <Segmented
          label="Header"
          value={site.layout.header}
          onChange={(header) => update({ layout: { ...site.layout, header } })}
          options={[
            { value: "solid", label: "Solid bar" },
            { value: "overlay", label: "Over the hero photo" },
          ]}
        />
        <SelectField
          label="Header and footer style"
          value={site.layout.nav ?? "bar"}
          onChange={(nav) => update({ layout: { ...site.layout, nav } })}
          options={[
            ["bar", "Classic bar"],
            ["centered", "Centred name, ruled links"],
            ["pill", "Floating pill"],
            ["split", "Links in a capsule"],
            ["announce", "Hours strip on top"],
            ["chips", "Candy chips"],
            ["duo", "Split screen, photo half"],
            ["boutique", "Boutique, scalloped edge"],
            ["dash", "Search bar, app style"],
            ["noren", "Noren curtain links"],
            ["pit", "Ticker and bold bar"],
          ]}
        />
      </div>
    </>
  );
}

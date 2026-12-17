import { Link } from "react-router";
import { SahlFooter, SahlHeader, sahlButton, sahlFont } from "~/components/SahlChrome";
import { css, cx } from "styled-system/css";
import { familyOf } from "~/lib/site/fonts";
import { resized } from "~/lib/site/images";
import { SiteFonts } from "~/templates/SiteRenderer";
import { templates, type TemplateLook } from "~/lib/site/templates";
import type { Route } from "./+types/home";

export function meta() {
  return [
    { title: "Sahl Website Builder | Restaurant website templates" },
    { name: "description", content: "Pick a restaurant website template, preview it on any screen and customise it in the builder." },
  ];
}

const tags: Record<string, string> = {
  maison: "Fine dining",
  verso: "Bistro and wine bar",
  hearth: "Family and grill",
  velvet: "Cakes and desserts",
  umami: "Sushi and ramen",
  smoke: "BBQ and steakhouse",
  slice: "Pizza and burgers",
  pour: "Drinks to go",
  brew: "Cafe and coffee",
  garden: "Healthy and brunch",
  basket: "Delivery and everyday",
};

/** The gallery groups templates by how they look, in this order. */
const lookGroups: { id: TemplateLook; title: string; about: string }[] = [
  { id: "elegant", title: "Elegant and classic", about: "Serif type, calm colours and room to breathe. For fine dining, bistros, family restaurants and patisseries." },
  { id: "bold", title: "Bold and playful", about: "Loud type, strong colour and lots of motion. For barbecue, pizza, burgers, coffee and drinks." },
  { id: "simple", title: "Fresh and simple", about: "Clean cards, soft colours and fast pages. For everyday dining, delivery kitchens and healthy cafes." },
];

const steps = [
  { n: "1", title: "Pick a template", text: "Designs made for fine dining, cafes and quick service. Preview each on desktop, tablet and phone." },
  { n: "2", title: "Make it yours", text: "Logo, colours, fonts, photos and text, section by section, with a live preview as you go." },
  { n: "3", title: "Take orders", text: "Your Sahl menu, prices and taxes are already in. Orders land in Sahl punching like any other order." },
];

export function clientLoader() {
  return {
    templates: templates.map((t) => ({
      id: t.id,
      name: t.name,
      fits: t.fits,
      preview: t.preview,
      demo: t.demo,
      motion: t.config.theme.motion,
      tag: tags[t.id] ?? "Restaurant",
      look: t.look ?? "elegant",
      font: familyOf(t.config.theme.fontHeading),
      bodyFont: familyOf(t.config.theme.fontBody),
      colors: [t.config.theme.primary, t.config.theme.accent, t.config.theme.bg, t.config.theme.text],
    })),
  };
}

/** The templates gallery: preview any template, or open it in the builder. */
export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <div className={css({ minH: "100vh", display: "flex", flexDir: "column", bg: "sahl.bg", color: "sahl.fg" })} style={{ fontFamily: sahlFont }}>
      <SiteFonts families={["Geist", ...loaderData.templates.flatMap((t) => [t.font, t.bodyFont])]} />
      <SahlHeader />
      <main className={css({ flex: "1" })}>
        {/* Hero */}
        <section className={css({ maxW: "80rem", mx: "auto", px: { base: "5", md: "8" }, pt: { base: "12", md: "20" }, pb: { base: "10", md: "14" } })}>
          <p className={css({ display: "inline-flex", alignItems: "center", gap: "2", px: "3", py: "1.5", rounded: "full", bg: "sahl.soft", color: "sahl.ink", fontSize: "13px", fontWeight: "600" })}>
            <span aria-hidden className={css({ w: "2", h: "2", rounded: "full", bg: "sahl.brand" })} />
            Sahl Website Builder
          </p>
          <h1 className={css({ mt: "5", fontSize: "clamp(2.4rem, 5.5vw, 4.25rem)", fontWeight: "700", letterSpacing: "-0.035em", lineHeight: "1.02", maxW: "16ch" })}>
            A website that takes orders, <span className={css({ color: "sahl.brand" })}>live in minutes</span>
          </h1>
          <p className={css({ color: "sahl.muted", fontSize: { base: "md", md: "lg" }, mt: "5", maxW: "58ch", lineHeight: "1.6" })}>
            Choose a template, add your logo and photos, and publish. Your menu, prices and taxes come straight from Sahl, and every order goes to your kitchen.
          </p>
          <div className={css({ display: "flex", flexWrap: "wrap", gap: "3", mt: "8" })}>
            <a href="#templates" className={cx(sahlButton.base, sahlButton.primary)}>Browse templates</a>
            <a href="#how" className={cx(sahlButton.base, sahlButton.ghost)}>How it works</a>
          </div>
        </section>

        {/* Templates */}
        <section id="templates" className={css({ maxW: "80rem", mx: "auto", px: { base: "5", md: "8" }, pb: { base: "16", md: "24" }, scrollMarginTop: "80px" })}>
          <div className={css({ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "4", flexWrap: "wrap" })}>
            <div>
              <p className={css({ fontFamily: "ui-monospace, monospace", fontSize: "xs", textTransform: "uppercase", letterSpacing: "0.16em", color: "sahl.ink" })}>Templates</p>
              <h2 className={css({ mt: "2", fontSize: { base: "2xl", md: "3xl" }, fontWeight: "700", letterSpacing: "-0.02em" })}>Choose a starting point</h2>
            </div>
            <p className={css({ color: "sahl.muted", fontSize: "sm" })}>{loaderData.templates.length} templates, grouped by look</p>
          </div>

          {lookGroups.map((group) => {
            const inGroup = loaderData.templates.filter((t) => t.look === group.id);
            if (!inGroup.length) return null;
            return (
                <div key={group.id} className={css({ mt: { base: "10", md: "14" } })}>
                <div className={css({ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "3", pb: "4", borderBottomWidth: "1px", borderColor: "sahl.line" })}>
                  <h3 className={css({ fontSize: { base: "xl", md: "2xl" }, fontWeight: "700", letterSpacing: "-0.02em" })}>{group.title}</h3>
                  <span className={css({ fontSize: "sm", fontWeight: "600", color: "sahl.ink", bg: "sahl.soft", px: "2.5", py: "0.5", rounded: "full" })}>{inGroup.length}</span>
                  <p className={css({ color: "sahl.muted", fontSize: "sm", flexBasis: "100%" })}>{group.about}</p>
                </div>
                <ul className={css({ display: "grid", gap: { base: "6", md: "8" }, gridTemplateColumns: { base: "1fr", md: "repeat(2, 1fr)" }, mt: "6" })}>
                  {inGroup.map((t) => (
                    <li
                      key={t.id}
                      className={css({
                        bg: "white",
                        rounded: "1.25rem",
                        overflow: "hidden",
                        borderWidth: "1px",
                        borderColor: "sahl.line",
                        display: "flex",
                        flexDir: "column",
                        transition: "box-shadow .3s, transform .3s",
                        _hover: { boxShadow: "0 2px 4px rgb(16 25 20 / 0.05), 0 30px 60px -24px rgb(16 25 20 / 0.28)", transform: "translateY(-3px)" },
                        "& img": { transition: "transform 1s cubic-bezier(.2,.7,.2,1)" },
                        "&:hover img": { transform: "scale(1.04)" },
                      })}
                    >
                      <Link to={`/t/${t.id}`} target="_blank" aria-label={`Preview ${t.name}`} className={css({ display: "block", overflow: "hidden", aspectRatio: "16 / 10", position: "relative" })}>
                        <img src={resized(t.preview, 1000)} alt="" loading="lazy" className={css({ w: "full", h: "full", objectFit: "cover" })} />
                        <span className={css({ position: "absolute", top: "4", left: "4", display: "flex", gap: "2" })}>
                          <span className={css({ bg: "white", color: "sahl.fg", fontSize: "xs", fontWeight: "600", px: "3", py: "1", rounded: "full" })}>{t.tag}</span>
                          {t.motion === "rich" && <span className={css({ bg: "sahl.brand", color: "sahl.fg", fontSize: "xs", fontWeight: "700", px: "3", py: "1", rounded: "full" })}>Animated</span>}
                        </span>
                      </Link>
                      <div className={css({ p: { base: "5", md: "6" }, display: "flex", flexDir: "column", gap: "4", flex: "1" })}>
                        <div className={css({ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "4" })}>
                          <div>
                            <h3 className={css({ fontSize: "xl", fontWeight: "700" })}>{t.name}</h3>
                            <p className={css({ color: "sahl.muted", fontSize: "sm", mt: "1" })}>{t.fits}</p>
                          </div>
                          <div className={css({ display: "flex", flexShrink: 0 })} aria-label="Colours">
                            {t.colors.map((c, i) => (
                              <span key={i} className={css({ w: "6", h: "6", rounded: "full", borderWidth: "2px", borderColor: "white", ml: "-1.5", boxShadow: "0 0 0 1px rgba(0,0,0,.08)" })} style={{ background: c }} />
                            ))}
                          </div>
                        </div>
                        <p className={css({ display: "flex", alignItems: "baseline", gap: "2", fontSize: "sm", color: "sahl.muted", py: "3", borderTopWidth: "1px", borderBottomWidth: "1px", borderColor: "sahl.line" })}>
                          <span style={{ fontFamily: `'${t.font}'` }} className={css({ fontSize: "22px", color: "sahl.fg", lineHeight: "1" })}>{t.font}</span>
                          <span aria-hidden>+</span>
                          <span style={{ fontFamily: `'${t.bodyFont}'` }}>{t.bodyFont}</span>
                        </p>
                        <div className={css({ display: "flex", gap: "2", flexWrap: "wrap", mt: "auto" })}>
                          <Link to={`/t/${t.id}`} target="_blank" className={cx(sahlButton.base, sahlButton.ghost)}>
                            Preview ↗
                          </Link>
                          <Link to={`/builder?template=${t.id}`} className={cx(sahlButton.base, sahlButton.ink)}>
                            Open builder
                          </Link>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                </div>
            );
          })}
        </section>

        {/* How it works */}
        <section id="how" className={css({ bg: "white", borderTopWidth: "1px", borderColor: "sahl.line", scrollMarginTop: "68px" })}>
          <div className={css({ maxW: "80rem", mx: "auto", px: { base: "5", md: "8" }, py: { base: "16", md: "20" } })}>
            <p className={css({ fontFamily: "ui-monospace, monospace", fontSize: "xs", textTransform: "uppercase", letterSpacing: "0.16em", color: "sahl.ink" })}>How it works</p>
            <h2 className={css({ mt: "2", fontSize: { base: "2xl", md: "3xl" }, fontWeight: "700", letterSpacing: "-0.02em" })}>From Sahl to online orders in three steps</h2>
            <ol className={css({ display: "grid", gap: "5", mt: "10", gridTemplateColumns: { base: "1fr", md: "repeat(3, 1fr)" } })}>
              {steps.map((s) => (
                <li key={s.n} className={css({ p: "6", rounded: "1.25rem", bg: "sahl.bg", borderWidth: "1px", borderColor: "sahl.line" })}>
                  <span className={css({ display: "grid", placeItems: "center", w: "10", h: "10", rounded: "xl", bg: "sahl.soft", color: "sahl.ink", fontWeight: "700" })}>{s.n}</span>
                  <h3 className={css({ mt: "5", fontSize: "lg", fontWeight: "700" })}>{s.title}</h3>
                  <p className={css({ mt: "2", color: "sahl.muted", lineHeight: "1.6" })}>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
      <SahlFooter />
    </div>
  );
}

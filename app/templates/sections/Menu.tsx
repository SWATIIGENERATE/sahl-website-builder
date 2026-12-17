import { useEffect, useMemo, useState } from "react";
import { FolioMenu } from "./Verso";
import { DashMenu } from "./Basket";
import { InkMenu } from "./Umami";
import { SmokeMenu } from "./Smoke";
import { css, cx } from "styled-system/css";
import { FoodTypeMark } from "~/components/FoodTypeMark";
import { ItemDialog } from "~/features/cart/ItemDialog";
import { useCart } from "~/features/cart/store";
import { formatPrice } from "~/lib/sahl/pricing";
import type { SahlCategory, SahlItem } from "~/lib/sahl/types";
import { resized } from "~/lib/site/images";
import type { SectionOf } from "~/lib/site/schema";
import { useOrdering, useSite, useSiteLinks } from "../context";
import { SearchIcon } from "../icons";
import { CenteredHeading } from "../Ornament";
import { CupItem, CupsTeaser, cupsLayout } from "./MenuCups";
import { CourseItem, CourseTeaser, CourseTitle, courseLayout } from "./Editorial";
import { RowItem, rowsLayout } from "./Kits";
import { CategoryNav } from "./CategoryNav";
import { VitrineItem, VitrineTeaser, vitrineLayout } from "./Velvet";
import { OptionsHint, OrderControl, type OrderLook } from "./MenuOrder";
import { coverImage, eyebrow, headingStyle, sectionHeading, sectionInner, sectionWrap, siteButton } from "../ui";

type Variant = Exclude<SectionOf<"menu">["variant"], "folio" | "dash" | "ink" | "smoke">;
type ItemProps = {
  item: SahlItem;
  index: number;
  /** Opens the item's details (and add-on choices). */
  onOpen: () => void;
  /** Quick add: straight to the cart, or the details when it has add-ons. */
  onAdd: () => void;
};

/** Category tabs on the home page; the rest are a "+n more" link to the full menu. */
const TEASER_TABS = 5;

/** How many dishes the home page shows before "View full menu". */
const teaserSize: Record<Variant, number> = { grid: 6, list: 6, tiles: 8, classic: 6, cups: 8, course: 12, rows: 6, vitrine: 8 };

/**
 * On the home page (`full` false) this is a short teaser: a few dishes from
 * across the categories and a link to the full menu page. The menu page
 * renders it with `full`: every category, a sticky category bar and search.
 */
/** Verso's numbered split menu has its own component; every other style renders below. */
export function Menu({ section, full = false }: { section: SectionOf<"menu">; full?: boolean }) {
  if (section.variant === "folio") return <FolioMenu section={section} full={full} />;
  // Basket, Umami and Smoke have their own menus too.
  if (section.variant === "dash") return <DashMenu section={section} full={full} />;
  if (section.variant === "ink") return <InkMenu section={section} full={full} />;
  if (section.variant === "smoke") return <SmokeMenu section={section} full={full} />;
  return <MenuBody section={{ ...section, variant: section.variant }} full={full} />;
}

function MenuBody({ section, full = false }: { section: SectionOf<"menu"> & { variant: Variant }; full?: boolean }) {
  const { menu, store } = useSite();
  const links = useSiteLinks();
  const add = useCart((s) => s.add);
  const [active, setActive] = useState<{ item: SahlItem; categoryId: string } | null>(null);
  const [query, setQuery] = useState("");

  const categories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return menu;
    return menu
      .map((c) => ({ ...c, itemsData: c.itemsData.filter((i) => `${i.title} ${i.description ?? ""}`.toLowerCase().includes(q)) }))
      .filter((c) => c.itemsData.length);
  }, [menu, query]);
  const current = useCurrentCategory(categories.map((c) => c._id));

  function open(item: SahlItem, categoryId: string) {
    if (item.available) setActive({ item, categoryId });
  }
  function quickAdd(item: SahlItem, categoryId: string) {
    if (item.addOns?.length) return open(item, categoryId);
    add(store.storeId, { itemId: item._id, categoryId, title: item.title, unitPrice: item.price, quantity: 1, addOns: [] });
  }

  // Velvet's vitrine has its own home page teaser, with a tab per category.
  if (!full && section.variant === "vitrine") return <VitrineTeaser section={section} menu={menu} onOpen={open} onAdd={quickAdd} dialog={active && <ItemDialog item={active.item} categoryId={active.categoryId} onClose={() => setActive(null)} />} />;

  const centered = section.variant === "list" || section.variant === "classic" || section.variant === "course";
  const Item = itemComponents[section.variant];
  const dialog = active && <ItemDialog item={active.item} categoryId={active.categoryId} onClose={() => setActive(null)} />;

  // Cups has its own home page teaser, with category chips.
  if (!full && section.variant === "cups") return <CupsTeaser section={section} />;

  // Course has a printed menu card on the home page.
  if (!full && section.variant === "course") return <CourseTeaser section={section} menu={menu} onOpen={open} onAdd={quickAdd} dialog={dialog} />;

  if (!full && section.variant === "classic") {
    return (
      <section id="menu" className={sectionWrap}>
        <div className={sectionInner}>
          <CenteredHeading eyebrow={section.eyebrow} heading={section.heading} />
          <ClassicTeaser menu={menu} onOpen={open} onAdd={quickAdd} />
          <div className={css({ display: "flex", justifyContent: "center", mt: { base: "10", md: "14" } })}>
            <a href={links.menu} className={siteButton({ size: "lg" })}>
              View full menu
            </a>
          </div>
        </div>
        {dialog}
      </section>
    );
  }

  if (!full) {
    const picks = pickTeaser(menu, teaserSize[section.variant]);
    return (
      <section id="menu" className={sectionWrap}>
        <div className={sectionInner}>
          <div
            data-reveal
            className={css({
              display: "flex",
              flexWrap: "wrap",
              gap: "6",
              alignItems: "flex-end",
              justifyContent: centered ? "center" : "space-between",
              textAlign: centered ? "center" : "left",
              mb: { base: "8", md: "12" },
            })}
          >
            <div>
              {section.eyebrow && <p className={eyebrow}>{section.eyebrow}</p>}
              <h2 className={cx(sectionHeading, css({ mb: "0!" }))}>{section.heading}</h2>
            </div>
            {!centered && (
              <a href={links.menu} className={css(siteButton.raw({ tone: "outline" }), { hideBelow: "md" })}>
                View full menu
              </a>
            )}
          </div>
          <ul className={listLayout[section.variant]}>
            {picks.map(({ item, categoryId }, index) => (
              <Item key={item._id} item={item} index={index} onOpen={() => open(item, categoryId)} onAdd={() => quickAdd(item, categoryId)} />
            ))}
          </ul>
          <div className={cx(css({ display: "flex", justifyContent: "center", mt: { base: "10", md: "14" } }), centered ? undefined : css({ hideFrom: "md" }))}>
            <a href={links.menu} className={siteButton({ size: "lg" })}>
              View full menu
            </a>
          </div>
        </div>
        {dialog}
      </section>
    );
  }

  return (
    <section id="menu-all" className={css({ px: { base: "5", md: "8" }, pb: { base: "24", md: "28" } })}>
      <div className={sectionInner}>
        <div
          className={css({
            position: "sticky",
            // The menu overlay has no site header above it, so it sets this to 0.
            top: "var(--menu-sticky-top, 4.5rem)",
            zIndex: "20",
            bg: "site.bg",
            mx: { base: "-5", md: "0" },
            px: { base: "5", md: "0" },
            py: "3",
            mb: { base: "6", md: "10" },
            display: "flex",
            flexDir: { base: "column", md: "row" },
            gap: "3",
            alignItems: { md: "center" },
            justifyContent: "space-between",
            borderBottomWidth: "1px",
            borderColor: "site.border",
          })}
        >
          <CategoryNav categories={categories.map((c) => ({ _id: c._id, name: c.name, count: c.itemsData.length }))} current={current} />
          <label className={css({ position: "relative", flexShrink: 0, w: { base: "full", md: "64" } })}>
            <span className={css({ srOnly: true })}>Search the menu</span>
            <span className={css({ position: "absolute", left: "3.5", top: "50%", transform: "translateY(-50%)", color: "site.muted", pointerEvents: "none" })}>
              <SearchIcon size={17} />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dishes"
              className={css({
                w: "full",
                h: "10",
                pl: "10",
                pr: "4",
                rounded: "var(--site-pill)",
                bg: "site.surface",
                color: "site.text",
                boxShadow: "inset 0 0 0 1px var(--colors-site-border)",
                fontSize: "sm",
                _placeholder: { color: "site.muted" },
                _focusVisible: { outline: "2px solid", outlineColor: "site.primary", outlineOffset: "1px" },
              })}
            />
          </label>
        </div>

        {categories.length === 0 && (
          <p className={css({ textAlign: "center", color: "site.muted", py: "16" })}>
            Nothing matches “{query}”. Try another dish or ingredient.
          </p>
        )}

        {categories.map((category) => (
          <div key={category._id} id={`cat-${category._id}`} data-category={category._id} className={css({ mb: { base: "12", md: "16" }, scrollMarginTop: { base: "11rem", md: "9rem" } })}>
            {section.variant === "course" ? (
              <CourseTitle index={menu.findIndex((c) => c._id === category._id)} name={category.name} count={category.itemsData.length} />
            ) : (
              <CategoryTitle name={category.name} count={category.itemsData.length} variant={section.variant} />
            )}
            <ul className={listLayout[section.variant]}>
              {category.itemsData.map((item, index) => (
                <Item key={item._id} item={item} index={index} onOpen={() => open(item, category._id)} onAdd={() => quickAdd(item, category._id)} />
              ))}
            </ul>
          </div>
        ))}
      </div>
      {dialog}
    </section>
  );
}

/** A few available dishes, taken round-robin across categories, photos first. */
function pickTeaser(menu: SahlCategory[], size: number) {
  const queues = menu.map((c) =>
    c.itemsData
      .filter((i) => i.available)
      .sort((a, b) => Number(!!b.img_url) - Number(!!a.img_url))
      .map((item) => ({ item, categoryId: c._id })),
  );
  const picks: { item: SahlItem; categoryId: string }[] = [];
  while (picks.length < size && queues.some((q) => q.length)) {
    for (const q of queues) {
      const next = q.shift();
      if (next && picks.length < size) picks.push(next);
    }
  }
  return picks;
}

/** Which category is in the middle of the screen, for the sticky nav. */
function useCurrentCategory(ids: string[]) {
  const [current, setCurrent] = useState<string | undefined>(ids[0]);
  const key = ids.join(",");
  useEffect(() => {
    setCurrent(ids[0]);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent((e.target as HTMLElement).dataset.category);
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    document.querySelectorAll("[data-category]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return current;
}

function CategoryTitle({ name, count, variant }: { name: string; count: number; variant: Variant }) {
  if (variant === "list" || variant === "classic" || variant === "vitrine") {
    return (
      <h3
        className={css(headingStyle, {
          fontSize: { base: "2xl", md: "4xl" },
          textAlign: "center",
          mb: { base: "6", md: "10" },
          display: "flex",
          alignItems: "center",
          gap: "5",
          color: "site.text",
          _before: { content: '""', flex: "1", h: "1px", bg: "site.border" },
          _after: { content: '""', flex: "1", h: "1px", bg: "site.border" },
        })}
      >
        {name}
      </h3>
    );
  }
  return (
    <h3 className={css(headingStyle, { fontSize: { base: "2xl", md: "3xl" }, mb: { base: "4", md: "6" }, color: "site.text", display: "flex", alignItems: "baseline", gap: "3" })}>
      {name}
      <span className={css({ fontFamily: "siteBody", fontSize: "sm", fontWeight: "500", color: "site.muted", letterSpacing: "0", textTransform: "none" })}>{count}</span>
    </h3>
  );
}

const listLayout: Record<Variant, string> = {
  vitrine: vitrineLayout,
  cups: cupsLayout,
  course: courseLayout,
  rows: rowsLayout,
  grid: css({ display: "grid", gap: { base: "3", sm: "5", lg: "6" }, gridTemplateColumns: { base: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" } }),
  list: css({ display: "grid", columnGap: "16", rowGap: { base: "7", md: "10" }, gridTemplateColumns: { base: "1fr", md: "repeat(2, 1fr)" } }),
  classic: css({ display: "grid", columnGap: { base: "10", lg: "20" }, rowGap: { base: "6", md: "9" }, gridTemplateColumns: { base: "1fr", md: "repeat(2, 1fr)" } }),
  tiles: css({ display: "grid", columnGap: { base: "3", md: "5" }, rowGap: { base: "6", md: "8" }, gridTemplateColumns: { base: "repeat(2, 1fr)", md: "repeat(3, 1fr)", lg: "repeat(4, 1fr)" } }),
};

/**
 * Makes a whole card open the item, while keeping the add button separately
 * clickable: the title is a button whose ::after covers the card.
 */
const stretched = css({
  textAlign: "left",
  cursor: "pointer",
  _after: { content: '""', position: "absolute", inset: "0", zIndex: "0" },
  _focusVisible: { outline: "none", _after: { outline: "2px solid", outlineColor: "site.primary", outlineOffset: "2px", rounded: "site" } },
  _disabled: { cursor: "default" },
});

/** Slice's grid gets the bold brand pill; other grids the soft tinted one. */
function useGridLook(): OrderLook {
  return useSite().site.templateId === "slice" ? "bold" : "soft";
}

function Thumb({ item, width, className }: { item: SahlItem; width: number; className?: string }) {
  if (item.img_url) return <img src={resized(item.img_url, width, width)} alt="" loading="lazy" className={cx(coverImage, className)} />;
  // No photo: a quiet placeholder with the dish's initials.
  return (
    <div className={cx(css({ w: "full", h: "full", display: "grid", placeItems: "center", bg: "color-mix(in srgb, var(--colors-site-primary) 12%, var(--colors-site-surface))", color: "site.primary" }), className)}>
      <span className={css(headingStyle, { fontSize: "3xl" })}>{item.title.slice(0, 2)}</span>
    </div>
  );
}

/**
 * Photo card. On phones it is a compact row (photo on the right, like most
 * delivery apps); from tablets up, a card with the photo on top.
 */
function GridItem({ item, index, onOpen, onAdd }: ItemProps) {
  const { store } = useSite();
  const look = useGridLook();
  return (
    <li data-reveal style={{ transitionDelay: `${(index % 3) * 80}ms` }}>
      <article
        className={css({
          position: "relative",
          h: "full",
          display: "flex",
          flexDir: { base: "row-reverse", sm: "column" },
          bg: "site.surface",
          rounded: "site",
          overflow: "hidden",
          opacity: item.available ? 1 : 0.6,
          boxShadow: "0 0 0 1px var(--colors-site-border)",
          transition: "box-shadow 0.4s, transform 0.4s cubic-bezier(.2,.7,.2,1)",
          _hover: { boxShadow: "0 30px 60px -30px rgba(0,0,0,.35), 0 0 0 1px var(--colors-site-border)", transform: { sm: "translateY(-4px)" } },
          "& img": { transition: "transform 0.9s cubic-bezier(.2,.7,.2,1)" },
          "&:hover img": { transform: "scale(1.06)" },
        })}
      >
        <div className={css({ flexShrink: 0, w: { base: "32", sm: "full" }, aspectRatio: { base: "1", sm: "4 / 3" }, overflow: "hidden", m: { base: "3", sm: "0" }, ml: { base: "0", sm: "0" }, rounded: { base: "min(var(--radii-site), 14px)", sm: "0" } })}>
          <Thumb item={item} width={640} />
        </div>
        <div className={css({ p: { base: "4", sm: "5" }, display: "flex", flexDir: "column", gap: "1.5", flex: "1", minW: "0" })}>
          <div className={css({ display: "flex", alignItems: "center", gap: "2" })}>
            <FoodTypeMark type={item.food_type} />
            <button type="button" onClick={onOpen} disabled={!item.available} className={cx(stretched, css({ fontWeight: "600", fontSize: { base: "md", sm: "lg" }, lineHeight: "1.3" }))}>
              {item.title}
            </button>
          </div>
          {item.description && <p className={css({ color: "site.muted", fontSize: "sm", lineClamp: "2" })}>{item.description}</p>}
          <div className={css({ alignSelf: "flex-start", maxW: "full" })}>
            <OptionsHint item={item} onOpen={onOpen} tone="chip" />
          </div>
          <div className={css({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "3", mt: "auto", pt: "2" })}>
            <span className={css({ fontWeight: "700", fontSize: { base: "md", sm: "lg" } })}>{formatPrice(item.price, store.currency)}</span>
            <OrderControl item={item} look={look} onAdd={onAdd} onOpen={onOpen} />
          </div>
        </div>
      </article>
    </li>
  );
}

/** Editorial menu: name, dotted leader, price. No photos, very fine dining. */
function ListItem({ item, index, onOpen, onAdd }: ItemProps) {
  const { store } = useSite();
  return (
    <li data-reveal style={{ transitionDelay: `${(index % 2) * 90}ms` }} className={css({ position: "relative", opacity: item.available ? 1 : 0.5 })}>
      <div className={css({ display: "flex", alignItems: "baseline", gap: "3" })}>
        <FoodTypeMark type={item.food_type} />
        <button type="button" onClick={onOpen} disabled={!item.available} className={cx(stretched, css(headingStyle, { fontSize: { base: "xl", md: "2xl" }, lineHeight: "1.2" }))}>
          {item.title}
        </button>
        <span aria-hidden className={css({ flex: "1", minW: "4", borderBottomWidth: "1px", borderStyle: "dotted", borderColor: "site.muted", opacity: 0.6, transform: "translateY(-4px)" })} />
        <span className={css(headingStyle, { fontSize: { base: "xl", md: "2xl" }, color: "site.accent", lineHeight: "1.2", whiteSpace: "nowrap" })}>
          {formatPrice(item.price, store.currency)}
        </span>
      </div>
      <div className={css({ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6", mt: "2", pl: "7" })}>
        <div className={css({ display: "flex", flexDir: "column", alignItems: "flex-start", gap: "1.5", minW: "0" })}>
          <p className={css({ color: "site.muted", fontSize: "sm", maxW: "48ch" })}>{item.description}</p>
          <OptionsHint item={item} onOpen={onOpen} />
        </div>
        <OrderControl item={item} look="list" onAdd={onAdd} onOpen={onOpen} />
      </div>
    </li>
  );
}

/** Square photo tiles that lift on hover, with the price on a chip. */
function TileItem({ item, index, onOpen, onAdd }: ItemProps) {
  const { store } = useSite();
  return (
    <li data-reveal style={{ transitionDelay: `${(index % 4) * 90}ms` }}>
      <article
        className={css({
          position: "relative",
          opacity: item.available ? 1 : 0.6,
          transition: "transform 0.5s cubic-bezier(.2,.7,.2,1)",
          _hover: { transform: { md: "translateY(-8px) rotate(-0.6deg)" } },
          "& img": { transition: "transform 0.9s cubic-bezier(.2,.7,.2,1)" },
          "&:hover img": { transform: "scale(1.08)" },
        })}
      >
        <div className={css({ aspectRatio: "1", rounded: "site", overflow: "hidden", position: "relative", bg: "site.surface" })}>
          <Thumb item={item} width={600} />
          <span
            className={css({
              position: "absolute",
              top: { base: "2", md: "3" },
              left: { base: "2", md: "3" },
              bg: "site.surface",
              color: "site.text",
              fontWeight: "700",
              fontSize: { base: "xs", md: "sm" },
              px: { base: "2.5", md: "3" },
              py: "1",
              rounded: "full",
            })}
          >
            {formatPrice(item.price, store.currency)}
          </span>
          <div className={css({ position: "absolute", right: { base: "2", md: "3" }, bottom: { base: "2", md: "3" }, zIndex: "1" })}>
            <OrderControl item={item} look="tiles" onAdd={onAdd} onOpen={onOpen} />
          </div>
        </div>
        <div className={css({ pt: "3", px: "1" })}>
          <div className={css({ display: "flex", alignItems: "center", gap: "2" })}>
            <FoodTypeMark type={item.food_type} />
            <button type="button" onClick={onOpen} disabled={!item.available} className={cx(stretched, css(headingStyle, { fontSize: { base: "md", md: "xl" }, lineHeight: "1.25" }))}>
              {item.title}
            </button>
          </div>
          {item.description && <p className={css({ color: "site.muted", fontSize: "sm", mt: "1", lineClamp: "2", hideBelow: "md" })}>{item.description}</p>}
          <div className={css({ mt: "1.5" })}>
            <OptionsHint item={item} onOpen={onOpen} />
          </div>
        </div>
      </article>
    </li>
  );
}

/** Round photo in a fine ring, name, dotted leader and price: a classic bistro card. */
function ClassicItem({ item, index, onOpen, onAdd }: ItemProps) {
  const { store } = useSite();
  return (
    <li data-reveal style={{ transitionDelay: `${(index % 2) * 90}ms` }} className={css({ position: "relative", display: "flex", gap: { base: "4", md: "5" }, alignItems: "center", opacity: item.available ? 1 : 0.5, "& img": { transition: "transform .8s cubic-bezier(.2,.7,.2,1)" }, "&:hover img": { transform: "scale(1.1) rotate(4deg)" } })}>
      <div className={css({ flexShrink: 0, w: { base: "16", sm: "20", md: "24" }, h: { base: "16", sm: "20", md: "24" }, rounded: "full", p: "1", boxShadow: "inset 0 0 0 1px var(--colors-site-accent)" })}>
        <div className={css({ w: "full", h: "full", rounded: "full", overflow: "hidden", bg: "site.surface" })}>
          <Thumb item={item} width={220} />
        </div>
      </div>
      <div className={css({ flex: "1", minW: "0" })}>
        <div className={css({ display: "flex", alignItems: "baseline", gap: "3" })}>
          <button type="button" onClick={onOpen} disabled={!item.available} className={cx(stretched, css(headingStyle, { fontSize: { base: "lg", md: "xl" }, lineHeight: "1.25", textWrap: "pretty", flex: { base: "1", sm: "initial" } }))}>
            {item.title}
          </button>
          <span aria-hidden className={css({ flex: "1", minW: "4", borderBottomWidth: "2px", borderStyle: "dotted", borderColor: "site.border", transform: "translateY(-5px)", hideBelow: "sm" })} />
          <span className={css(headingStyle, { fontSize: { base: "lg", md: "xl" }, color: "site.primary", lineHeight: "1.2", whiteSpace: "nowrap" })}>{formatPrice(item.price, store.currency)}</span>
        </div>
        <div className={css({ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "4", mt: "1.5" })}>
          <div className={css({ display: "flex", flexDir: "column", alignItems: "flex-start", gap: "1.5", minW: "0" })}>
            <p className={css({ display: "flex", alignItems: "center", gap: "2", color: "site.muted", fontSize: "sm", lineHeight: "1.5", minW: "0" })}>
              <FoodTypeMark type={item.food_type} />
              <span className={css({ lineClamp: "2" })}>{item.description}</span>
            </p>
            <OptionsHint item={item} onOpen={onOpen} />
          </div>
          <OrderControl item={item} look="classic" onAdd={onAdd} onOpen={onOpen} />
        </div>
      </div>
    </li>
  );
}

/** Home page menu for the classic layout: a tab per category, a few dishes each. */
function ClassicTeaser({ menu, onOpen, onAdd }: { menu: SahlCategory[]; onOpen: (i: SahlItem, c: string) => void; onAdd: (i: SahlItem, c: string) => void }) {
  const links = useSiteLinks();
  const all = menu.filter((c) => c.itemsData.length);
  // The home page shows a few categories; the full menu has every one.
  const categories = all.slice(0, TEASER_TABS);
  const more = all.length - categories.length;
  const [tab, setTab] = useState(categories[0]?._id ?? "");
  const category = categories.find((c) => c._id === tab) ?? categories[0];
  if (!category) return null;
  return (
    <>
      <div role="tablist" aria-label="Menu categories" className={css({ display: "flex", gap: { base: "2", md: "3" }, overflowX: "auto", scrollbarWidth: "none", mx: { base: "-5", md: "0" }, px: { base: "5", md: "0" }, mb: { base: "10", md: "14" }, "& > :first-child": { ml: { md: "auto" } }, "& > :last-child": { mr: { md: "auto" } } })}>
        {categories.map((c) => {
          const on = c._id === category._id;
          return (
            <button
              key={c._id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setTab(c._id)}
              className={cx(
                css({ flexShrink: 0, whiteSpace: "nowrap", px: { base: "5", md: "7" }, py: "3", rounded: "var(--site-pill)", fontSize: "sm", fontWeight: "600", letterSpacing: "0.04em", cursor: "pointer", transition: "all .25s" }),
                on ? css({ bg: "site.primary", color: "site.onPrimary", boxShadow: "0 12px 26px -14px var(--colors-site-primary)" }) : css({ boxShadow: "inset 0 0 0 1px var(--colors-site-border)", color: "site.text", _hover: { boxShadow: "inset 0 0 0 1px var(--colors-site-primary)", color: "site.primary" } }),
              )}
            >
              {c.name}
            </button>
          );
        })}
        {more > 0 && (
          <a href={links.menu} className={css({ flexShrink: 0, display: "inline-flex", alignItems: "center", px: { base: "5", md: "7" }, py: "3", rounded: "var(--site-pill)", fontSize: "sm", fontWeight: "600", letterSpacing: "0.04em", color: "site.primary", whiteSpace: "nowrap", _hover: { textDecoration: "underline", textUnderlineOffset: "4px" } })}>
            +{more} more
          </a>
        )}
      </div>
      <ul key={category._id} className={cx(listLayout.classic, css({ animation: "fadeIn .5s ease", _motionOff: { animation: "none" } }))}>
        {category.itemsData.slice(0, 6).map((item, index) => (
          <ClassicItem key={item._id} item={item} index={index} onOpen={() => onOpen(item, category._id)} onAdd={() => onAdd(item, category._id)} />
        ))}
      </ul>
    </>
  );
}

const itemComponents: Record<Variant, (p: ItemProps) => React.ReactNode> = { grid: GridItem, list: ListItem, tiles: TileItem, classic: ClassicItem, cups: CupItem, course: CourseItem, rows: RowItem, vitrine: VitrineItem };

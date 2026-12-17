import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { css, cx } from "styled-system/css";
import { FoodTypeMark } from "~/components/FoodTypeMark";
import { ItemDialog } from "~/features/cart/ItemDialog";
import { useCart } from "~/features/cart/store";
import { formatPrice } from "~/lib/sahl/pricing";
import type { SahlCategory, SahlItem } from "~/lib/sahl/types";
import { resized } from "~/lib/site/images";
import type { SectionOf } from "~/lib/site/schema";
import { useOrdering, useSite, useSiteLinks } from "../context";
import { flyToCart, usePointerVars, useRichMotion, useScrollProgress } from "../motion";
import { OptionsHint, OrderControl } from "./MenuOrder";
import { coverImage, eyebrow, headingStyle, sectionHeading, sectionInner, sectionWrap, siteButton } from "../ui";

/**
 * "Cups" menu layout: each drink sits in a round photo that rises out of
 * its card, turns a little as the page scrolls and spins on hover, while
 * the card tilts toward the pointer. Adding sends the photo flying into the
 * cart. The home page version has category chips with a sliding marker.
 */

export type CupItemProps = {
  item: SahlItem;
  index: number;
  onOpen: () => void;
  onAdd: () => void;
};

/** Grid for cup cards (also used by the full menu page). */
export const cupsLayout = css({
  display: "grid",
  columnGap: { base: "3", md: "6" },
  rowGap: { base: "14", md: "20" },
  pt: { base: "12", md: "16" },
  gridTemplateColumns: { base: "repeat(2, minmax(0, 1fr))", md: "repeat(3, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))" },
});

export function CupItem({ item, index, onOpen, onAdd }: CupItemProps) {
  const { store } = useSite();
  const ordering = useOrdering();
  const rich = useRichMotion();
  const cardRef = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  useScrollProgress(cardRef, "through", rich);
  usePointerVars(cardRef, rich);

  function add() {
    onAdd();
    if (!item.addOns?.length && ordering) flyToCart(photoRef.current);
  }

  return (
    <li data-reveal style={{ transitionDelay: `${(index % 4) * 90}ms` }} className={css({ perspective: "1000px" })}>
      <article
        ref={cardRef}
        className={css({
          position: "relative",
          h: "full",
          display: "flex",
          flexDir: "column",
          alignItems: "center",
          textAlign: "center",
          px: { base: "3", md: "6" },
          pb: { base: "4", md: "6" },
          rounded: "calc(var(--radii-site) + 6px)",
          bg: "site.surface",
          opacity: item.available ? 1 : 0.6,
          boxShadow: "0 0 0 1px var(--colors-site-border)",
          transformStyle: "preserve-3d",
          transition: "transform .6s cubic-bezier(.2,.7,.2,1), box-shadow .5s",
          _hover: { boxShadow: "0 40px 70px -40px rgba(0,0,0,.45), 0 0 0 1px var(--colors-site-border)" },
          _motionRich: { _hover: { transform: "translateY(-8px) rotateX(calc(var(--my, 0) * -7deg)) rotateY(calc(var(--mx, 0) * 9deg))" } },
          // A pool of brand colour under the cup.
          _before: {
            content: '""',
            position: "absolute",
            inset: "0",
            rounded: "inherit",
            background: "radial-gradient(70% 50% at 50% 0%, color-mix(in srgb, var(--colors-site-primary) 16%, transparent), transparent 70%)",
            pointerEvents: "none",
          },
        })}
      >
        <div
          ref={photoRef}
          className={css({
            position: "relative",
            w: "78%",
            aspectRatio: "1",
            mt: "-24%",
            mb: { base: "3", md: "5" },
            rounded: "full",
            overflow: "hidden",
            bg: "site.bg",
            boxShadow: "0 0 0 6px var(--colors-site-surface), 0 26px 40px -22px rgba(0,0,0,.55)",
            transform: "rotate(calc((var(--p, .5) - .5) * 36deg)) translateZ(40px)",
            transition: "transform .9s cubic-bezier(.2,.8,.2,1)",
            "article:hover &": { transform: "rotate(calc((var(--p, .5) - .5) * 36deg + 14deg)) scale(1.07) translateZ(40px)" },
          })}
        >
          {item.img_url ? (
            <img src={resized(item.img_url, 520, 520)} alt="" loading="lazy" className={coverImage} />
          ) : (
            <div className={css({ w: "full", h: "full", display: "grid", placeItems: "center", bg: "color-mix(in srgb, var(--colors-site-primary) 18%, var(--colors-site-surface))", color: "site.primary" })}>
              <span className={css(headingStyle, { fontSize: "3xl" })}>{item.title.slice(0, 2)}</span>
            </div>
          )}
        </div>

        <div className={css({ display: "flex", alignItems: "center", justifyContent: "center", gap: "2", minW: "0", maxW: "full" })}>
          <FoodTypeMark type={item.food_type} />
          <button
            type="button"
            onClick={onOpen}
            disabled={!item.available}
            className={css(headingStyle, {
              fontSize: { base: "md", md: "xl" },
              lineHeight: "1.2",
              cursor: "pointer",
              _after: { content: '""', position: "absolute", inset: "0", zIndex: "0", rounded: "inherit" },
              _focusVisible: { outline: "none", _after: { outline: "2px solid", outlineColor: "site.primary", outlineOffset: "3px" } },
              _disabled: { cursor: "default" },
            })}
          >
            {item.title}
          </button>
        </div>
        {item.description && <p className={css({ color: "site.muted", fontSize: "sm", lineHeight: "1.5", mt: "1.5", lineClamp: "2", hideBelow: "md" })}>{item.description}</p>}
        <div className={css({ mt: "2", maxW: "full", display: "flex", justifyContent: "center" })}>
          <OptionsHint item={item} onOpen={onOpen} tone="chip" />
        </div>

        <div className={css({ display: "flex", flexDir: { base: "column", sm: "row" }, alignItems: "center", justifyContent: "center", gap: { base: "2", sm: "4" }, mt: "auto", pt: { base: "3", md: "5" }, w: "full" })}>
          <span className={css({ fontWeight: "800", fontSize: { base: "md", md: "xl" }, letterSpacing: "-0.01em" })}>{formatPrice(item.price, store.currency)}</span>
          <OrderControl item={item} look="cups" onAdd={add} onOpen={onOpen} />
        </div>
      </article>
    </li>
  );
}

/** Home page: heading, category chips with a sliding marker, eight drinks and the full menu link. */
export function CupsTeaser({ section }: { section: SectionOf<"menu"> }) {
  const { menu, store } = useSite();
  const links = useSiteLinks();
  const add = useCart((s) => s.add);
  const categories = menu.filter((c) => c.itemsData.some((i) => i.available));
  const [tab, setTab] = useState("all");
  const [active, setActive] = useState<{ item: SahlItem; categoryId: string } | null>(null);

  const picks = useMemo(() => {
    if (tab === "all") return roundRobin(categories, 8);
    const c = categories.find((x) => x._id === tab);
    return (c?.itemsData ?? []).slice(0, 8).map((item) => ({ item, categoryId: c!._id }));
  }, [tab, categories]);

  function open(item: SahlItem, categoryId: string) {
    if (item.available) setActive({ item, categoryId });
  }
  function quickAdd(item: SahlItem, categoryId: string) {
    if (item.addOns?.length) return open(item, categoryId);
    add(store.storeId, { itemId: item._id, categoryId, title: item.title, unitPrice: item.price, quantity: 1, addOns: [] });
  }

  const tabs = [{ id: "all", name: "All" }, ...categories.map((c) => ({ id: c._id, name: c.name }))];

  return (
    <section id="menu" className={cx(sectionWrap, css({ overflow: "hidden" }))}>
      <div className={sectionInner}>
        <div data-reveal className={css({ display: "flex", flexWrap: "wrap", gap: "6", alignItems: "flex-end", justifyContent: "space-between", mb: { base: "4", md: "6" } })}>
          <div>
            {section.eyebrow && <p className={eyebrow}>{section.eyebrow}</p>}
            <h2 className={cx(sectionHeading, css({ mb: "0!" }))}>{section.heading}</h2>
          </div>
          <a href={links.menu} className={css(siteButton.raw({ tone: "outline" }), { hideBelow: "md" })}>
            View full menu
          </a>
        </div>
        {tabs.length > 2 && <Chips tabs={tabs} value={tab} onChange={setTab} />}
        <ul key={tab} className={cupsLayout}>
          {picks.map(({ item, categoryId }, index) => (
            <CupItem key={item._id} item={item} index={index} onOpen={() => open(item, categoryId)} onAdd={() => quickAdd(item, categoryId)} />
          ))}
        </ul>
        <div className={css({ display: "flex", justifyContent: "center", mt: { base: "12", md: "16" } })}>
          <a href={links.menu} className={siteButton({ size: "lg" })}>
            View full menu
          </a>
        </div>
      </div>
      {active && <ItemDialog item={active.item} categoryId={active.categoryId} onClose={() => setActive(null)} />}
    </section>
  );
}

/** Category chips; a filled marker slides to the chosen one. */
function Chips({ tabs, value, onChange }: { tabs: { id: string; name: string }[]; value: string; onChange: (id: string) => void }) {
  const listRef = useRef<HTMLDivElement>(null);
  const [marker, setMarker] = useState<{ x: number; w: number } | null>(null);
  useLayoutEffect(() => {
    const list = listRef.current;
    const el = list?.querySelector<HTMLElement>(`[data-tab="${CSS.escape(value)}"]`);
    if (!list || !el) return;
    const update = () => setMarker({ x: el.offsetLeft, w: el.offsetWidth });
    update();
    // Keep the chosen chip in view on phones.
    const left = el.offsetLeft - list.clientWidth / 2 + el.offsetWidth / 2;
    list.scrollTo({ left, behavior: "smooth" });
    const ro = new ResizeObserver(update);
    ro.observe(list);
    return () => ro.disconnect();
  }, [value, tabs.length]);

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label="Menu categories"
      className={css({
        position: "relative",
        display: "flex",
        gap: "1",
        w: "max-content",
        maxW: "full",
        overflowX: "auto",
        scrollbarWidth: "none",
        p: "1.5",
        rounded: "full",
        bg: "color-mix(in srgb, var(--colors-site-text) 6%, transparent)",
        mt: { base: "4", md: "2" },
      })}
    >
      {marker && (
        <span
          aria-hidden
          className={css({ position: "absolute", top: "1.5", bottom: "1.5", left: "0", rounded: "full", bg: "site.text", transition: "transform .5s cubic-bezier(.3,1.3,.5,1), width .5s cubic-bezier(.3,1.3,.5,1)" })}
          style={{ transform: `translateX(${marker.x}px)`, width: marker.w } as CSSProperties}
        />
      )}
      {tabs.map((t) => {
        const on = t.id === value;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            data-tab={t.id}
            aria-selected={on}
            onClick={() => onChange(t.id)}
            className={css({
              position: "relative",
              zIndex: "1",
              flexShrink: 0,
              px: { base: "4", md: "5" },
              py: "2.5",
              rounded: "full",
              fontSize: "sm",
              fontWeight: "700",
              cursor: "pointer",
              color: "site.muted",
              transition: "color .35s",
              _hover: { color: "site.text" },
              "&[aria-selected=true]": { color: "site.bg" },
              _focusVisible: { outline: "2px solid", outlineColor: "site.primary", outlineOffset: "1px" },
            })}
          >
            {t.name}
          </button>
        );
      })}
    </div>
  );
}

function roundRobin(menu: SahlCategory[], size: number) {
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

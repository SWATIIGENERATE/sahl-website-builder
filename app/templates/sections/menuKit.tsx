import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ItemDialog } from "~/features/cart/ItemDialog";
import { useCart, useStoreCart } from "~/features/cart/store";
import type { SahlCategory, SahlItem } from "~/lib/sahl/types";
import type { SectionOf } from "~/lib/site/schema";
import { useOrdering, useSite } from "../context";
import { MinusIcon, PlusIcon, TrashIcon } from "../icons";

/**
 * Shared plumbing for the Basket, Umami and Smoke templates: opening a dish,
 * quick add, search, the category in view, teaser picks and a dish control
 * that each template styles its own way. Only behaviour lives here; every
 * look is in the template's own file.
 */

export type OpenDish = (item: SahlItem, categoryId: string) => void;

/** Open a dish (its options dialog) or add it straight to the cart when it has no options. */
export function useDishActions(): { open: OpenDish; quickAdd: OpenDish; dialog: ReactNode } {
  const { store } = useSite();
  const add = useCart((s) => s.add);
  const [active, setActive] = useState<{ item: SahlItem; categoryId: string } | null>(null);
  const open: OpenDish = (item, categoryId) => {
    if (item.available) setActive({ item, categoryId });
  };
  const quickAdd: OpenDish = (item, categoryId) => {
    if (item.addOns?.length) return open(item, categoryId);
    add(store.storeId, { itemId: item._id, categoryId, title: item.title, unitPrice: item.price, quantity: 1, addOns: [] });
  };
  const dialog = active ? <ItemDialog item={active.item} categoryId={active.categoryId} onClose={() => setActive(null)} /> : null;
  return { open, quickAdd, dialog };
}

/** Categories that have dishes, filtered by a search query. */
export function useSearchedMenu(query: string) {
  const { menu } = useSite();
  const all = useMemo(() => menu.filter((c) => c.itemsData.length), [menu]);
  const categories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all
      .map((c) => ({ ...c, itemsData: c.itemsData.filter((i) => `${i.title} ${i.description ?? ""}`.toLowerCase().includes(q)) }))
      .filter((c) => c.itemsData.length);
  }, [all, query]);
  return { all, categories };
}

/** Which category (marked `data-category`) is in the middle of the screen. */
export function useCategoryInView(ids: string[]) {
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

/** The first dish photo of a category, for category tiles and boards. */
export function categoryPhoto(c: SahlCategory): string {
  return c.itemsData.find((i) => i.img_url)?.img_url ?? "";
}

/** A category's dishes for a teaser: available first, then those with photos. */
export function bestDishes(c: SahlCategory, size: number): SahlItem[] {
  return [...c.itemsData].sort((a, b) => Number(b.available) - Number(a.available) || Number(!!b.img_url) - Number(!!a.img_url)).slice(0, size);
}

/** A few available dishes taken round-robin across categories, photos first. */
export function mixedPicks(menu: SahlCategory[], size: number) {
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

/** "Sides (up to 2) · Size (pick 1)", the dish's option groups and Sahl's limits, for the menu itself. */
export function optionsLine(item: SahlItem): string {
  return (item.addOns ?? [])
    .filter((g) => g.active !== false)
    .map((g) => {
      const min = g.min_selectable ?? 0;
      const rule = min > 0 && min === g.max_selectable ? `pick ${min}` : min > 0 ? `pick ${min} to ${g.max_selectable}` : `up to ${g.max_selectable}`;
      return `${g.title} (${rule})`;
    })
    .join(" · ");
}

export type DishControlLook = {
  /** The Add button. */
  add: string;
  /** The − n + group. */
  stepper: string;
  /** Each − and + button. */
  btn: string;
  /** The number. */
  count: string;
  /** "Sold out". */
  soldOut: string;
};

/**
 * Add button that becomes − n + once the dish is in the cart. For a dish with
 * options, + opens the options again (the next one may be chosen differently)
 * and − takes away the last one added. Nothing shows when ordering is off.
 */
export function DishControl({ item, look, onAdd, onOpen, addLabel = "Add", chooseLabel, icon = true }: { item: SahlItem; look: DishControlLook; onAdd: () => void; onOpen: () => void; addLabel?: ReactNode; chooseLabel?: ReactNode; icon?: boolean }) {
  const ordering = useOrdering();
  const { store } = useSite();
  const setQuantity = useCart((s) => s.setQuantity);
  const lines = useStoreCart(store.storeId).filter((l) => l.itemId === item._id);
  const quantity = lines.reduce((n, l) => n + l.quantity, 0);
  const hasOptions = Boolean(item.addOns?.length);

  if (!item.available) return <span className={look.soldOut}>Sold out</span>;
  if (!ordering) return null;
  if (quantity === 0) {
    return (
      <button type="button" className={look.add} onClick={onAdd} aria-label={hasOptions ? `Add ${item.title}, choose options` : `Add ${item.title}`}>
        {hasOptions && chooseLabel ? chooseLabel : addLabel}
        {icon && <PlusIcon size={14} />}
      </button>
    );
  }
  const last = lines[lines.length - 1]!;
  return (
    <div role="group" aria-label={`${item.title} in your order`} className={look.stepper}>
      <button type="button" className={look.btn} onClick={() => setQuantity(store.storeId, last.key, last.quantity - 1)} aria-label={quantity === 1 ? `Remove ${item.title}` : `One less ${item.title}`}>
        {quantity === 1 ? <TrashIcon size={14} /> : <MinusIcon size={14} />}
      </button>
      <span aria-live="polite" className={look.count}>
        {quantity}
      </span>
      <button type="button" className={look.btn} onClick={() => (hasOptions ? onOpen() : setQuantity(store.storeId, last.key, last.quantity + 1))} aria-label={hasOptions ? `Add another ${item.title}, choose options` : `One more ${item.title}`}>
        <PlusIcon size={14} />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------ contact helpers */

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
export const waHref = (phone: string) => `https://wa.me/${phone.replace(/\D/g, "")}`;

export function mapLinks(siteName: string, address: string) {
  const q = encodeURIComponent(`${siteName}, ${address.replace(/\n/g, ", ")}`);
  return { directions: `https://www.google.com/maps/search/?api=1&query=${q}`, embed: `https://www.google.com/maps?q=${q}&output=embed` };
}

const dayNames = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

function dayIndex(word: string): number {
  return dayNames.indexOf(word.trim().slice(0, 3).toLowerCase());
}

/** Whether a "days" line like "Tuesday to Sunday", "Mon–Fri", "Sat, Sun" or "Every day" covers a weekday (0 is Sunday). */
function coversDay(days: string, day: number): boolean {
  const d = days.toLowerCase();
  if (/every ?day|daily|all week|7 days/.test(d)) return true;
  for (const part of d.split(/,|&| and /)) {
    const range = part.split(/\s+to\s+|–|—|-/).map((w) => dayIndex(w)).filter((i) => i >= 0);
    if (range.length === 2) {
      const [a, b] = range as [number, number];
      if (a <= b ? day >= a && day <= b : day >= a || day <= b) return true;
    } else if (range.length === 1 && range[0] === day) return true;
  }
  return false;
}

/** Today's opening hours from the contact section, like "11:00 to 23:00". Empty when unknown. */
export function todaysHours(contact: SectionOf<"contact"> | undefined, now = new Date()): string {
  const hours = contact?.hours ?? [];
  if (!hours.length) return "";
  if (hours.length === 1) return hours[0]!.time;
  return hours.find((h) => coversDay(h.days, now.getDay()))?.time ?? "";
}

/** Today's hours, worked out after hydration so the server and the guest's clock never disagree. */
export function useTodaysHours(contact: SectionOf<"contact"> | undefined): string {
  const [text, setText] = useState(() => ((contact?.hours.length ?? 0) === 1 ? contact!.hours[0]!.time : ""));
  useEffect(() => setText(todaysHours(contact)), [contact]);
  return text;
}

/** Up to two letters for an avatar: "Leila M." → "LM". */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

/** "01", "02"… */
export const pad2 = (n: number) => String(n).padStart(2, "0");

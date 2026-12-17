import { useEffect, useRef, useState } from "react";
import { css, cx } from "styled-system/css";
import { MenuLinesIcon, CloseIcon } from "../icons";

type Category = { _id: string; name: string; count: number };

/** Show the "All categories" list from this many categories up. */
const LIST_FROM = 6;

/**
 * The full menu's category chips. Works for any number of categories: the
 * chips scroll sideways with soft edges, the current category is kept in
 * view, and with many categories an "All" button opens a list of every
 * category to jump straight to one.
 */
export function CategoryNav({ categories, current }: { categories: Category[]; current?: string }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  // Soft fade on the side that has more chips.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const update = () => setEdges({ start: el.scrollLeft > 4, end: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [categories.length]);

  // Keep the current category's chip in view, without moving the page.
  useEffect(() => {
    const el = scroller.current;
    const chip = el?.querySelector<HTMLElement>(`[data-chip="${current}"]`);
    if (!el || !chip) return;
    const left = chip.offsetLeft - el.offsetLeft;
    if (left < el.scrollLeft + 24 || left + chip.offsetWidth > el.scrollLeft + el.clientWidth - 24) {
      el.scrollTo({ left: left - el.clientWidth / 2 + chip.offsetWidth / 2, behavior: "smooth" });
    }
  }, [current]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!panel.current?.parentElement?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const many = categories.length >= LIST_FROM;
  const fade = edges.start && edges.end ? "both" : edges.start ? "start" : edges.end ? "end" : "none";

  return (
    <div className={css({ position: "relative", display: "flex", alignItems: "center", gap: "2", minW: "0", flex: "1" })}>
      {many && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls="menu-category-list"
          onClick={() => setOpen((o) => !o)}
          className={cx(
            chip,
            css({ display: "inline-flex", alignItems: "center", gap: "1.5", flexShrink: 0, cursor: "pointer", fontWeight: "600", "&[aria-expanded=true], &[aria-expanded=true]:hover": { bg: "site.text", color: "site.bg", boxShadow: "none" } }),
          )}
        >
          {open ? <CloseIcon size={15} /> : <MenuLinesIcon size={15} />}
          <span>All</span>
          <span className={css({ fontSize: "xs", opacity: 0.7, fontVariantNumeric: "tabular-nums" })}>{categories.length}</span>
        </button>
      )}
      <nav
        ref={scroller}
        aria-label="Menu categories"
        data-fade={fade}
        className={css({
          display: "flex",
          gap: "2",
          overflowX: "auto",
          scrollbarWidth: "none",
          minW: "0",
          flex: "1",
          "&::-webkit-scrollbar": { display: "none" },
          "&[data-fade=end]": { maskImage: "linear-gradient(to right, black calc(100% - 48px), transparent)" },
          "&[data-fade=start]": { maskImage: "linear-gradient(to left, black calc(100% - 48px), transparent)" },
          "&[data-fade=both]": { maskImage: "linear-gradient(to right, transparent, black 48px, black calc(100% - 48px), transparent)" },
        })}
      >
        {categories.map((c) => (
          <a key={c._id} href={`#cat-${c._id}`} data-chip={c._id} data-current={current === c._id} aria-current={current === c._id ? "true" : undefined} className={chip}>
            {c.name}
          </a>
        ))}
      </nav>

      {open && (
        <div
          ref={panel}
          id="menu-category-list"
          className={css({
            position: "absolute",
            top: "calc(100% + 10px)",
            left: "0",
            w: { base: "full", md: "min(720px, 100%)" },
            maxH: "min(60vh, 460px)",
            overflowY: "auto",
            overscrollBehavior: "contain",
            p: { base: "3", md: "4" },
            bg: "site.surface",
            color: "site.text",
            rounded: "min(var(--radii-site), 16px)",
            boxShadow: "0 24px 60px -20px rgba(0,0,0,.45), 0 0 0 1px var(--colors-site-border)",
            zIndex: "30",
            animation: "popIn .25s cubic-bezier(.2,.8,.2,1)",
          })}
        >
          <p className={css({ px: "2", pb: "2", fontSize: "xs", fontWeight: "700", letterSpacing: "0.14em", textTransform: "uppercase", color: "site.muted" })}>All categories</p>
          <ul className={css({ display: "grid", gridTemplateColumns: { base: "1fr", sm: "repeat(2, minmax(0, 1fr))", md: "repeat(3, minmax(0, 1fr))" }, gap: "1" })}>
            {categories.map((c) => (
              <li key={c._id}>
                <a
                  href={`#cat-${c._id}`}
                  onClick={() => setOpen(false)}
                  data-current={current === c._id}
                  className={css({
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "3",
                    px: "3",
                    py: "2.5",
                    rounded: "min(var(--radii-site), 10px)",
                    fontSize: "sm",
                    fontWeight: "500",
                    transition: "background .15s",
                    _hover: { bg: "color-mix(in srgb, var(--colors-site-text) 6%, transparent)" },
                    _current: { bg: "color-mix(in srgb, var(--colors-site-primary) 12%, transparent)", color: "site.primary", fontWeight: "700" },
                  })}
                >
                  <span className={css({ minW: "0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" })}>{c.name}</span>
                  <span className={css({ flexShrink: 0, fontSize: "xs", color: "site.muted", fontVariantNumeric: "tabular-nums" })}>{c.count}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

const chip = css({
  whiteSpace: "nowrap",
  flexShrink: 0,
  px: "4",
  py: "2",
  rounded: "var(--site-pill)",
  fontSize: "sm",
  fontWeight: "500",
  color: "site.muted",
  boxShadow: "inset 0 0 0 1px var(--colors-site-border)",
  transition: "all 0.3s",
  _hover: { color: "site.text" },
  _current: { bg: "site.primary", color: "site.onPrimary", boxShadow: "none" },
});

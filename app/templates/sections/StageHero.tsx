import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { css, cx } from "styled-system/css";
import { ItemDialog } from "~/features/cart/ItemDialog";
import { useCart } from "~/features/cart/store";
import { formatPrice } from "~/lib/sahl/pricing";
import type { SahlCategory, SahlItem } from "~/lib/sahl/types";
import { resized } from "~/lib/site/images";
import { sectionFor } from "~/lib/site/pages";
import type { SectionOf } from "~/lib/site/schema";
import { useOrdering, useSite, useSiteLinks } from "../context";
import { flyToCart, usePointerVars, useRichMotion, useScrollProgress } from "../motion";
import { Sticker, type StickerKind } from "../Stickers";
import { coverImage, headingStyle, siteButton } from "../ui";

type Props = { section: SectionOf<"hero"> };
type Pick = { src: string; item?: SahlItem; categoryId?: string };

/** How long each drink stays on stage before the next one spins in. */
const DWELL = 4800;

/**
 * Drinks on a stage: the menu's best photos take turns on a round stage
 * inside a morphing colour blob, each spinning in as the last spins out,
 * with its name, price and a quick add on a floating card. A ring of text
 * turns around the stage, stickers float and follow the pointer, and
 * scrolling away tilts the whole stage. Without rich motion it is a calm
 * still of the first drink with arrows to browse.
 */
export function StageHero({ section }: Props) {
  const { site, menu, store } = useSite();
  const links = useSiteLinks();
  const ordering = useOrdering();
  const rich = useRichMotion();
  const add = useCart((s) => s.add);
  const rootRef = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  useScrollProgress(rootRef, "exit", rich);
  usePointerVars(rootRef, rich);

  const picks = useMemo(() => stagePicks(menu, section), [menu, section]);
  const [state, setState] = useState({ index: 0, prev: -1, dir: 1, turn: 0 });
  const [paused, setPaused] = useState(false);
  const [dialog, setDialog] = useState<{ item: SahlItem; categoryId: string } | null>(null);
  const count = picks.length;

  function go(index: number, dir = 1) {
    setState((s) => (index === s.index ? s : { index: (index + count) % count, prev: s.index, dir, turn: s.turn + 1 }));
  }

  // Next drink after a while, unless the guest is hovering, a dialog is open or the hero is off screen.
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(!!e?.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!rich || paused || dialog || !onScreen || count < 2) return;
    const t = setTimeout(() => go(state.index + 1, 1), DWELL);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rich, paused, dialog, onScreen, count, state.index]);

  const current = picks[state.index] ?? picks[0];
  const prev = state.prev >= 0 ? picks[state.prev] : undefined;
  const contact = sectionFor(site, "contact");
  const today = contact?.hours[0];
  const hasAbout = site.sections.some((s) => s.type === "about" && s.visible);
  const words = section.heading.trim().split(/\s+/);
  const ring = (section.badgeText || `${site.name} • ${site.tagline} • `).toUpperCase();

  function quickAdd() {
    const it = current?.item;
    if (!it || !current.categoryId) return;
    if (it.addOns?.length) return setDialog({ item: it, categoryId: current.categoryId });
    add(store.storeId, { itemId: it._id, categoryId: current.categoryId, title: it.title, unitPrice: it.price, quantity: 1, addOns: [] });
    flyToCart(photoRef.current);
  }

  return (
    <section
      ref={rootRef}
      id="top"
      data-rich={rich || undefined}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className={css({
        position: "relative",
        overflow: "hidden",
        isolation: "isolate",
        minH: { base: "auto", lg: "calc(100svh - 4.5rem)" },
        display: "flex",
        alignItems: "center",
        px: { base: "5", md: "8" },
        pt: { base: "8", md: "12" },
        pb: { base: "16", md: "20" },
      })}
    >
      {/* Soft wash of the brand colour behind everything. */}
      <div
        aria-hidden
        className={css({ position: "absolute", inset: "0", zIndex: "-2", pointerEvents: "none" })}
        style={{
          background:
            "radial-gradient(60% 70% at 78% 45%, color-mix(in srgb, var(--colors-site-primary) 16%, transparent), transparent 70%), radial-gradient(40% 50% at 8% 90%, color-mix(in srgb, var(--colors-site-accent) 22%, transparent), transparent 70%)",
        }}
      />

      <div
        className={css({
          maxW: "7xl",
          mx: "auto",
          w: "full",
          display: "grid",
          gridTemplateColumns: { base: "1fr", lg: "1fr 1.05fr" },
          gap: { base: "10", lg: "6" },
          alignItems: "center",
        })}
      >
        {/* Words */}
        <div
          className={css({
            position: "relative",
            zIndex: "2",
            textAlign: { base: "center", lg: "left" },
            display: "flex",
            flexDir: "column",
            alignItems: { base: "center", lg: "flex-start" },
            "[data-rich] &": { transform: "translateY(calc(var(--p, 0) * -90px))", opacity: "calc(1 - var(--p, 0) * 1.3)" },
          })}
        >
          {section.eyebrow && (
            <p
              className={css({
                display: "inline-flex",
                alignItems: "center",
                gap: "2.5",
                bg: "site.accent",
                color: "site.bg",
                fontWeight: "700",
                fontSize: "sm",
                px: "4",
                py: "2",
                rounded: "full",
                transform: "rotate(-2deg)",
                boxShadow: "0 10px 24px -14px rgba(0,0,0,.45)",
                animation: "popIn .7s cubic-bezier(.2,.9,.2,1.2) both",
                mb: { base: "6", md: "8" },
              })}
            >
              <span className={css({ position: "relative", w: "2", h: "2", rounded: "full", bg: "site.bg", _after: { content: '""', position: "absolute", inset: "-3px", rounded: "full", borderWidth: "2px", borderColor: "site.bg", animation: "ping 1.6s cubic-bezier(0,0,.2,1) infinite", _motionOff: { animation: "none" } } })} />
              {section.eyebrow}
            </p>
          )}
          <h1
            aria-label={section.heading}
            className={css(headingStyle, {
              fontSize: "clamp(3rem, 7.4vw, 7rem)",
              lineHeight: "0.94",
              color: "site.text",
              maxW: "11ch",
            })}
          >
            {words.map((word, i) => {
              const last = i === words.length - 1;
              return (
                <span key={i} aria-hidden className={css({ display: "inline-block", overflow: "hidden", verticalAlign: "top", pb: "0.1em", mb: "-0.1em" })}>
                  <span
                    className={cx(
                      css({ display: "inline-block", position: "relative", animation: "riseIn 0.95s cubic-bezier(.2,.8,.2,1) both", _motionOff: { animation: "none" } }),
                      last ? css({ color: "site.primary" }) : undefined,
                    )}
                    style={{ animationDelay: `${100 + i * 75}ms` }}
                  >
                    {word}
                    {!last && "\u00a0"}
                    {last && <Swoosh delay={300 + words.length * 75} />}
                  </span>
                </span>
              );
            })}
          </h1>
          {section.subheading && (
            <p className={css({ mt: { base: "6", md: "8" }, fontSize: { base: "md", md: "xl" }, color: "site.muted", maxW: "40ch", lineHeight: "1.55", animation: "riseIn .9s .45s both" })}>
              {section.subheading}
            </p>
          )}
          <div className={css({ display: "flex", flexWrap: "wrap", gap: "3", mt: { base: "8", md: "10" }, justifyContent: { base: "center", lg: "flex-start" }, animation: "riseIn .9s .6s both" })}>
            {section.ctaLabel && (
              <a href={links.menu} className={cx(siteButton({ size: "lg" }), css({ "& svg": { transition: "transform .3s" }, "&:hover svg": { transform: "translateX(4px)" } }))}>
                {section.ctaLabel}
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                  <path d="M3 8h10m0 0L9 4m4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            )}
            {section.secondaryCtaLabel && (
              <a href={hasAbout ? links.section("about") : links.menu} className={siteButton({ size: "lg", tone: "outline" })}>
                {section.secondaryCtaLabel}
              </a>
            )}
          </div>
          {today && (
            <p className={css({ mt: "8", display: "inline-flex", alignItems: "center", gap: "2.5", fontSize: "sm", color: "site.muted", animation: "fadeIn 1s .9s both" })}>
              <span className={css({ w: "2", h: "2", rounded: "full", bg: "#22c55e", boxShadow: "0 0 0 4px color-mix(in srgb, #22c55e 22%, transparent)" })} />
              <span>
                <strong className={css({ color: "site.text", fontWeight: "600" })}>{today.days}</strong> · {today.time}
              </span>
            </p>
          )}
        </div>

        {/* Stage */}
        <div className={css({ position: "relative", display: "flex", flexDir: "column", alignItems: "center" })}>
          <div
            className={css({
              position: "relative",
              w: { base: "min(88vw, 420px)", md: "min(70vw, 520px)", lg: "min(44vw, 600px)" },
              aspectRatio: "1",
              "[data-rich] &": { transform: "translateY(calc(var(--p, 0) * 60px)) rotate(calc(var(--p, 0) * -14deg)) scale(calc(1 - var(--p, 0) * .12))" },
            })}
          >
            {/* Morphing blob */}
            <div
              aria-hidden
              className={css({
                position: "absolute",
                inset: "4%",
                bg: "site.primary",
                borderRadius: "46% 54% 58% 42% / 44% 46% 54% 56%",
                animation: "blobMorph 14s ease-in-out infinite",
                boxShadow: "0 50px 90px -40px var(--colors-site-primary)",
                _motionOff: { animation: "none" },
              })}
            />
            {/* Ring of text */}
            <div aria-hidden className={css({ position: "absolute", inset: "-2%", color: "site.text", "[data-rich] &": { transform: "rotate(calc(var(--p, 0) * -120deg))" } })}>
              <svg viewBox="0 0 200 200" className={css({ w: "full", h: "full", animation: "spin 36s linear infinite", _motionOff: { animation: "none" } })}>
                <defs>
                  <path id="stage-ring" d="M100,100 m-92,0 a92,92 0 1,1 184,0 a92,92 0 1,1 -184,0" />
                </defs>
                <text fontSize="7.2" fontWeight="700" letterSpacing="2.4" fill="currentColor" textLength="574" lengthAdjust="spacing" style={{ fontFamily: "var(--fonts-site-body)" }}>
                  <textPath href="#stage-ring">{repeatTo(ring, 64)}</textPath>
                </text>
              </svg>
            </div>
            {/* Drinks */}
            <div
              ref={photoRef}
              className={css({
                position: "absolute",
                inset: "15%",
                rounded: "full",
                overflow: "hidden",
                bg: "site.surface",
                boxShadow: "0 0 0 10px var(--colors-site-surface), 0 40px 80px -30px rgba(0,0,0,.55)",
                "[data-rich] &": { transform: "translate(calc(var(--mx, 0) * -10px), calc(var(--my, 0) * -10px))", transition: "transform .6s cubic-bezier(.2,.7,.2,1)" },
              })}
            >
              {prev && (
                <div key={`out-${state.turn}`} aria-hidden className={css({ position: "absolute", inset: "0", animation: "cupOut .9s cubic-bezier(.6,0,.4,1) both" })} style={{ "--dir": state.dir } as CSSProperties}>
                  <img src={resized(prev.src, 900, 900)} alt="" className={coverImage} />
                </div>
              )}
              {current && (
                <div
                  key={`in-${state.turn}`}
                  className={css({ position: "absolute", inset: "0", animation: state.turn ? "cupIn 1s cubic-bezier(.2,.9,.25,1.12) both" : "cupIn 1.2s .2s cubic-bezier(.2,.9,.25,1.12) both" })}
                  style={{ "--dir": state.dir } as CSSProperties}
                >
                  <img src={resized(current.src, 900, 900)} alt={current.item?.title ?? ""} fetchPriority="high" className={coverImage} />
                </div>
              )}
            </div>

            {/* Stickers */}
            {stickers.map((s, i) => (
              <span
                key={i}
                aria-hidden
                className={css({
                  position: "absolute",
                  zIndex: "1",
                  pointerEvents: "none",
                  "[data-rich] &": {
                    transform: "translate(calc(var(--mx, 0) * var(--d) * 1px), calc(var(--my, 0) * var(--d) * 1px + var(--p, 0) * var(--d) * -6px))",
                    transition: "transform .5s cubic-bezier(.2,.7,.2,1)",
                  },
                })}
                style={{ ...s.at, "--d": s.depth } as CSSProperties}
              >
                <span className={css({ display: "block", animation: "stickerIn .8s cubic-bezier(.2,.9,.2,1.3) both" })} style={{ animationDelay: `${700 + i * 120}ms` }}>
                  <Sticker
                    kind={s.kind}
                    size={s.size}
                    className={css({ display: "block", w: "var(--s)", h: "var(--s)", animation: "bob var(--t) ease-in-out infinite", _motionOff: { animation: "none" }, filter: "drop-shadow(0 10px 14px rgba(0,0,0,.18))" })}
                    style={{ "--t": `${s.speed}s`, "--s": `clamp(${Math.round(s.size * 0.6)}px, ${s.size / 8}vw, ${s.size}px)`, rotate: `${s.tilt}deg` } as CSSProperties}
                  />
                </span>
              </span>
            ))}

            {/* Name, price and add */}
            {current?.item && (
              <div
                className={css({
                  position: "absolute",
                  zIndex: "2",
                  left: { base: "50%", lg: "-6%" },
                  bottom: { base: "-7%", lg: "6%" },
                  translate: { base: "-50% 0", lg: "0 0" },
                  display: "flex",
                  alignItems: "center",
                  gap: "4",
                  pl: "5",
                  pr: "2",
                  py: "2",
                  minW: "60",
                  maxW: "calc(100vw - 2.5rem)",
                  bg: "color-mix(in srgb, var(--colors-site-surface) 82%, transparent)",
                  backdropFilter: "blur(14px) saturate(1.4)",
                  rounded: "full",
                  boxShadow: "0 24px 50px -24px rgba(0,0,0,.45), inset 0 0 0 1px color-mix(in srgb, var(--colors-site-text) 8%, transparent)",
                  animation: "popIn .8s .5s cubic-bezier(.2,.9,.2,1.15) both",
                })}
              >
                <button
                  type="button"
                  onClick={() => current.item && current.categoryId && setDialog({ item: current.item, categoryId: current.categoryId })}
                  className={css({ textAlign: "left", flex: "1", minW: "0", cursor: "pointer", py: "1" })}
                >
                  <span className={css({ display: "block", fontSize: "11px", fontWeight: "700", letterSpacing: "0.16em", textTransform: "uppercase", color: "site.muted" })}>
                    {String(state.index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                  </span>
                  <span className={css({ display: "block", overflow: "hidden" })}>
                    <span key={state.turn} className={css(headingStyle, { display: "block", fontSize: { base: "lg", md: "xl" }, lineHeight: "1.2", whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden", animation: "maskUp .7s cubic-bezier(.2,.8,.2,1) both" })}>
                      {current.item.title}
                    </span>
                  </span>
                </button>
                <span key={`p${state.turn}`} className={css({ fontWeight: "800", fontSize: { base: "md", md: "lg" }, whiteSpace: "nowrap", animation: "maskUp .7s .08s cubic-bezier(.2,.8,.2,1) both" })}>
                  {formatPrice(current.item.price, store.currency)}
                </span>
                {ordering && current.item.available && (
                  <button
                    type="button"
                    onClick={quickAdd}
                    aria-label={`Add ${current.item.title}`}
                    className={css({
                      w: "12",
                      h: "12",
                      flexShrink: 0,
                      rounded: "full",
                      bg: "site.primary",
                      color: "site.onPrimary",
                      display: "grid",
                      placeItems: "center",
                      cursor: "pointer",
                      transition: "transform .35s cubic-bezier(.2,.9,.2,1.3)",
                      _hover: { transform: "rotate(90deg) scale(1.08)" },
                      _active: { transform: "scale(.9)" },
                      _focusVisible: { outline: "2px solid", outlineColor: "site.text", outlineOffset: "3px" },
                    })}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Browse the drinks */}
          {count > 1 && (
            <div className={css({ display: "flex", alignItems: "center", gap: "4", mt: { base: "16", lg: "8" } })}>
              <RoundArrow label="Previous drink" flip onClick={() => go(state.index - 1, -1)} />
              <div role="tablist" aria-label="Drinks" className={css({ display: "flex", gap: "2" })}>
                {picks.map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={i === state.index}
                    aria-label={p.item?.title ?? `Photo ${i + 1}`}
                    onClick={() => go(i, i > state.index ? 1 : -1)}
                    className={css({
                      position: "relative",
                      h: "2",
                      w: "2",
                      rounded: "full",
                      overflow: "hidden",
                      cursor: "pointer",
                      bg: "color-mix(in srgb, var(--colors-site-text) 18%, transparent)",
                      transition: "width .5s cubic-bezier(.2,.8,.2,1)",
                      "&[aria-selected=true]": { w: "10" },
                    })}
                  >
                    {i === state.index && (
                      <span
                        key={state.turn}
                        className={css({
                          position: "absolute",
                          inset: "0",
                          bg: "site.primary",
                          transformOrigin: "left",
                        })}
                        style={{ animationName: rich ? "fillX" : "none", animationDuration: `${DWELL}ms`, animationTimingFunction: "linear", animationFillMode: "both", animationPlayState: paused ? "paused" : "running" }}
                      />
                    )}
                  </button>
                ))}
              </div>
              <RoundArrow label="Next drink" onClick={() => go(state.index + 1, 1)} />
            </div>
          )}
        </div>
      </div>
      {dialog && <ItemDialog item={dialog.item} categoryId={dialog.categoryId} onClose={() => setDialog(null)} />}
    </section>
  );
}

/** A hand-drawn underline that draws itself under the last word. */
function Swoosh({ delay }: { delay: number }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 300 30"
      preserveAspectRatio="none"
      className={css({ position: "absolute", left: "-2%", right: "-2%", bottom: "-0.02em", w: "104%", h: "0.24em", overflow: "visible", color: "site.accent", zIndex: "-1" })}
    >
      <path
        d="M4 22C60 8 140 4 296 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="12"
        strokeLinecap="round"
        pathLength={1}
        className={css({ strokeDasharray: "1", strokeDashoffset: "1", animation: "draw .9s cubic-bezier(.6,0,.3,1) forwards", _motionOff: { animation: "none", strokeDashoffset: "0" } })}
        style={{ animationDelay: `${delay}ms` }}
      />
    </svg>
  );
}

function RoundArrow({ label, flip, onClick }: { label: string; flip?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={css({
        w: "12",
        h: "12",
        rounded: "full",
        display: "grid",
        placeItems: "center",
        cursor: "pointer",
        color: "site.text",
        boxShadow: "inset 0 0 0 1.5px var(--colors-site-border)",
        transition: "all .3s cubic-bezier(.2,.7,.2,1)",
        _hover: { bg: "site.text", color: "site.bg", boxShadow: "none" },
        _focusVisible: { outline: "2px solid", outlineColor: "site.primary", outlineOffset: "2px" },
      })}
    >
      <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden style={flip ? { transform: "scaleX(-1)" } : undefined}>
        <path d="M3 8h10m0 0L9 4m4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

const stickers: { kind: StickerKind; size: number; at: CSSProperties; depth: number; speed: number; tilt: number }[] = [
  { kind: "sparkle", size: 84, at: { top: "2%", left: "4%" }, depth: 22, speed: 5.2, tilt: -8 },
  { kind: "heart", size: 76, at: { top: "8%", right: "0%" }, depth: -18, speed: 6.4, tilt: 12 },
  { kind: "bolt", size: 70, at: { bottom: "22%", right: "-3%" }, depth: 28, speed: 4.6, tilt: 10 },
  { kind: "smile", size: 74, at: { bottom: "16%", left: "-2%" }, depth: -24, speed: 5.8, tilt: -10 },
  { kind: "drop", size: 52, at: { top: "44%", left: "-6%" }, depth: 14, speed: 4.2, tilt: 0 },
];

function repeatTo(text: string, min: number) {
  const unit = /[•·|]\s*$/.test(text) ? text : `${text.trim()} • `;
  return unit.repeat(Math.max(1, Math.ceil(min / unit.length)));
}

/** Up to five available drinks with photos, taken across categories; else the hero photos. */
function stagePicks(menu: SahlCategory[], section: SectionOf<"hero">): Pick[] {
  const queues = menu.map((c) => c.itemsData.filter((i) => i.available && i.img_url).map((item) => ({ src: item.img_url!, item, categoryId: c._id })));
  const picks: Pick[] = [];
  while (picks.length < 5 && queues.some((q) => q.length)) {
    for (const q of queues) {
      const next = q.shift();
      if (next && picks.length < 5) picks.push(next);
    }
  }
  if (picks.length >= 2) return picks;
  return [section.image, ...(section.slides ?? [])].filter(Boolean).map((src) => ({ src }));
}

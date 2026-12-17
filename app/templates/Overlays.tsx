import { useEffect, useRef, type ReactNode } from "react";
import { css } from "styled-system/css";
import { create } from "zustand";
import { sectionFor } from "~/lib/site/pages";
import type { SectionOf } from "~/lib/site/schema";
import { useSite } from "./context";
import { CloseIcon } from "./icons";
import { defaultReservation, ReservationForm } from "./Reservation";
import { Menu } from "./sections/Menu";
import { headingStyle } from "./ui";

type Overlay = "menu" | "reserve" | null;
export const useOverlay = create<{ open: Overlay; setOpen: (o: Overlay) => void }>((set) => ({ open: null, setOpen: (open) => set({ open }) }));

/**
 * One page mode: the full menu and the booking form open over the page
 * instead of on pages of their own. Built as plain fixed panels (not nested
 * dialogs) so the dish dialog and cart drawer can open on top of them.
 */
export function SiteOverlays() {
  const { open, setOpen } = useOverlay();
  const { site } = useSite();
  if (!open) return null;
  const menu = sectionFor(site, "menu");
  const section: SectionOf<"menu"> = menu ?? { id: "menu", type: "menu", visible: true, variant: "grid", eyebrow: "", heading: "Menu" };
  const reservation = site.reservation ?? defaultReservation;
  return open === "menu" ? (
    <Panel title={section.heading || "Menu"} onClose={() => setOpen(null)} full>
      <div style={{ ["--menu-sticky-top" as string]: "0px" }} className={css({ pt: "2" })}>
        <Menu section={{ ...section, eyebrow: "", heading: "" }} full />
      </div>
    </Panel>
  ) : (
    <Panel title={reservation.heading} onClose={() => setOpen(null)}>
      <p className={css({ color: "site.muted", mb: "6" })}>{reservation.text}</p>
      <ReservationForm />
    </Panel>
  );
}

function Panel({ title, onClose, full, children }: { title: string; onClose: () => void; full?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      // Let a dialog opened on top (a dish, the cart) close first.
      if (e.key === "Escape" && !document.querySelector("[data-scope=dialog][data-state=open]")) onClose();
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      prev?.focus?.();
    };
  }, [onClose]);

  return (
    <div className={css({ position: "fixed", inset: "0", zIndex: "35", display: "flex", alignItems: { base: "flex-end", md: full ? "stretch" : "center" }, justifyContent: "center" })}>
      <div aria-hidden onClick={onClose} className={css({ position: "absolute", inset: "0", bg: "rgba(0,0,0,.55)", animation: "fadeIn .25s ease", _motionOff: { animation: "none" } })} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={css({
          position: "relative",
          bg: "site.bg",
          color: "site.text",
          w: "full",
          display: "flex",
          flexDir: "column",
          outline: "none",
          boxShadow: "0 30px 80px -20px rgba(0,0,0,.5)",
          animation: { base: "sheetUp .35s cubic-bezier(.2,.8,.2,1)", md: "popIn .3s cubic-bezier(.2,.8,.2,1)" },
          _motionOff: { animation: "none" },
        })}
        style={full ? { height: "100dvh" } : { maxWidth: 640, maxHeight: "92dvh", borderRadius: "min(var(--radii-site), 24px)" }}
      >
        <div className={css({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "4", px: { base: "5", md: "8" }, h: "16", flexShrink: 0, borderBottomWidth: "1px", borderColor: "site.border" })}>
          <h2 className={css(headingStyle, { fontSize: { base: "2xl", md: "3xl" }, truncate: true })}>{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className={css({ display: "grid", placeItems: "center", w: "11", h: "11", rounded: "full", flexShrink: 0, bg: "site.surface", boxShadow: "inset 0 0 0 1px var(--colors-site-border)", cursor: "pointer", _hover: { bg: "site.border" } })}>
            <CloseIcon size={18} />
          </button>
        </div>
        <div className={css({ overflowY: "auto", overscrollBehavior: "contain", flex: "1" })}>
          {full ? children : <div className={css({ p: { base: "5", md: "8" }, pb: { base: "max(1.5rem, env(safe-area-inset-bottom))", md: "8" } })}>{children}</div>}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { css } from "styled-system/css";
import { getSahlClient } from "~/lib/sahl/client";
import { liveDraftKey, PREVIEW_MESSAGE } from "~/lib/site/preview";
import { siteSchema, type SiteConfig } from "~/lib/site/schema";
import { SiteRenderer } from "~/templates/SiteRenderer";
import { useSchemeChoice } from "~/templates/theme";
import { isOptionalPage, type PageId } from "~/lib/site/pages";
import type { Route } from "./+types/builder-frame";

/**
 * The builder's live preview, shown inside an iframe so it can be viewed at
 * desktop, tablet and mobile widths. The builder sends the draft config with
 * postMessage on every edit, and which section is being edited, so the
 * preview can scroll to it. Pointing at a section shows an "Edit" chip that
 * tells the builder to open that section.
 */
export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const orderingURL = new URL(request.url).searchParams.get("store") ?? "brew-lab";
  const sahl = getSahlClient();
  const store = await sahl.getStore(orderingURL);
  return { store, menu: await sahl.getMenu(store.storeId) };
}

export function meta() {
  return [{ title: "Preview" }, { name: "robots", content: "noindex" }];
}

const names: Record<string, string> = {
  hero: "Hero",
  highlights: "Highlights",
  marquee: "Moving text",
  offers: "Offers",
  menu: "Menu",
  about: "About",
  gallery: "Gallery",
  testimonials: "Reviews",
  cta: "Call to action",
  contact: "Contact",
};

export default function BuilderFrame({ loaderData }: Route.ComponentProps) {
  const [site, setSite] = useState<SiteConfig | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [page, setPage] = useState<PageId>("home");
  const [hover, setHover] = useState<{ id: string; type: string; top: number } | null>(null);
  const siteRef = useRef(site);
  siteRef.current = site;

  useEffect(() => {
    function onMessage(e: MessageEvent) {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type === PREVIEW_MESSAGE) {
        const parsed = siteSchema.safeParse(e.data.site);
        if (parsed.success) setSite(parsed.data);
      } else if (e.data?.type === `${PREVIEW_MESSAGE}-page` && typeof e.data.page === "string") {
        const p = e.data.page as string;
        if (p === "home" || p === "menu" || isOptionalPage(p)) {
          setPage(p as PageId);
          window.scrollTo({ top: 0 });
        }
      } else if (e.data?.type === `${PREVIEW_MESSAGE}-scheme` && (e.data.scheme === "light" || e.data.scheme === "dark")) {
        useSchemeChoice.setState({ choice: e.data.scheme });
      } else if (e.data?.type === `${PREVIEW_MESSAGE}-focus`) {
        setFocus(typeof e.data.id === "string" ? e.data.id : null);
      }
    }
    // Opened in its own tab (?draft=<template>): read the builder's live copy and follow its changes.
    const draft = new URLSearchParams(window.location.search).get("draft");
    if (window.parent === window && draft) {
      const load = (raw: string | null) => {
        if (!raw) return;
        try {
          const parsed = siteSchema.safeParse(JSON.parse(raw));
          if (parsed.success) setSite(parsed.data);
        } catch {
          // ignore a half-written value
        }
      };
      load(localStorage.getItem(liveDraftKey(draft)));
      const onStorage = (e: StorageEvent) => e.key === liveDraftKey(draft) && load(e.newValue);
      window.addEventListener("storage", onStorage);
      return () => window.removeEventListener("storage", onStorage);
    }
    window.addEventListener("message", onMessage);
    // Tell the builder we are ready for the draft.
    window.parent.postMessage({ type: `${PREVIEW_MESSAGE}-ready` }, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // Scroll to the section being edited once it is on the page.
  useEffect(() => {
    if (!focus || !site) return;
    const el = document.querySelector<HTMLElement>(`[data-section="${CSS.escape(focus)}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [focus, site === null]); // eslint-disable-line react-hooks/exhaustive-deps

  // Edit chip that follows the pointer from section to section (only inside the builder).
  useEffect(() => {
    if (window.parent === window) return;
    function onMove(e: PointerEvent) {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-section]");
      if (!el) return;
      const id = el.dataset.section!;
      const type = siteRef.current?.sections.find((s) => s.id === id)?.type ?? "";
      const top = Math.max(el.getBoundingClientRect().top + window.scrollY, window.scrollY) + 12;
      const chipTop = Math.max(top, 84);
      setHover((h) => (h?.id === id && Math.abs(h.top - Math.max(top, 84)) < 2 ? h : { id, type, top: chipTop }));
    }
    document.addEventListener("pointermove", onMove);
    return () => document.removeEventListener("pointermove", onMove);
  }, []);

  if (!site) return null;
  return (
    <>
      <style>{`[data-section]{scroll-margin-top:64px}`}</style>
      {focus && <style>{`[data-section="${focus.replace(/"/g, "")}"]{outline:2px solid #00ba6a;outline-offset:-2px}`}</style>}
      <SiteRenderer
        data={{ site, store: loaderData.store, menu: loaderData.menu, preview: true }}
        page={page}
        onPageLink={(p) => {
          setPage(p);
          window.scrollTo({ top: 0 });
          if (window.parent !== window) window.parent.postMessage({ type: `${PREVIEW_MESSAGE}-navigate`, page: p }, window.location.origin);
        }}
      />
      {hover && (
        <button
          type="button"
          onClick={() => window.parent.postMessage({ type: `${PREVIEW_MESSAGE}-select`, id: hover.id }, window.location.origin)}
          className={css({ position: "absolute", right: "3", zIndex: 60, display: "inline-flex", alignItems: "center", gap: "1.5", px: "3", h: "8", rounded: "full", bg: "#101914", color: "white", fontFamily: "'Geist', system-ui, sans-serif", fontSize: "12px", fontWeight: "600", boxShadow: "0 4px 14px rgba(16,25,20,.3)", cursor: "pointer", _hover: { bg: "#057a47" } })}
          style={{ top: hover.top }}
        >
          Edit {names[hover.type] ?? "section"}
        </button>
      )}
    </>
  );
}

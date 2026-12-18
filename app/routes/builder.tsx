import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, redirect } from "react-router";
import { SiteFonts } from "~/templates/SiteRenderer";
import { css, cx } from "styled-system/css";
import { SahlLogo } from "~/components/SahlLogo";
import { DeviceFrame, DeviceSwitch, type Device } from "~/components/DeviceFrame";
import { BrandPanel } from "~/features/builder/BrandPanel";
import { IconBrand, IconChevronLeft, IconExternal, IconPages, IconPalette, IconRedo, IconSections, IconUndo } from "~/features/builder/icons";
import { PagesPanel } from "~/features/builder/PagesPanel";
import { pageInfo, pageLabel, siteMode, sitePages, type PageId } from "~/lib/site/pages";
import { SectionEditor } from "~/features/builder/SectionEditor";
import { SectionList } from "~/features/builder/SectionList";
import { sectionLabels } from "~/features/builder/sections";
import { iconBtn, primaryButton, smallButton } from "~/features/builder/styles";
import { ThemePanel } from "~/features/builder/ThemePanel";
import { PublishWizard } from "~/features/publish/PublishWizard";
import { ConfirmDialog } from "~/features/builder/ConfirmDialog";
import { clearDraft, loadDraft, saveDraft } from "~/lib/site/drafts";
import { getAccountStore, getBuilderStore } from "~/lib/publish/account";
import type { PublishRecord } from "~/lib/publish/types";
import { useHistory } from "~/features/builder/useHistory";
import { liveDraftKey, PREVIEW_MESSAGE } from "~/lib/site/preview";
import { siteSchema, type Section, type SiteConfig, type Theme } from "~/lib/site/schema";
import { createSiteFromTemplate, getTemplate, templates } from "~/lib/site/templates";
import type { Route } from "./+types/builder";

/** The last publish of each draft, so the builder can show "Live" and "Publish changes". */
const publishKey = (templateId: string) => `sahl-builder-published-v1:${templateId}`;

export function meta({ loaderData }: Route.MetaArgs) {
  return [{ title: loaderData ? `Builder | ${loaderData.template.name}` : "Website builder" }, { name: "robots", content: "noindex" }];
}

/** The builder edits one template, chosen on the templates page (?template=). */
export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const id = new URL(request.url).searchParams.get("template") ?? templates[0]!.id;
  const template = getTemplate(id);
  if (!template) throw redirect("/");
  // The store comes from the Sahl login the builder is opened with, so the restaurant is never asked for it.
  const store = getBuilderStore(template.demo);
  return {
    template: { id: template.id, name: template.name, demo: template.demo },
    account: await getAccountStore(store),
    initial: createSiteFromTemplate(template.id, { id: "draft", slug: "my-restaurant", orderingURL: store }),
  };
}

/** JSON with object keys sorted, so two equal configs give the same text whatever their key order. */
function sortedJSON(value: unknown): string {
  return JSON.stringify(value, (_k, v: unknown) =>
    v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) : v,
  );
}

type Panel = "sections" | "pages" | "theme" | "brand";
const panels: { id: Panel; label: string; icon: typeof IconSections }[] = [
  { id: "sections", label: "Sections", icon: IconSections },
  { id: "pages", label: "Pages", icon: IconPages },
  { id: "theme", label: "Design", icon: IconPalette },
  { id: "brand", label: "Brand & SEO", icon: IconBrand },
];

const font = "'Geist', system-ui, sans-serif";

export default function Builder({ loaderData }: Route.ComponentProps) {
  const { template } = loaderData;
  const history = useHistory<SiteConfig>(loaderData.initial);
  const site = history.value;
  const [savedSite, setSavedSite] = useState<SiteConfig | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [device, setDevice] = useState<Device>("desktop");
  const [panel, setPanel] = useState<Panel>("sections");
  const [editing, setEditing] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [previewPage, setPreviewPage] = useState<PageId>("home");
  const [previewScheme, setPreviewScheme] = useState<"light" | "dark">("light");
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [publishOpen, setPublishOpen] = useState(false);
  const [lastPublish, setLastPublish] = useState<PublishRecord | null>(null);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(publishKey(template.id));
      setLastPublish(raw ? (JSON.parse(raw) as PublishRecord) : null);
    } catch {
      setLastPublish(null);
    }
  }, [template.id]);

  // Start from the saved draft for this template, if there is one. A broken or old draft is ignored; the template default is used.
  useEffect(() => {
    const draft = loadDraft(template.id);
    // Always the signed-in store, even if the draft was saved with another.
    const start = draft ? { ...draft, orderingURL: loaderData.account.orderingURL } : loaderData.initial;
    history.reset(start);
    setSavedSite(start);
    setEditing(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaderData.initial, template.id]);

  const post = useCallback((message: object) => frameRef.current?.contentWindow?.postMessage(message, window.location.origin), []);

  // Send every change to the preview, and the current draft when the preview loads.
  const siteRef = useRef(site);
  siteRef.current = site;
  const editingRef = useRef(editing);
  editingRef.current = editing;
  const previewPageRef = useRef(previewPage);
  previewPageRef.current = previewPage;
  const schemeRef = useRef(previewScheme);
  schemeRef.current = previewScheme;
  useEffect(() => post({ type: PREVIEW_MESSAGE, site }), [site, post]);
  // Keep a copy for the full-page preview tab, which listens for changes.
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(liveDraftKey(template.id), JSON.stringify(site));
      } catch {
        // Storage full (large uploads): the preview tab just stops updating.
      }
    }, 300);
    return () => clearTimeout(t);
  }, [site, template.id]);
  useEffect(() => {
    function onMessage(e: MessageEvent) {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type === `${PREVIEW_MESSAGE}-ready`) {
        post({ type: PREVIEW_MESSAGE, site: siteRef.current });
        post({ type: `${PREVIEW_MESSAGE}-page`, page: previewPageRef.current });
        post({ type: `${PREVIEW_MESSAGE}-scheme`, scheme: schemeRef.current });
        if (editingRef.current) post({ type: `${PREVIEW_MESSAGE}-focus`, id: editingRef.current });
      }
      if (e.data?.type === `${PREVIEW_MESSAGE}-navigate` && typeof e.data.page === "string") setPreviewPage(e.data.page as PageId);
      if (e.data?.type === `${PREVIEW_MESSAGE}-select` && typeof e.data.id === "string") {
        setPanel("sections");
        setEditing(e.data.id);
        setMobileView("edit");
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [post]);

  // Pages that exist right now; the preview falls back to home when its page goes away.
  const pages: PageId[] = useMemo(() => (siteMode(site) === "multi" ? ["home", ...sitePages(site)] : ["home"]), [site]);
  const shownPage: PageId = pages.includes(previewPage) ? previewPage : "home";
  useEffect(() => post({ type: `${PREVIEW_MESSAGE}-page`, page: shownPage }), [shownPage, post]);

  // Light or dark in the preview, for sites that offer both. A single-set site shows its set.
  const appearance = site.theme.appearance ?? "light";
  const shownScheme = appearance === "both" ? previewScheme : appearance;
  useEffect(() => post({ type: `${PREVIEW_MESSAGE}-scheme`, scheme: shownScheme }), [shownScheme, post]);

  // Scroll the preview to the section being edited.
  useEffect(() => {
    post({ type: `${PREVIEW_MESSAGE}-focus`, id: editing });
  }, [editing, post]);

  const validation = useMemo(() => siteSchema.safeParse(site), [site]);
  const dirty = savedSite !== null && JSON.stringify(savedSite) !== JSON.stringify(site);

  const update = useCallback((patch: Partial<SiteConfig>) => history.set((s) => ({ ...s, ...patch })), [history]);
  const updateTheme = useCallback((patch: Partial<Theme>) => history.set((s) => ({ ...s, theme: { ...s.theme, ...patch } })), [history]);
  const updateSection = useCallback(
    (id: string, patch: Partial<Section>) => history.set((s) => ({ ...s, sections: s.sections.map((x) => (x.id === id ? ({ ...x, ...patch } as Section) : x)) })),
    [history],
  );

  /** Saves the draft on this device. Only a valid draft is saved, so a reload never opens a broken one. */
  function save() {
    if (!validation.success || savedSite === null) return;
    const ok = saveDraft(template.id, site);
    setSaveFailed(!ok);
    if (ok) setSavedSite(site);
  }
  function resetToTemplate() {
    clearDraft(template.id);
    history.reset(loaderData.initial);
    setSavedSite(loaderData.initial);
    setSaveFailed(false);
    setEditing(null);
    setResetOpen(false);
  }

  // Autosave: every change is saved on this device shortly after you stop editing.
  useEffect(() => {
    if (!dirty || !validation.success) return;
    const t = setTimeout(() => saveRef.current(), 600);
    return () => clearTimeout(t);
  }, [site, dirty, validation.success]);

  // Keyboard: Cmd/Ctrl+Z undo, Shift+Cmd/Ctrl+Z or Ctrl+Y redo, Cmd/Ctrl+S save.
  const saveRef = useRef(save);
  saveRef.current = save;
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!(e.metaKey || e.ctrlKey)) return;
      const k = e.key.toLowerCase();
      const inField = e.target instanceof HTMLElement && e.target.closest("input, textarea");
      if (k === "s") {
        e.preventDefault();
        saveRef.current();
      } else if (!inField && k === "z") {
        e.preventDefault();
        if (e.shiftKey) history.redo();
        else history.undo();
      } else if (!inField && k === "y") {
        e.preventDefault();
        history.redo();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [history]);

  // Leaving or reloading: save what's pending now, and warn only if it can't be saved.
  useEffect(() => {
    if (!dirty) return;
    const onBefore = (e: BeforeUnloadEvent) => {
      saveRef.current();
      if (!validation.success || saveFailed) e.preventDefault();
    };
    const onHide = () => saveRef.current();
    window.addEventListener("beforeunload", onBefore);
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener("beforeunload", onBefore);
      window.removeEventListener("pagehide", onHide);
    };
  }, [dirty, validation.success, saveFailed]);

  // Published and unchanged since? The site id and publish details are filled in by publishing, so they don't count.
  // Compared with sorted keys: a draft reloaded from storage can list its fields in another order.
  const publishedNow = useMemo(() => {
    if (!lastPublish) return false;
    try {
      return sortedJSON(JSON.parse(lastPublish.snapshot)) === sortedJSON({ ...site, id: lastPublish.siteId });
    } catch {
      return false;
    }
  }, [lastPublish, site]);

  const editingSection = editing ? site.sections.find((s) => s.id === editing) : undefined;
  const status = !validation.success ? "Fix the highlighted issue to save" : saveFailed ? "Couldn't save: this browser's storage is full" : dirty ? "Saving…" : "Saved on this device";
  const statusBad = !validation.success || saveFailed;

  return (
    <div className={css({ display: "flex", flexDir: "column", h: "100dvh", bg: "sahl.bg", color: "sahl.fg", overflow: "hidden" })} style={{ fontFamily: font }}>
      <SiteFonts families={["Geist"]} />
      {/* Top bar */}
      <header className={css({ display: "flex", alignItems: "center", gap: { base: "2", md: "4" }, h: "14", px: { base: "2", md: "4" }, bg: "white", borderBottomWidth: "1px", borderColor: "gray.200", flexShrink: 0 })}>
        <Link to="/" className={cx(smallButton, css({ boxShadow: "none", px: "2", gap: "2.5" }))} aria-label="Sahl Website Builder, all templates">
          <SahlLogo title="" className={css({ h: "5", w: "auto", color: "sahl.fg", hideBelow: "sm" })} />
          <IconChevronLeft size={16} />
          <span className={css({ hideBelow: "md" })}>Templates</span>
        </Link>
        <div className={css({ minW: "0", flex: { base: "1", lg: "0 0 auto" } })}>
          <p className={css({ fontSize: "14px", fontWeight: "700", truncate: true })}>{site.name || "Untitled"}</p>
          <p className={css({ fontSize: "12px", color: "gray.500", display: "flex", alignItems: "center", gap: "1.5" })}>
            <span aria-hidden className={cx(css({ w: "1.5", h: "1.5", rounded: "full" }), statusBad ? css({ bg: "red.500" }) : dirty ? css({ bg: "amber.500" }) : css({ bg: "green.500" }))} />
            <span className={css({ truncate: true })} role="status">
              {template.name} · {status}
            </span>
          </p>
        </div>
        <div className={css({ flex: "1", display: { base: "none", lg: "flex" }, justifyContent: "center" })}>
          <DeviceSwitch value={device} onChange={setDevice} />
        </div>
        <div className={css({ display: "flex", alignItems: "center", gap: "1" })}>
          <button type="button" className={iconBtn} onClick={history.undo} disabled={!history.canUndo} aria-label="Undo" title="Undo (Ctrl/⌘ Z)">
            <IconUndo size={17} />
          </button>
          <button type="button" className={iconBtn} onClick={history.redo} disabled={!history.canRedo} aria-label="Redo" title="Redo (Ctrl/⌘ Shift Z)">
            <IconRedo size={17} />
          </button>
        </div>
        <a href={`/builder/frame?store=${encodeURIComponent(site.orderingURL)}&draft=${template.id}`} target="_blank" rel="noreferrer" className={cx(smallButton, css({ hideBelow: "md" }))} title="Open your draft as a full page in a new tab. It updates as you edit.">
          Preview <IconExternal size={14} />
        </a>
        <button type="button" className={cx(smallButton, css({ hideBelow: "sm", whiteSpace: "nowrap" }))} onClick={() => setResetOpen(true)} aria-label="Reset to template" title="Reset to template: discard your edits and start again from the template's defaults">
          Reset
        </button>
        {lastPublish && (
          <a href={lastPublish.path} target="_blank" rel="noreferrer" className={cx(smallButton, css({ hideBelow: "xl", boxShadow: "none", color: "sahl.ink" }))} title={`Live at ${lastPublish.address}, version ${lastPublish.version}`}>
            <span aria-hidden className={css({ w: "2", h: "2", rounded: "full", bg: "sahl.brand" })} /> Live
          </a>
        )}
        <button type="button" className={primaryButton} onClick={() => setPublishOpen(true)} disabled={!validation.success} title={!validation.success ? "Fix the highlighted issue first" : undefined}>
          {!lastPublish ? "Publish" : publishedNow ? "Published" : "Publish changes"}
        </button>
      </header>

      {/* Mobile edit / preview toggle */}
      <div className={css({ hideFrom: "lg", display: "flex", p: "2", gap: "1", bg: "white", borderBottomWidth: "1px", borderColor: "gray.200" })} role="tablist" aria-label="View">
        {(["edit", "preview"] as const).map((v) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={mobileView === v}
            onClick={() => setMobileView(v)}
            className={cx(css({ flex: "1", h: "9", rounded: "lg", fontSize: "14px", fontWeight: "600", cursor: "pointer" }), mobileView === v ? css({ bg: "gray.900", color: "white" }) : css({ color: "gray.600" }))}
          >
            {v === "edit" ? "Edit" : "Preview"}
          </button>
        ))}
      </div>

      <div className={css({ flex: "1", minH: "0", display: "flex" })}>
        {/* Icon rail */}
        <nav aria-label="Builder panels" className={cx(css({ w: "76px", flexShrink: 0, bg: "white", borderRightWidth: "1px", borderColor: "gray.200", flexDir: "column", alignItems: "center", gap: "1", py: "3" }), mobileView === "edit" ? css({ display: "flex" }) : css({ display: { base: "none", lg: "flex" } }))}>
          {panels.map((p) => {
            const on = panel === p.id;
            const Icon = p.icon;
            return (
              <button
                key={p.id}
                type="button"
                aria-current={on ? "page" : undefined}
                onClick={() => {
                  setPanel(p.id);
                  if (p.id !== "sections") setEditing(null);
                }}
                className={cx(css({ display: "flex", flexDir: "column", alignItems: "center", gap: "1", w: "64px", py: "2", rounded: "xl", fontSize: "11px", fontWeight: "600", cursor: "pointer", transition: "all .15s", textAlign: "center", lineHeight: "1.2" }), on ? css({ bg: "sahl.soft", color: "sahl.ink" }) : css({ color: "gray.500", _hover: { bg: "gray.50", color: "gray.900" } }))}
              >
                <Icon size={20} />
                {p.label}
              </button>
            );
          })}
          <button type="button" onClick={() => setResetOpen(true)} aria-label="Reset to template" title="Reset to template" className={css({ mt: "auto", fontSize: "11px", color: "gray.400", cursor: "pointer", px: "2", textAlign: "center", _hover: { color: "red.600" } })}>
            Reset
          </button>
        </nav>

        {/* Editing panel */}
        <aside aria-label="Editor" className={cx(css({ flex: { base: "1", lg: "none" }, minW: "0", w: { lg: "380px", xl: "400px" }, flexShrink: 0, bg: "white", borderRightWidth: "1px", borderColor: "gray.200", overflowY: "auto", overscrollBehavior: "contain" }), mobileView === "edit" ? css({ display: "block" }) : css({ display: { base: "none", lg: "block" } }))}>
          <div className={css({ position: "sticky", top: "0", zIndex: 2, bg: "white/95", backdropFilter: "blur(8px)", px: "5", h: "14", display: "flex", alignItems: "center", gap: "2", borderBottomWidth: "1px", borderColor: "gray.100" })}>
            {editingSection ? (
              <>
                <button type="button" className={iconBtn} onClick={() => setEditing(null)} aria-label="Back to sections">
                  <IconChevronLeft size={18} />
                </button>
                <div className={css({ minW: "0" })}>
                  <h2 className={css({ fontSize: "15px", fontWeight: "700", truncate: true })}>{sectionLabels[editingSection.type].name}</h2>
                  <p className={css({ fontSize: "12px", color: "gray.500", truncate: true })}>{sectionLabels[editingSection.type].about}</p>
                </div>
                {editingSection.type !== "hero" && editingSection.type !== "menu" && (
                  <button
                    type="button"
                    className={cx(smallButton, css({ ml: "auto", color: "red.600", boxShadow: "none", _hover: { bg: "red.50" } }))}
                    onClick={() => {
                      if (!window.confirm(`Remove the ${sectionLabels[editingSection.type].name} section?`)) return;
                      update({ sections: site.sections.filter((s) => s.id !== editingSection.id) });
                      setEditing(null);
                    }}
                  >
                    Remove
                  </button>
                )}
              </>
            ) : (
              <h2 className={css({ fontSize: "15px", fontWeight: "700" })}>{panels.find((p) => p.id === panel)!.label}</h2>
            )}
          </div>

          {!validation.success && (
            <div role="alert" className={css({ m: "4", mb: "0", p: "3", rounded: "lg", bg: "red.50", color: "red.800", fontSize: "13px" })}>
              {validation.error.issues.slice(0, 3).map((i) => (
                <p key={i.path.join(".")}>{i.message}</p>
              ))}
            </div>
          )}

          {panel === "sections" &&
            (editingSection ? (
              <SectionEditor key={editingSection.id} section={editingSection} update={(patch) => updateSection(editingSection.id, patch)} />
            ) : (
              <SectionList sections={site.sections} templateId={site.templateId} onChange={(sections) => update({ sections })} onEdit={setEditing} />
            ))}
          {panel === "pages" && (
            <PagesPanel
              site={site}
              update={update}
              previewPage={shownPage}
              onPreviewPage={(p) => {
                setPreviewPage(p);
                setMobileView((v) => (p === shownPage ? v : "preview"));
              }}
              editSection={(id) => {
                setPanel("sections");
                setEditing(id);
              }}
            />
          )}
          {panel === "theme" && <ThemePanel site={site} updateTheme={updateTheme} update={update} scheme={shownScheme} onScheme={setPreviewScheme} />}
          {panel === "brand" && <BrandPanel site={site} update={update} />}
        </aside>

        {/* Live preview */}
        <section aria-label="Live preview" className={cx(css({ flex: "1", minW: "0", flexDir: "column", gap: "3", p: { base: "2", lg: "5" } }), mobileView === "preview" ? css({ display: "flex" }) : css({ display: { base: "none", lg: "flex" } }))}>
          <div className={css({ hideFrom: "lg", display: "flex", justifyContent: "center" })}>
            <DeviceSwitch value={device} onChange={setDevice} />
          </div>
          {(pages.length > 1 || appearance === "both") && (
          <div className={css({ display: "flex", alignItems: "center", justifyContent: "center", gap: "2", minW: "0", flexShrink: 0 })}>
          {pages.length > 1 && (
            <div role="tablist" aria-label="Page shown in the preview" className={css({ display: "flex", gap: "1", overflowX: "auto", minW: "0", p: "1", bg: "white", rounded: "full", boxShadow: "0 0 0 1px token(colors.gray.200)", scrollbarWidth: "none", flexShrink: 0 })}>
              {pages.map((p) => (
                <button
                  key={p}
                  type="button"
                  role="tab"
                  aria-selected={shownPage === p}
                  onClick={() => setPreviewPage(p)}
                  className={cx(css({ px: "3", h: "7", rounded: "full", fontSize: "12px", fontWeight: "600", whiteSpace: "nowrap", cursor: "pointer", transition: "all .15s" }), shownPage === p ? css({ bg: "#101914", color: "white" }) : css({ color: "gray.600", _hover: { bg: "gray.100", color: "gray.900" } }))}
                >
                  {pageLabel(site, p)}
                </button>
              ))}
            </div>
          )}
          {appearance === "both" && (
            <div role="radiogroup" aria-label="Colours shown in the preview" className={css({ display: "flex", gap: "1", p: "1", bg: "white", rounded: "full", boxShadow: "0 0 0 1px token(colors.gray.200)", flexShrink: 0 })}>
              {(["light", "dark"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={shownScheme === v}
                  onClick={() => setPreviewScheme(v)}
                  className={cx(css({ px: "3", h: "7", rounded: "full", fontSize: "12px", fontWeight: "600", cursor: "pointer", textTransform: "capitalize" }), shownScheme === v ? css({ bg: "#101914", color: "white" }) : css({ color: "gray.600", _hover: { bg: "gray.100" } }))}
                >
                  {v}
                </button>
              ))}
            </div>
          )}
          </div>
          )}
          <div className={css({ flex: "1", minH: "0" })}>
            <DeviceFrame ref={frameRef} src={`/builder/frame?store=${encodeURIComponent(site.orderingURL)}`} device={device} title="Live preview" />
          </div>
          <p className={css({ fontSize: "12px", color: "gray.500", textAlign: "center", hideBelow: "lg" })}>Test mode: this is your Sahl menu, and orders from the preview are never sent to the kitchen. Point at a section in the preview and press Edit to jump to it.</p>
        </section>
      </div>
      {resetOpen && (
        <ConfirmDialog title={`Reset to the ${template.name} template?`} confirmLabel="Reset draft" danger onConfirm={resetToTemplate} onCancel={() => setResetOpen(false)}>
          <p>This discards all your edits to this draft (sections, design, brand, pages and publish settings) and brings back the template's defaults. It can't be undone.</p>
          {lastPublish ? <p>Your published site at {lastPublish.address} stays live and is not changed.</p> : null}
        </ConfirmDialog>
      )}
      {publishOpen && (
        <PublishWizard
          site={site}
          account={loaderData.account}
          update={update}
          templateName={template.name}
          lastPublish={lastPublish}
          onClose={() => setPublishOpen(false)}
          onPublished={(r, published) => {
            const record: PublishRecord = { siteId: r.siteId, version: r.version, address: r.address, path: r.path, publishedAt: r.publishedAt, snapshot: JSON.stringify({ ...published, id: r.siteId }) };
            localStorage.setItem(publishKey(template.id), JSON.stringify(record));
            setLastPublish(record);
            // Publishing also saves the draft, so its settings are kept.
            save();
          }}
        />
      )}
    </div>
  );
}

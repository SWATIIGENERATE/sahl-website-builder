import type { ReactNode } from "react";
import { css, cx } from "styled-system/css";
import type { Section, SiteConfig } from "~/lib/site/schema";
import { canReserve, isPageOn, requestDestination, orderingOn, optionalPages, pageHasContent, pageInfo, sectionFor, siteMode, type OptionalPage, type PageId } from "~/lib/site/pages";
import { defaultReservation } from "~/templates/Reservation";
import { LayoutPicker, Segmented, SelectField, TextField } from "./fields";
import { IconChevronRight, IconLock } from "./icons";
import { sectionFromTemplate } from "./addSection";
import { group, hint, sectionTitle } from "./styles";

const S = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 160 100" width="100%" height="100%" fill="currentColor" aria-hidden>
    {children}
  </svg>
);
const modeSketches = {
  single: (
    <S>
      <rect x="44" y="8" width="72" height="92" rx="4" opacity=".12" />
      <rect x="50" y="14" width="60" height="22" rx="2" opacity=".55" />
      <rect x="50" y="40" width="60" height="5" rx="2" opacity=".35" />
      <rect x="50" y="49" width="60" height="5" rx="2" opacity=".35" />
      <rect x="50" y="58" width="28" height="16" rx="2" opacity=".35" />
      <rect x="82" y="58" width="28" height="16" rx="2" opacity=".35" />
      <rect x="50" y="78" width="60" height="16" rx="2" opacity=".25" />
    </S>
  ),
  multi: (
    <S>
      <rect x="18" y="22" width="44" height="62" rx="4" opacity=".12" />
      <rect x="58" y="16" width="44" height="62" rx="4" opacity=".2" />
      <rect x="98" y="10" width="44" height="62" rx="4" opacity=".3" />
      <rect x="103" y="15" width="34" height="14" rx="2" opacity=".6" />
      <rect x="103" y="33" width="34" height="4" rx="2" opacity=".4" />
      <rect x="103" y="40" width="24" height="4" rx="2" opacity=".4" />
      <rect x="103" y="50" width="34" height="16" rx="2" opacity=".4" />
    </S>
  ),
};

/**
 * One page or multi page, and which pages the site has. This panel only
 * decides which pages exist: in multi page mode a switch turns a page on or
 * off and the navigation follows. What shows on the home page is decided in
 * Sections (the eye on each section), never here.
 */
export function PagesPanel({
  site,
  update,
  editSection,
  previewPage,
  onPreviewPage,
}: {
  site: SiteConfig;
  update: (p: Partial<SiteConfig>) => void;
  editSection: (id: string) => void;
  previewPage: PageId;
  onPreviewPage: (p: PageId) => void;
}) {
  const mode = siteMode(site);
  const reservation: NonNullable<SiteConfig["reservation"]> = site.reservation ?? defaultReservation;
  const contactSection = sectionFor(site, "contact");

  /** The section behind a page, created (hidden) if the site does not have one yet. */
  function ensureSection(id: OptionalPage, visible: boolean): { sections: Section[]; section: Section } {
    const type = pageInfo[id].section!;
    const existing = sectionFor(site, type);
    if (existing) return { sections: site.sections, section: existing };
    const section = { ...sectionFromTemplate(site.templateId, type), visible } as Section;
    const at = site.sections.findIndex((s) => s.type === "contact");
    const sections = [...site.sections];
    sections.splice(at === -1 ? sections.length : at, 0, section);
    return { sections, section };
  }

  function isOn(id: OptionalPage): boolean {
    return isPageOn(site, id);
  }

  function toggle(id: OptionalPage, on: boolean) {
    const patch: Partial<SiteConfig> = { layout: { ...site.layout, pages: { ...site.layout.pages, [id]: on } } };
    // A new page gets its content from the template, kept off the home page until the owner shows it in Sections.
    if (on && id !== "reserve" && !sectionFor(site, pageInfo[id].section!)) patch.sections = ensureSection(id, false).sections;
    update(patch);
    if (!on && previewPage === id) onPreviewPage("home");
  }

  function edit(id: OptionalPage) {
    const { sections, section } = ensureSection(id, false);
    if (sections !== site.sections) update({ sections });
    editSection(section.id);
  }

  return (
    <>
      <div className={group}>
        <LayoutPicker
          label="Site type"
          value={mode}
          options={[
            { value: "single", label: "One page", sketch: modeSketches.single },
            { value: "multi", label: "Multi page", sketch: modeSketches.multi },
          ]}
          onChange={(m) => {
            update({ layout: { ...site.layout, mode: m } });
            if (m === "single") onPreviewPage("home");
          }}
        />
        <p className={hint}>
          {mode === "single"
            ? "Everything sits on one scrolling page. The full menu and table booking open on top of it, so guests never leave the page."
            : "Each area gets its own page and a link in the navigation. The home page keeps the sections you choose in Sections."}
        </p>
      </div>

      <div className={group}>
        <p className={sectionTitle}>Online ordering</p>
        <div className={css({ display: "flex", alignItems: "flex-start", gap: "3" })}>
          <div className={css({ flex: "1" })}>
            <p className={css({ fontSize: "14px", fontWeight: "600" })}>Take orders on the website</p>
            <p className={css({ fontSize: "12px", color: "gray.500", mt: "0.5", lineHeight: "1.45" })}>
              {orderingOn(site)
                ? "Guests add dishes to a cart and order for pickup or delivery."
                : "Showcase only: the menu shows dishes and prices, with a Call button instead of the cart. No orders can be placed."}
            </p>
          </div>
          <Switch label="Online ordering" checked={orderingOn(site)} onChange={(enabled) => update({ ordering: { ...site.ordering, enabled } })} />
        </div>
      </div>

      <div className={group}>
        <p className={sectionTitle}>Pages</p>
        <ul className={css({ display: "flex", flexDir: "column", mx: "-2" })}>
          <PageRow title="Home" about={mode === "single" ? "Every section, in the order you set in Sections" : "Your sections, in the order you set in Sections"} locked previewing={previewPage === "home"} onPreview={() => onPreviewPage("home")} />
          <PageRow
            title="Full menu"
            about={mode === "single" ? "Opens over the page from any Menu button" : "Every dish with categories and search"}
            locked
            previewing={previewPage === "menu"}
            onPreview={mode === "multi" ? () => onPreviewPage("menu") : undefined}
          />
          {optionalPages.filter((id) => mode === "multi" || id === "reserve").map((id) => {
            const on = isOn(id);
            const ready = id === "reserve" ? canReserve(site) : pageHasContent(site, id) || !sectionFor(site, pageInfo[id].section!);
            const about =
              id === "reserve"
                ? canReserve(site)
                  ? mode === "single"
                    ? "Opens over the page from the Book a table button"
                    : pageInfo.reserve.about
                  : "Add a phone, WhatsApp or email in Contact first"
                : !ready
                  ? "Add some content to show this page"
                  : pageInfo[id].about;
            return (
              <PageRow
                key={id}
                title={pageInfo[id].label}
                about={about}
                on={on}
                disabled={!ready && !on}
                onToggle={(v) => toggle(id, v)}
                onEdit={() => (id === "reserve" ? edit("contact") : edit(id))}
                editLabel={id === "reserve" ? "Edit contact details" : `Edit ${pageInfo[id].label} content`}
                previewing={previewPage === id}
                onPreview={mode === "multi" && on ? () => onPreviewPage(id) : undefined}
              />
            );
          })}
        </ul>
        <p className={hint}>{mode === "multi"
            ? "Turn a page on to give it its own page and a link in the navigation. To show or hide something on the home page, use the eye in Sections. Click a page name to preview it."
            : "About, Offers, Gallery, Reviews and Contact are sections on this one page. Show or hide them with the eye in Sections. Switch to Multi page to give each its own page."}</p>
      </div>

      <div className={group}>
        <p className={sectionTitle}>{reservation.kind === "order" ? "Custom orders" : "Table booking"}</p>
        <Segmented
          label="Guests send"
          value={reservation.kind ?? "table"}
          options={[
            { value: "table", label: "Table bookings" },
            { value: "order", label: "Custom orders" },
          ]}
          onChange={(kind) => update({ reservation: { ...reservation, kind } })}
        />
        <TextField label="Heading" value={reservation.heading} max={60} onChange={(heading) => update({ reservation: { ...reservation, heading } })} />
        <TextField label="Text" value={reservation.text} max={200} multiline rows={3} onChange={(text) => update({ reservation: { ...reservation, text } })} />
        <SelectField
          label={reservation.kind === "order" ? "Serves up to" : "Largest group"}
          value={String(reservation.maxGuests)}
          options={[4, 6, 8, 10, 12, 15, 20, 30, 40, 50].map((n) => [String(n), `${n} ${reservation.kind === "order" ? "people" : "guests"}`] as [string, string])}
          onChange={(v) => update({ reservation: { ...reservation, maxGuests: Number(v) } })}
        />
        <Segmented
          label="Send booking requests to"
          value={reservation.sendTo ?? requestDestination(site)?.via ?? "whatsapp"}
          options={[
            { value: "whatsapp", label: "WhatsApp" },
            { value: "email", label: "Email" },
          ]}
          onChange={(sendTo) => update({ reservation: { ...reservation, sendTo } })}
        />
        {(reservation.sendTo ?? requestDestination(site)?.via ?? "whatsapp") === "whatsapp" ? (
          <TextField
            label="WhatsApp number"
            value={reservation.whatsapp ?? ""}
            max={30}
            placeholder={contactSection?.whatsapp || "+971 50 123 4567"}
            hint={contactSection?.whatsapp ? "Leave empty to use the number in Contact." : undefined}
            onChange={(whatsapp) => update({ reservation: { ...reservation, sendTo: "whatsapp", whatsapp } })}
          />
        ) : (
          <TextField
            label="Email address"
            value={reservation.email ?? ""}
            max={120}
            placeholder={contactSection?.email || "bookings@yourrestaurant.com"}
            hint={contactSection?.email ? "Leave empty to use the email in Contact." : undefined}
            onChange={(email) => update({ reservation: { ...reservation, sendTo: "email", email } })}
          />
        )}
        <p className={hint}>
          {requestDestination(site)
            ? `Requests go to ${requestDestination(site)!.to}, written out in full so you can confirm with one reply. Guests only see a "Send request" button, never where it goes.`
            : "Add a WhatsApp number or email so guests can send booking requests. Until then they're asked to call."}
        </p>
      </div>
    </>
  );
}

function PageRow({
  title,
  about,
  locked,
  on = true,
  disabled,
  onToggle,
  onEdit,
  editLabel,
  previewing,
  onPreview,
}: {
  title: string;
  about: string;
  locked?: boolean;
  on?: boolean;
  disabled?: boolean;
  onToggle?: (on: boolean) => void;
  onEdit?: () => void;
  editLabel?: string;
  previewing?: boolean;
  onPreview?: () => void;
}) {
  return (
    <li className={cx(css({ display: "flex", alignItems: "center", gap: "3", px: "2", py: "2.5", rounded: "lg", transition: "background .15s" }), previewing && onPreview ? css({ bg: "sahl.soft" }) : css({ _hover: { bg: "gray.50" } }))}>
      <button
        type="button"
        disabled={!onPreview}
        onClick={onPreview}
        aria-pressed={onPreview ? previewing : undefined}
        title={onPreview ? `Preview ${title}` : undefined}
        className={css({ flex: "1", minW: "0", textAlign: "left", cursor: "pointer", _disabled: { cursor: "default" } })}
      >
        <span className={cx(css({ display: "block", fontSize: "14px", fontWeight: "600" }), on ? css({ color: "gray.900" }) : css({ color: "gray.400" }))}>{title}</span>
        <span className={css({ display: "block", fontSize: "12px", color: "gray.500", mt: "0.5", lineHeight: "1.4" })}>{about}</span>
      </button>
      {onEdit && (
        <button type="button" onClick={onEdit} aria-label={editLabel} title={editLabel} className={css({ display: "grid", placeItems: "center", w: "8", h: "8", rounded: "md", color: "gray.500", cursor: "pointer", _hover: { bg: "white", color: "gray.900", boxShadow: "0 0 0 1px token(colors.gray.200)" } })}>
          <IconChevronRight size={16} />
        </button>
      )}
      {locked ? (
        <span title="Always on" className={css({ display: "inline-flex", alignItems: "center", gap: "1", fontSize: "11px", fontWeight: "600", color: "gray.400", w: "11", justifyContent: "flex-end" })}>
          <IconLock size={14} />
        </span>
      ) : (
        <Switch label={title === pageInfo.reserve.label ? "Book a table" : `${title} page`} checked={on} disabled={disabled} onChange={(v) => onToggle?.(v)} />
      )}
    </li>
  );
}

function Switch({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled?: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx(
        css({ position: "relative", flexShrink: 0, w: "11", h: "6", rounded: "full", cursor: "pointer", transition: "background .15s", _disabled: { opacity: 0.45, cursor: "not-allowed" }, _focusVisible: { outline: "2px solid token(colors.sahl.brand)", outlineOffset: "2px" } }),
        checked ? css({ bg: "sahl.brand" }) : css({ bg: "gray.300" }),
      )}
    >
      <span className={cx(css({ position: "absolute", top: "0.5", left: "0.5", w: "5", h: "5", rounded: "full", bg: "white", boxShadow: "0 1px 3px rgba(0,0,0,.2)", transition: "transform .15s" }), checked ? css({ transform: "translateX(20px)" }) : css({}))} />
    </button>
  );
}

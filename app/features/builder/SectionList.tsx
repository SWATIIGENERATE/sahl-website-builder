import { useRef, useState } from "react";
import { css, cx } from "styled-system/css";
import type { Section, SectionType } from "~/lib/site/schema";
import { IconChevronRight, IconEye, IconEyeOff, IconGrip, IconPlus } from "./icons";
import { addableSections, duplicateIds, insertSection, sectionFromTemplate } from "./addSection";
import { sectionLabels, sectionSummary } from "./sections";
import { iconBtn, smallButton } from "./styles";

/**
 * The page's sections, in order. Drag a row by its handle to reorder (or
 * focus the handle and use the arrow keys), click the eye to show or hide,
 * click the row to edit it.
 */
export function SectionList({
  sections,
  templateId,
  onChange,
  onEdit,
}: {
  sections: Section[];
  /** The site's template, so added sections use its own design. */
  templateId?: string;
  onChange: (sections: Section[]) => void;
  onEdit: (id: string) => void;
}) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [announce, setAnnounce] = useState("");
  const handles = useRef(new Map<string, HTMLButtonElement>());

  function move(from: number, to: number) {
    if (to < 0 || to >= sections.length || from === to) return;
    const next = [...sections];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item!);
    onChange(next);
    setAnnounce(`${sectionLabels[item!.type].name} moved to position ${to + 1} of ${sections.length}`);
    requestAnimationFrame(() => handles.current.get(item!.id)?.focus());
  }

  function drop(to: number) {
    const from = sections.findIndex((s) => s.id === dragId);
    if (from >= 0) move(from, from < to ? to - 1 : to);
    setDragId(null);
    setOverIndex(null);
  }

  const available = addableSections(templateId, sections);
  const dupes = duplicateIds(sections);

  function add(type: SectionType, hiddenId?: string) {
    if (hiddenId) {
      // Already on the page, just hidden: show it again instead of adding a second one.
      onChange(sections.map((x) => (x.id === hiddenId ? { ...x, visible: true } : x)));
      setAnnounce(`${sectionLabels[type].name} is showing again`);
      setAdding(false);
      onEdit(hiddenId);
      return;
    }
    const s = sectionFromTemplate(templateId, type);
    onChange(insertSection(templateId, sections, s));
    setAdding(false);
    onEdit(s.id);
  }

  function remove(id: string) {
    const s = sections.find((x) => x.id === id);
    onChange(sections.filter((x) => x.id !== id));
    if (s) setAnnounce(`Extra ${sectionLabels[s.type].name} removed`);
  }

  return (
    <div className={css({ p: "4" })}>
      <p className={css({ fontSize: "13px", color: "gray.500", mb: "3", lineHeight: "1.5" })}>Drag to reorder. Click a section to edit it.</p>
      <ul
        className={css({ display: "flex", flexDir: "column" })}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          drop(overIndex ?? sections.length);
        }}
      >
        {sections.map((s, i) => (
          <li
            key={s.id}
            onDragOver={(e) => {
              e.preventDefault();
              const r = e.currentTarget.getBoundingClientRect();
              setOverIndex(e.clientY < r.top + r.height / 2 ? i : i + 1);
            }}
            className={css({ position: "relative", py: "1" })}
          >
            {dragId && overIndex === i && <span aria-hidden className={css({ position: "absolute", left: "0", right: "0", top: "-1px", h: "2px", bg: "sahl.brand", rounded: "full" })} />}
            {dragId && overIndex === sections.length && i === sections.length - 1 && <span aria-hidden className={css({ position: "absolute", left: "0", right: "0", bottom: "-1px", h: "2px", bg: "sahl.brand", rounded: "full" })} />}
            <div
              draggable
              onDragStart={(e) => {
                setDragId(s.id);
                e.dataTransfer.effectAllowed = "move";
                e.dataTransfer.setData("text/plain", s.id);
              }}
              onDragEnd={() => {
                setDragId(null);
                setOverIndex(null);
              }}
              className={cx(
                css({
                  display: "flex",
                  alignItems: "center",
                  gap: "1",
                  pl: "1",
                  pr: "2",
                  rounded: "xl",
                  bg: "white",
                  boxShadow: "inset 0 0 0 1px token(colors.gray.200)",
                  transition: "box-shadow .15s, opacity .15s",
                  _hover: { boxShadow: "inset 0 0 0 1px token(colors.gray.300), 0 2px 6px rgba(0,0,0,.05)" },
                }),
                dragId === s.id ? css({ opacity: 0.4 }) : undefined,
                !s.visible ? css({ bg: "gray.50" }) : undefined,
              )}
            >
              <button
                type="button"
                ref={(el) => {
                  if (el) handles.current.set(s.id, el);
                  else handles.current.delete(s.id);
                }}
                aria-label={`Move ${sectionLabels[s.type].name}. Use the up and down arrow keys.`}
                onKeyDown={(e) => {
                  if (e.key === "ArrowUp") {
                    e.preventDefault();
                    move(i, i - 1);
                  } else if (e.key === "ArrowDown") {
                    e.preventDefault();
                    move(i, i + 1);
                  }
                }}
                className={cx(iconBtn, css({ cursor: "grab", color: "gray.400", _active: { cursor: "grabbing" } }))}
              >
                <IconGrip size={16} />
              </button>
              <button type="button" onClick={() => onEdit(s.id)} className={css({ flex: "1", minW: "0", textAlign: "left", py: "2.5", cursor: "pointer" })}>
                <span className={cx(css({ display: "block", fontSize: "14px", fontWeight: "600" }), s.visible ? css({ color: "gray.900" }) : css({ color: "gray.400" }))}>{sectionLabels[s.type].name}</span>
                {dupes.has(s.id) ? (
                  <span className={css({ display: "block", fontSize: "12px", color: "#b45309", truncate: true })}>Extra copy. Remove it to keep one.</span>
                ) : (
                  <span className={css({ display: "block", fontSize: "12px", color: "gray.500", truncate: true })}>{s.visible ? sectionSummary(s) || sectionLabels[s.type].about : "Hidden"}</span>
                )}
              </button>
              {dupes.has(s.id) && (
                <button type="button" aria-label={`Remove extra ${sectionLabels[s.type].name}`} title="Remove this copy" onClick={() => remove(s.id)} className={cx(iconBtn, css({ color: "#b45309" }))}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
                  </svg>
                </button>
              )}
              <button
                type="button"
                aria-label={s.visible ? `Hide ${sectionLabels[s.type].name}` : `Show ${sectionLabels[s.type].name}`}
                aria-pressed={!s.visible}
                title={s.visible ? "Hide" : "Show"}
                onClick={() => onChange(sections.map((x) => (x.id === s.id ? { ...x, visible: !x.visible } : x)))}
                className={iconBtn}
              >
                {s.visible ? <IconEye size={16} /> : <IconEyeOff size={16} />}
              </button>
              <span aria-hidden className={css({ color: "gray.300" })}>
                <IconChevronRight size={16} />
              </span>
            </div>
          </li>
        ))}
      </ul>
      <p aria-live="polite" className={css({ srOnly: true })}>
        {announce}
      </p>

      {adding ? (
        <div className={css({ mt: "3", rounded: "xl", boxShadow: "inset 0 0 0 1px token(colors.gray.200)", bg: "white", p: "2" })}>
          <p className={css({ fontSize: "12px", fontWeight: "700", color: "gray.500", px: "2", py: "1.5" })}>Add a section</p>
          {available.length === 0 && (
            <p className={css({ fontSize: "13px", color: "gray.600", px: "2", pb: "2", lineHeight: "1.5" })}>Every section this template offers is already on your page. Use the eye to hide one, or drag to change the order.</p>
          )}
          {available.map(({ type: t, hiddenId }) => (
            <button
              key={t}
              type="button"
              onClick={() => add(t, hiddenId)}
              className={css({ display: "flex", alignItems: "center", gap: "3", w: "full", textAlign: "left", px: "2", py: "2", rounded: "lg", cursor: "pointer", _hover: { bg: "gray.50" } })}
            >
              <span className={css({ flex: "1", minW: "0" })}>
                <span className={css({ display: "block", fontSize: "13px", fontWeight: "600", color: "gray.900" })}>{sectionLabels[t].name}</span>
                <span className={css({ display: "block", fontSize: "12px", color: "gray.500" })}>{hiddenId ? "Hidden now. Click to show it again." : sectionLabels[t].about}</span>
              </span>
              {hiddenId ? <IconEyeOff size={15} /> : <IconPlus size={15} />}
            </button>
          ))}
          <button type="button" className={cx(smallButton, css({ w: "full", mt: "1" }))} onClick={() => setAdding(false)}>
            Cancel
          </button>
        </div>
      ) : (
        <button type="button" className={cx(smallButton, css({ mt: "3", w: "full", h: "10", borderStyle: "dashed" }))} onClick={() => setAdding(true)}>
          <IconPlus size={15} /> Add section
        </button>
      )}
    </div>
  );
}

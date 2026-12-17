import type { Section, SectionType } from "~/lib/site/schema";
import { getTemplate } from "~/lib/site/templates";
import { newSection, sectionLabels } from "./sections";

let counter = 0;

/**
 * A fresh section of this type, made from the template's own version of it so
 * it carries the template's layout, wording and photos. Falls back to the
 * generic starter for a template that has no such section.
 */
export function sectionFromTemplate(templateId: string | undefined, type: SectionType): Section {
  const own = templateId ? getTemplate(templateId)?.config.sections.find((s) => s.type === type) : undefined;
  if (!own) return newSection(type);
  return { ...structuredClone(own), id: `${type}-${Date.now().toString(36)}${counter++}`, visible: true } as Section;
}

/** Section types this template is designed with, in its own order. Every type when the template is unknown. */
export function templateTypes(templateId: string | undefined): SectionType[] {
  const t = templateId ? getTemplate(templateId) : undefined;
  return t ? t.config.sections.map((s) => s.type) : (Object.keys(sectionLabels) as SectionType[]);
}

/**
 * What the Add section list offers. A page has each section once, so a type
 * that is already showing is not offered again. A hidden one is offered as
 * "show it again" rather than added a second time. Only types the template
 * was designed with are offered, so whatever is added fits its look.
 */
export function addableSections(templateId: string | undefined, sections: Section[]): { type: SectionType; hiddenId?: string }[] {
  return templateTypes(templateId).flatMap((type) => {
    const present = sections.filter((s) => s.type === type);
    if (present.some((s) => s.visible)) return [];
    return [{ type, hiddenId: present[0]?.id }];
  });
}

/**
 * Puts a new section where the template has it: after the closest section
 * that comes before it in the template's order. Keeps Contact last otherwise.
 */
export function insertSection(templateId: string | undefined, sections: Section[], section: Section): Section[] {
  const order = templateTypes(templateId);
  const at = order.indexOf(section.type);
  for (let i = at - 1; i >= 0; i--) {
    const prev = sections.map((s) => s.type).lastIndexOf(order[i]!);
    if (prev >= 0) return [...sections.slice(0, prev + 1), section, ...sections.slice(prev + 1)];
  }
  const contact = sections.findIndex((s) => s.type === "contact");
  if (at === 0 || contact === -1) return at === 0 ? [section, ...sections] : [...sections, section];
  return [...sections.slice(0, contact), section, ...sections.slice(contact)];
}

/** Sections that repeat a type shown earlier on the page. Older drafts could have these. */
export function duplicateIds(sections: Section[]): Set<string> {
  const seen = new Set<SectionType>();
  const dupes = new Set<string>();
  for (const s of sections) {
    if (seen.has(s.type)) dupes.add(s.id);
    else seen.add(s.type);
  }
  return dupes;
}

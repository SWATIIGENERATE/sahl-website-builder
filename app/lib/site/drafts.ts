import { liveDraftKey } from "./preview";
import { siteSchema, type SiteConfig } from "./schema";

/**
 * Builder drafts, kept in this browser's localStorage, one per template.
 * The published copy is stored apart (see ~/lib/publish/store), so editing or
 * resetting a draft never changes a live site.
 */
export const draftKey = (templateId: string) => `sahl-builder-draft-v3:${templateId}`;

/** The saved draft for a template, or undefined if there is none or it can't be read (old or broken JSON). */
export function loadDraft(templateId: string): SiteConfig | undefined {
  try {
    const raw = localStorage.getItem(draftKey(templateId));
    if (!raw) return undefined;
    const parsed = siteSchema.safeParse(JSON.parse(raw));
    return parsed.success && parsed.data.templateId === templateId ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}

/** Saves the draft. False when storage is full or blocked (large image uploads). */
export function saveDraft(templateId: string, site: SiteConfig): boolean {
  try {
    localStorage.setItem(draftKey(templateId), JSON.stringify(site));
    return true;
  } catch {
    return false;
  }
}

/** Forgets the draft (and the preview tab's copy). The published site is left alone. */
export function clearDraft(templateId: string) {
  try {
    localStorage.removeItem(draftKey(templateId));
    localStorage.removeItem(liveDraftKey(templateId));
  } catch {
    // Storage blocked: nothing to clear.
  }
}

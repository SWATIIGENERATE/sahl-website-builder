import type { SiteConfig } from "../schema";
import { basket } from "./basket";
import { brew } from "./brew";
import { garden } from "./garden";
import { hearth } from "./hearth";
import { maison } from "./maison";
import { pour } from "./pour";
import { slice } from "./slice";
import { smoke } from "./smoke";
import type { Template } from "./types";
import { umami } from "./umami";
import { verso } from "./verso";
import { velvet } from "./velvet";

export type { Template, TemplateLook } from "./types";

/**
 * Every template, in gallery order and grouped by look: elegant and classic
 * first, then bold and playful, then fresh and simple.
 */
export const templates: Template[] = [maison, verso, hearth, velvet, umami, smoke, slice, pour, brew, garden, basket];

export function getTemplate(id: string): Template | undefined {
  return templates.find((t) => t.id === id);
}

export function createSiteFromTemplate(
  templateId: string,
  site: Pick<SiteConfig, "id" | "slug" | "orderingURL">,
): SiteConfig {
  const template = getTemplate(templateId);
  if (!template) throw new Error(`Unknown template ${templateId}`);
  return { ...structuredClone(template.config), ...site, templateId };
}

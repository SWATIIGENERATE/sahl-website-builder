import type { SiteConfig } from "../schema";

/** Template gallery groups: elegant and classic, bold and playful, fresh and simple. */
export type TemplateLook = "elegant" | "bold" | "simple";

export interface Template {
  id: string;
  name: string;
  /** Who the template is designed for. */
  fits: string;
  /** Which group the template gallery shows it in, by its look. Missing: "elegant". */
  look?: TemplateLook;
  /** Small preview image for the template picker. */
  preview: string;
  /** Slug of the demo site that shows this template with a fitting menu. */
  demo: string;
  config: Omit<SiteConfig, "id" | "slug" | "orderingURL" | "templateId">;
}

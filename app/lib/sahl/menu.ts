import type { SahlAddOnGroup, SahlCategory, SahlItem } from "./types";

type RawItem = SahlItem & { optionGroupData?: SahlAddOnGroup[] };

/**
 * Shapes a menu from Sahl for the site: an item's option groups (Sahl's
 * `optionGroupData`) become `addOns`, keeping only groups switched on in
 * the punching system that have options.
 */
export function normalizeMenu(menu: SahlCategory[]): SahlCategory[] {
  return menu.map((category) => ({
    ...category,
    itemsData: category.itemsData.map((raw) => {
      const { optionGroupData, ...item } = raw as RawItem;
      const groups = (item.addOns ?? optionGroupData ?? []).filter((g) => g.active !== false && g.options?.length);
      return { ...item, addOns: groups.length ? groups : undefined };
    }),
  }));
}

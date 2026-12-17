import { z } from 'zod';

export const NavItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  url: z.string(),
  isExternal: z.boolean().default(false)
});

export type NavItem = z.infer<typeof NavItemSchema>;
export type NavItemWithChildren = NavItem & {
  children?: NavItemWithChildren[];
};

export const NavItemWithChildrenSchema: z.ZodType<NavItemWithChildren> = NavItemSchema.extend({
  children: z.lazy(() => z.array(NavItemWithChildrenSchema)).optional()
});

export const NavigationSchema = z.object({
  id: z.string(),
  items: z.array(NavItemWithChildrenSchema)
});

export type Navigation = z.infer<typeof NavigationSchema>;

import { z } from 'zod';
import { PageSchema } from './page';
import { NavigationSchema } from './navigation';
import { ThemeSchema } from './theme';
import { RestaurantSchema } from './restaurant';
import { WidgetSchema } from './widget';

export const WebsiteSchema = z.object({
  version: z.string().default('1.0.0'),
  tenantId: z.string(),
  domain: z.string().optional(),
  restaurant: RestaurantSchema,
  theme: ThemeSchema,
  navigation: z.object({
    header: NavigationSchema,
    footer: NavigationSchema.optional()
  }),
  pages: z.array(PageSchema),
  widgets: z.array(WidgetSchema).optional(),
  publishedAt: z.string().datetime().optional()
});

export type Website = z.infer<typeof WebsiteSchema>;

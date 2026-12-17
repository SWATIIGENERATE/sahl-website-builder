import { z } from 'zod';

export const WidgetSchema = z.object({
  id: z.string(),
  type: z.enum(['ordering', 'reservations', 'newsletter', 'map']),
  config: z.record(z.string(), z.any()), // Dynamic config based on widget type
  position: z.enum(['inline', 'floating']).default('inline')
});

export type Widget = z.infer<typeof WidgetSchema>;

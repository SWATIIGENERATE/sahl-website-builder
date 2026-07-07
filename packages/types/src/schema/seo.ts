import { z } from 'zod';
import { MediaSchema } from './media';

export const SEOSchema = z.object({
  title: z.string().max(60),
  description: z.string().max(160),
  keywords: z.array(z.string()).optional(),
  ogImage: MediaSchema.optional(),
  noIndex: z.boolean().default(false)
});

export type SEO = z.infer<typeof SEOSchema>;

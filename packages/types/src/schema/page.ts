import { z } from 'zod';
import { SectionSchema } from './section';
import { SEOSchema } from './seo';

export const PageSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  isDraft: z.boolean().default(false),
  seo: SEOSchema.optional(),
  sections: z.array(SectionSchema)
});

export type Page = z.infer<typeof PageSchema>;

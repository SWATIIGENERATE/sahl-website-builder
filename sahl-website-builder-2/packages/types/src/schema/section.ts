import { z } from 'zod';
import { BlockSchema } from './block';

export const SectionSchema = z.object({
  id: z.string(),
  name: z.string().optional(),
  layout: z.string(), // Expanded to allow any section type
  blocks: z.array(BlockSchema).optional(),
  styles: z.record(z.string(), z.string()).optional(),
  data: z.record(z.string(), z.any()).optional()
});

export type Section = z.infer<typeof SectionSchema>;

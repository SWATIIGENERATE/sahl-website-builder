import { z } from 'zod';

export const MediaSchema = z.object({
  id: z.string(),
  url: z.string().url(),
  altText: z.string().optional(),
  type: z.enum(['image', 'video', 'document']),
  width: z.number().optional(),
  height: z.number().optional()
});

export type Media = z.infer<typeof MediaSchema>;

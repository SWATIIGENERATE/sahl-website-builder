import { z } from 'zod';

export const BlockSchema = z.object({
  id: z.string(),
  type: z.enum(['text', 'image', 'button', 'menuItem', 'spacer', 'hero', 'gallery']),
  content: z.record(z.string(), z.any()), // e.g., { text: "Hello" } or { src: "url" }
  styles: z.record(z.string(), z.string()).optional(), // e.g., { padding: "16px" }
  isHidden: z.boolean().default(false)
});

export type Block = z.infer<typeof BlockSchema>;

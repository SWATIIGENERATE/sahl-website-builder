import { z } from 'zod';

export const ThemeSchema = z.object({
  id: z.string(),
  name: z.string(),
  colors: z.object({
    primary: z.string(),
    secondary: z.string(),
    background: z.string(),
    text: z.string(),
    surface: z.string()
  }),
  typography: z.object({
    headingFont: z.string(),
    bodyFont: z.string()
  }),
  radius: z.string().default('8px')
});

export type Theme = z.infer<typeof ThemeSchema>;

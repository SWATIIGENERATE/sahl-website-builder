import { z } from 'zod';
import { MediaSchema } from './media';

export const RestaurantSchema = z.object({
  id: z.string(),
  name: z.string(),
  cuisineType: z.string().optional(),
  logo: MediaSchema.optional(),
  address: z.object({
    street: z.string(),
    city: z.string(),
    state: z.string(),
    zipCode: z.string(),
    country: z.string()
  }).optional(),
  contact: z.object({
    phone: z.string().optional(),
    email: z.string().email().optional()
  }).optional(),
  isAcceptingOrders: z.boolean().default(false)
});

export type Restaurant = z.infer<typeof RestaurantSchema>;

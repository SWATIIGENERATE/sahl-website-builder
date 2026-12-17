import { WebsiteSchema } from '@restaurant/types';

/**
 * Validates raw JSON payload against the strict Website schema before it enters the rendering pipeline.
 */
export const validateRenderPayload = (json: unknown) => {
  const result = WebsiteSchema.safeParse(json);
  if (!result.success) {
    throw new Error('Invalid JSON Payload: ' + result.error.message);
  }
  return result.data;
};

import { z } from 'zod';

export const shortenReqSchema = z.object({
  original_url: z.string().nonempty().refine((value) => {
    if (!value.startsWith('https://')) {
      return 'URL must start with "https://".';
    }
    return true;
  }),
  slug: z.string().optional(),
  utm_source: z.string().optional().refine((value) => {
    if (value && !/^[a-zA-Z0-9_-]+$/.test(value)) {
      return 'Slug can only contain letters, numbers, underscores, and hyphens.';
    }
    return true;
  }),
  utm_medium: z.string().optional(),
  utm_campaign: z.string().optional(),
});

export const slugSchema = z.object({
  slug: z.string()
      .min(3, 'Slug must be at least 3 characters')
      .max(20, 'Slug must not exceed 20 characters')
      .regex(/^[a-zA-Z0-9-_]+$/, 'Slug can only contain letters, numbers, hyphens, and underscores')
});
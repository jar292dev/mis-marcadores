import { z } from 'zod';

export const noteCreateSchema = z.object({
  title: z.string().trim().min(1, 'Título obligatorio').max(120),
  body: z.string().trim().max(10000).optional().or(z.literal('')),
});

export const noteUpdateSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  body: z.string().trim().max(10000).optional().nullable().or(z.literal('')),
});

import { z } from 'zod';

export const folderCreateSchema = z.object({
  name: z.string().trim().min(1, 'Nombre obligatorio').max(80),
  description: z.string().trim().max(500).optional().or(z.literal('')),
  color: z.string().trim().max(20).optional().or(z.literal('')),
  parent_id: z.coerce.number().int().positive().optional().nullable(),
  tags: z.array(z.string().trim().min(1).max(40)).optional(),
});

export const folderUpdateSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  description: z.string().trim().max(500).optional().nullable().or(z.literal('')),
  color: z.string().trim().max(20).optional().nullable().or(z.literal('')),
  tags: z.array(z.string().trim().min(1).max(40)).optional(),
});

export const bookmarkCreateSchema = z.object({
  title: z.string().trim().min(1, 'Título obligatorio').max(120),
  url: z.string().trim().min(1, 'URL obligatoria').max(2048).url('URL inválida'),
  description: z.string().trim().max(2000).optional().or(z.literal('')),
  is_quick: z.coerce.boolean().optional().default(false),
  favicon: z.string().trim().max(2048).optional().or(z.literal('')),
  folder_id: z.coerce.number().int().positive().optional().nullable(),
  tags: z.array(z.string().trim().min(1).max(40)).optional(),
});

export const bookmarkUpdateSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  url: z.string().trim().min(1).max(2048).url('URL inválida').optional(),
  description: z.string().trim().max(2000).optional().nullable().or(z.literal('')),
  is_quick: z.coerce.boolean().optional(),
  favicon: z.string().trim().max(2048).optional().nullable().or(z.literal('')),
  folder_id: z.coerce.number().int().positive().optional().nullable().or(z.literal('')),
  tags: z.array(z.string().trim().min(1).max(40)).optional(),
});

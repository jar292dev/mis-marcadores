import { z } from 'zod';

export const createProfileSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio').max(60),
  password: z.string().min(4, 'Mínimo 4 caracteres').max(100).optional().or(z.literal('')),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(1).max(60).optional(),
});

export const setPasswordSchema = z.object({
  password: z.string().min(4, 'Mínimo 4 caracteres').max(100),
});

export const unlockSchema = z.object({
  password: z.string().min(1, 'La clave es obligatoria'),
});

import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { profilesService } from './service.js';
import {
  createProfileSchema,
  updateProfileSchema,
  setPasswordSchema,
  unlockSchema,
} from './schema.js';

export const profilesApiController = {
  list: asyncHandler(async (_req, res) => {
    res.json({ data: profilesService.list().map((p) => profilesService.safe(p)) });
  }),

  create: asyncHandler(async (req, res) => {
    const data = createProfileSchema.parse(req.body);
    const profile = profilesService.create({ name: data.name, password: data.password || null });
    res.status(201).json({ data: profilesService.safe(profile) });
  }),

  select: asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    profilesService.getById(id);
    req.session.profileId = id;
    const hasPassword = profilesService.hasPassword(id);
    req.session.unlockedProfileId = hasPassword ? null : id;
    res.json({ data: { selected: true, locked: hasPassword } });
  }),

  unlock: asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { password } = unlockSchema.parse(req.body);
    const ok = profilesService.verifyPassword(id, password);
    if (!ok) {
      const err = new Error('Clave incorrecta');
      err.statusCode = 401;
      throw err;
    }
    req.session.profileId = id;
    req.session.unlockedProfileId = id;
    res.json({ data: { unlocked: true } });
  }),

  lock: asyncHandler(async (req, res) => {
    req.session.unlockedProfileId = null;
    res.json({ data: { locked: true } });
  }),

  update: asyncHandler(async (req, res) => {
    const data = updateProfileSchema.parse(req.body);
    const profile = profilesService.rename(req.params.id, data.name);
    res.json({ data: profilesService.safe(profile) });
  }),

  setPassword: asyncHandler(async (req, res) => {
    const data = setPasswordSchema.parse(req.body);
    const profile = profilesService.setPassword(req.params.id, data.password);
    res.json({ data: profilesService.safe(profile) });
  }),

  removePassword: asyncHandler(async (req, res) => {
    const profile = profilesService.removePassword(req.params.id);
    res.json({ data: profilesService.safe(profile) });
  }),

  remove: asyncHandler(async (req, res) => {
    profilesService.remove(req.params.id);
    if (req.session.profileId === Number(req.params.id)) {
      req.session.profileId = null;
      req.session.unlockedProfileId = null;
    }
    res.status(204).end();
  }),
};

import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { profilesService } from './service.js';
import {
  createProfileSchema,
  unlockSchema,
  updateProfileSchema,
  setPasswordSchema,
} from './schema.js';

export const profilesController = {
  renderList: asyncHandler(async (_req, res) => {
    const profiles = profilesService.list();
    res.render('pages/profiles', { profiles });
  }),

  renderSettings: asyncHandler(async (req, res) => {
    const profile = profilesService.getById(req.params.id);
    res.render('pages/profile-settings', {
      profile: profilesService.safe(profile),
      breadcrumbs: [
        { label: 'Perfiles', url: '/profiles' },
        { label: profile.name, url: `/profiles/${profile.id}/settings` },
      ],
    });
  }),

  renderUnlock: asyncHandler(async (req, res) => {
    const profile = profilesService.getById(req.params.id);
    res.render('pages/profile-unlock', {
      profile: profilesService.safe(profile),
      error: null,
      justLocked: req.query.justLocked === '1',
    });
  }),

  create: asyncHandler(async (req, res) => {
    const data = createProfileSchema.parse(req.body);
    try {
      const profile = profilesService.create({ name: data.name, password: data.password || null });
      req.session.profileId = profile.id;
      req.session.unlockedProfileId = profile.password_hash ? null : profile.id;
      res.redirect('/');
    } catch (err) {
      if (err.statusCode === 409) {
        return res.status(409).render('pages/profiles', {
          profiles: profilesService.list(),
          error: err.message,
        });
      }
      throw err;
    }
  }),

  select: asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const profile = profilesService.getById(id);
    req.session.profileId = id;
    if (profile.password_hash) {
      req.session.unlockedProfileId = null;
      return res.redirect(`/profiles/${id}/unlock`);
    }
    req.session.unlockedProfileId = id;
    res.redirect('/');
  }),

  unlock: asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { password } = unlockSchema.parse(req.body);
    const ok = profilesService.verifyPassword(id, password);
    if (!ok) {
      return res.status(401).render('pages/profile-unlock', {
        profile: profilesService.safe(profilesService.getById(id)),
        error: 'Clave incorrecta',
        justLocked: false,
        breadcrumbs: [
          { label: 'Perfiles', url: '/profiles' },
          { label: profilesService.getById(id).name, url: `/profiles/${id}/settings` },
          { label: 'Desbloquear' },
        ],
      });
    }
    req.session.profileId = id;
    req.session.unlockedProfileId = id;
    res.redirect('/');
  }),

  lock: asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    req.session.unlockedProfileId = null;
    res.redirect(`/profiles/${id}/unlock?justLocked=1`);
  }),

  update: asyncHandler(async (req, res) => {
    const data = updateProfileSchema.parse(req.body);
    profilesService.rename(req.params.id, data.name);
    res.redirect(`/profiles/${req.params.id}/settings`);
  }),

  updatePassword: asyncHandler(async (req, res) => {
    const data = setPasswordSchema.parse(req.body);
    profilesService.setPassword(req.params.id, data.password);
    res.redirect(`/profiles/${req.params.id}/settings`);
  }),

  removePassword: asyncHandler(async (req, res) => {
    profilesService.removePassword(req.params.id);
    res.redirect(`/profiles/${req.params.id}/settings`);
  }),

  remove: asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (req.session.profileId === id) {
      req.session.profileId = null;
      req.session.unlockedProfileId = null;
    }
    profilesService.remove(id);
    res.redirect('/profiles');
  }),

  home: asyncHandler(async (req, res) => {
    if (!req.profile) return res.redirect('/profiles');
    res.redirect('/');
  }),
};

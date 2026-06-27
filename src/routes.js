import { Router } from 'express';
import { asyncHandler } from './shared/utils/asyncHandler.js';
import { bookmarksService } from './features/bookmarks/service.js';
import { profilesService } from './features/profiles/service.js';
import { APP_NAME } from './core/config/constants.js';
import { profileContextLoader } from './core/middleware/profileGuard.js';

import { profilesRouter } from './features/profiles/routes.js';
import { bookmarksRouter } from './features/bookmarks/routes.js';
import { notesRouter } from './features/notes/routes.js';

import { profilesApiRouter } from './features/profiles/routes.api.js';
import { bookmarksApiRouter } from './features/bookmarks/routes.api.js';
import { notesApiRouter } from './features/notes/routes.api.js';

export function buildRouter() {
  const router = Router();

  router.use(profileContextLoader(profilesService));

  // ---- Páginas web ----
  router.get(
    '/',
    asyncHandler(async (req, res) => {
      if (!req.profile) return res.redirect('/profiles');
      if (!req.profileUnlocked) {
        return res.redirect(`/profiles/${req.profile.id}/unlock`);
      }
      const quick = bookmarksService.quickList(req.profile.id);
      res.render('pages/home', { appName: APP_NAME, quick });
    }),
  );

  router.use('/profiles', profilesRouter);

  // Áreas de perfil (requieren perfil desbloqueado)
  router.use('/bookmarks', bookmarksRouter);
  router.use('/notes', notesRouter);

  // ---- API REST JSON (/api/*) ----
  router.use('/api/profiles', profilesApiRouter);
  router.use('/api/bookmarks', bookmarksApiRouter);
  router.use('/api/notes', notesApiRouter);

  return router;
}

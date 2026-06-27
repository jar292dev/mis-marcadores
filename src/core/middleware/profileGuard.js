import { AppError } from '../errors/AppError.js';

/**
 * Middleware por perfil: carga el perfil activo de la sesión en req.profile
 * y req.profileUnlocked. Si no hay perfil activo, req.profile es null.
 * No bloquea aquí — el bloqueo lo decide cada ruta (web redirige, API 401).
 */
export function profileContextLoader(profilesService) {
  return (req, res, next) => {
    const profileId = req.session?.profileId;
    if (!profileId) {
      req.profile = null;
      req.profileUnlocked = false;
      res.locals.profile = null;
      res.locals.profileUnlocked = false;
      return next();
    }
    try {
      const profile = profilesService.getById(profileId);
      if (!profile) {
        req.session.profileId = null;
        req.session.unlockedProfileId = null;
        req.profile = null;
        req.profileUnlocked = false;
        res.locals.profile = null;
        res.locals.profileUnlocked = false;
        return next();
      }
      const isProtected = Boolean(profile.password_hash);
      const unlocked = req.session.unlockedProfileId === profileId;
      req.profile = profile;
      req.profileUnlocked = !isProtected || unlocked;
      res.locals.profile = profilesService.safe(profile);
      res.locals.profileUnlocked = req.profileUnlocked;
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

/**
 * Guard para rutas HTML: requiere perfil seleccionado (redirige a selección).
 */
export function requireSelectedProfileWeb(_req, _res, next) {
  if (!_req.profile) {
    return next(new AppError(403, 'No hay perfil seleccionado.'));
  }
  return next();
}

/**
 * Guard rutas web con perfil protegido no desbloqueado → redirige a unlock.
 */
export function requireUnlockedProfileWeb(req, res, next) {
  if (!req.profile) return next(new AppError(403, 'No hay perfil seleccionado.'));
  if (!req.profileUnlocked) {
    return res.redirect(`/profiles/${req.profile.id}/unlock`);
  }
  return next();
}

/**
 * Guard API: requiere perfil seleccionado (401 si no).
 */
export function requireSelectedProfileApi(req, _res, next) {
  if (!req.profile) {
    return next(AppError.unauthorized('No hay perfil seleccionado.'));
  }
  return next();
}

/**
 * Guard API: requiere perfil desbloqueado (401 profile_locked si no).
 */
export function requireUnlockedProfileApi(req, _res, next) {
  if (!req.profile) return next(AppError.unauthorized('No hay perfil seleccionado.'));
  if (!req.profileUnlocked) return next(AppError.unauthorized('profile_locked'));
  return next();
}

import { Router } from 'express';
import { profilesController } from './controller.js';
import { AppError } from '../../core/errors/AppError.js';

export const profilesRouter = Router();

profilesRouter.get('/', profilesController.renderList);
profilesRouter.post('/', profilesController.create);

profilesRouter.get('/:id/unlock', profilesController.renderUnlock);

profilesRouter.post('/:id/select', profilesController.select);
profilesRouter.post('/:id/unlock', profilesController.unlock);
profilesRouter.post('/:id/lock', profilesController.lock);

// Acciones sensibles: solo si el perfil activo está desbloqueado y coincide con :id
function requireUnlockedOwner(req, _res, next) {
  const id = Number(req.params.id);
  if (!req.profile || req.profile.id !== id || !req.profileUnlocked) {
    return next(new AppError(403, 'Debes seleccionar y desbloquear el perfil para configurarlo.'));
  }
  return next();
}

profilesRouter.get('/:id/settings', requireUnlockedOwner, profilesController.renderSettings);
profilesRouter.post('/:id', requireUnlockedOwner, profilesController.update);
profilesRouter.post('/:id/password', requireUnlockedOwner, profilesController.updatePassword);
profilesRouter.post(
  '/:id/remove-password',
  requireUnlockedOwner,
  profilesController.removePassword,
);
profilesRouter.post('/:id/delete', requireUnlockedOwner, profilesController.remove);

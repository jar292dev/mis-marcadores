import { Router } from 'express';
import { profilesApiController } from './controller.api.js';

export const profilesApiRouter = Router();

profilesApiRouter.get('/', profilesApiController.list);
profilesApiRouter.post('/', profilesApiController.create);

profilesApiRouter.post('/:id/select', profilesApiController.select);
profilesApiRouter.post('/:id/unlock', profilesApiController.unlock);
profilesApiRouter.post('/:id/lock', profilesApiController.lock);

profilesApiRouter.patch('/:id', profilesApiController.update);
profilesApiRouter.put('/:id/password', profilesApiController.setPassword);
profilesApiRouter.delete('/:id/password', profilesApiController.removePassword);
profilesApiRouter.delete('/:id', profilesApiController.remove);

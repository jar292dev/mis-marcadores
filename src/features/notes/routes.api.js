import { Router } from 'express';
import { notesApiController } from './controller.api.js';
import {
  requireSelectedProfileApi,
  requireUnlockedProfileApi,
} from '../../core/middleware/profileGuard.js';

export const notesApiRouter = Router();

notesApiRouter.use(requireSelectedProfileApi, requireUnlockedProfileApi);

notesApiRouter.get('/', notesApiController.list);
notesApiRouter.post('/', notesApiController.create);
notesApiRouter.get('/:id', notesApiController.get);
notesApiRouter.patch('/:id', notesApiController.update);
notesApiRouter.delete('/:id', notesApiController.remove);

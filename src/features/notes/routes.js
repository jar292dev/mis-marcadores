import { Router } from 'express';
import { notesController } from './controller.js';
import { requireUnlockedProfileWeb } from '../../core/middleware/profileGuard.js';

export const notesRouter = Router();

notesRouter.use(requireUnlockedProfileWeb);

notesRouter.get('/', notesController.renderList);
notesRouter.post('/', notesController.create);
notesRouter.post('/:id', notesController.update);
notesRouter.post('/:id/delete', notesController.remove);

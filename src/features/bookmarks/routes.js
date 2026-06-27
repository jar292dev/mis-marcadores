import { Router } from 'express';
import { bookmarksController } from './controller.js';
import { requireUnlockedProfileWeb } from '../../core/middleware/profileGuard.js';

export const bookmarksRouter = Router();

bookmarksRouter.use(requireUnlockedProfileWeb);

bookmarksRouter.get('/', bookmarksController.renderTree);
bookmarksRouter.get('/search', bookmarksController.search);

bookmarksRouter.post('/folders', bookmarksController.createFolder);
bookmarksRouter.post('/folders/:id', bookmarksController.updateFolder);
bookmarksRouter.post('/folders/:id/delete', bookmarksController.deleteFolder);

bookmarksRouter.post('/', bookmarksController.createBookmark);
bookmarksRouter.post('/:id', bookmarksController.updateBookmark);
bookmarksRouter.post('/:id/delete', bookmarksController.deleteBookmark);
bookmarksRouter.post('/:id/toggle-quick', bookmarksController.toggleQuick);

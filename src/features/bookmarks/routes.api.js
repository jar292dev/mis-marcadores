import { Router } from 'express';
import { bookmarksApiController } from './controller.api.js';
import {
  requireSelectedProfileApi,
  requireUnlockedProfileApi,
} from '../../core/middleware/profileGuard.js';

export const bookmarksApiRouter = Router();

bookmarksApiRouter.use(requireSelectedProfileApi, requireUnlockedProfileApi);

bookmarksApiRouter.get('/folders', bookmarksApiController.listFolders);
bookmarksApiRouter.get('/folders/:id', bookmarksApiController.getFolder);
bookmarksApiRouter.post('/folders', bookmarksApiController.createFolder);
bookmarksApiRouter.patch('/folders/:id', bookmarksApiController.updateFolder);
bookmarksApiRouter.delete('/folders/:id', bookmarksApiController.deleteFolder);

bookmarksApiRouter.get('/', bookmarksApiController.listBookmarks);
bookmarksApiRouter.get('/quick', bookmarksApiController.quickList);
bookmarksApiRouter.get('/by-folder', bookmarksApiController.listByFolder);
bookmarksApiRouter.get('/by-folder/:folderId', bookmarksApiController.listByFolder);
bookmarksApiRouter.get('/tags/suggest', bookmarksApiController.tagSuggestions);

bookmarksApiRouter.get('/:id', bookmarksApiController.getBookmark);
bookmarksApiRouter.post('/', bookmarksApiController.createBookmark);
bookmarksApiRouter.patch('/:id', bookmarksApiController.updateBookmark);
bookmarksApiRouter.delete('/:id', bookmarksApiController.deleteBookmark);
bookmarksApiRouter.post('/:id/toggle-quick', bookmarksApiController.toggleQuick);

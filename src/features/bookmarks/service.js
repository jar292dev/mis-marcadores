import { bookmarksRepository } from './repository.js';
import { AppError } from '../../core/errors/AppError.js';

function ensureOwned(item, profileId, label) {
  if (!item) throw AppError.notFound(`${label} no encontrado`);
  if (item.profile_id !== Number(profileId)) {
    throw AppError.forbidden(`${label} ajeno al perfil`);
  }
  return item;
}

export const bookmarksService = {
  listFolders(profileId, parentId = null) {
    return bookmarksRepository.findFoldersByParent(Number(profileId), parentId ?? null);
  },

  listAllFolders(profileId) {
    return bookmarksRepository.findAllFolders(Number(profileId));
  },

  getFolder(id, profileId) {
    return ensureOwned(bookmarksRepository.findFolderById(Number(id)), profileId, 'Carpeta');
  },

  createFolder(profileId, { name, description, color, parent_id, tags }) {
    if (parent_id) {
      ensureOwned(bookmarksRepository.findFolderById(parent_id), profileId, 'Carpeta padre');
    }
    const folder = bookmarksRepository.createFolder({
      profile_id: Number(profileId),
      parent_id,
      name,
      description,
      color,
    });
    if (tags) bookmarksRepository.setFolderTags(folder.id, tags);
    return bookmarksRepository.findFolderById(folder.id);
  },

  updateFolder(id, profileId, fields) {
    ensureOwned(bookmarksRepository.findFolderById(Number(id)), profileId, 'Carpeta');
    const folder = bookmarksRepository.updateFolder(Number(id), fields);
    if (fields.tags) bookmarksRepository.setFolderTags(folder.id, fields.tags);
    return folder;
  },

  deleteFolder(id, profileId) {
    ensureOwned(bookmarksRepository.findFolderById(Number(id)), profileId, 'Carpeta');
    bookmarksRepository.deleteFolder(Number(id));
  },

  listBookmarks(profileId, filters = {}, pagination = {}) {
    const { limit, offset, page, pageSize } = pagination;
    const { items, total } = bookmarksRepository.findBookmarks(Number(profileId), filters, {
      limit,
      offset,
    });
    return {
      items,
      total,
      page: page ?? 1,
      pageSize: pageSize ?? items.length,
      totalPages: Math.max(1, Math.ceil(total / (pageSize || 1))),
    };
  },

  searchFolders(profileId, q) {
    return bookmarksRepository.findFoldersByQuery(Number(profileId), q);
  },

  searchAll(profileId, filters, pagination) {
    return {
      folders: this.searchFolders(profileId, filters?.q),
      bookmarks: this.listBookmarks(profileId, filters, pagination),
    };
  },

  folderAncestors(profileId, folderId) {
    if (!folderId) return [];
    return bookmarksRepository.findFolderAncestors(Number(profileId), Number(folderId));
  },

  getBookmark(id, profileId) {
    return ensureOwned(bookmarksRepository.findBookmarkById(Number(id)), profileId, 'Marcador');
  },

  createBookmark(profileId, { title, url, description, is_quick, favicon, folder_id, tags }) {
    if (folder_id) {
      ensureOwned(bookmarksRepository.findFolderById(folder_id), profileId, 'Carpeta');
    }
    const bookmark = bookmarksRepository.createBookmark({
      profile_id: Number(profileId),
      folder_id,
      title,
      url,
      description,
      is_quick,
      favicon,
    });
    if (tags) bookmarksRepository.setBookmarkTags(bookmark.id, tags);
    return bookmarksRepository.findBookmarkById(bookmark.id);
  },

  updateBookmark(id, profileId, fields) {
    ensureOwned(bookmarksRepository.findBookmarkById(Number(id)), profileId, 'Marcador');
    if (fields.folder_id !== undefined && fields.folder_id) {
      ensureOwned(bookmarksRepository.findFolderById(fields.folder_id), profileId, 'Carpeta');
    }
    const bookmark = bookmarksRepository.updateBookmark(Number(id), fields);
    if (fields.tags) bookmarksRepository.setBookmarkTags(bookmark.id, fields.tags);
    return bookmark;
  },

  deleteBookmark(id, profileId) {
    ensureOwned(bookmarksRepository.findBookmarkById(Number(id)), profileId, 'Marcador');
    bookmarksRepository.deleteBookmark(Number(id));
  },

  toggleQuick(id, profileId) {
    const current = this.getBookmark(id, profileId);
    return this.updateBookmark(id, profileId, { is_quick: !current.is_quick });
  },

  quickList(profileId) {
    return bookmarksRepository.findQuick(Number(profileId));
  },

  tagSuggestions(profileId, term) {
    if (!term || term.trim().length < 1) return [];
    return bookmarksRepository.findTagSuggestions(Number(profileId), term.trim().toLowerCase());
  },
};

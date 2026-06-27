import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { bookmarksService } from './service.js';
import { parsePagination, buildPaginationMeta } from '../../shared/utils/pagination.js';
import { fetchAndSaveFavicon } from '../../shared/utils/favicon.js';
import { DEFAULTS } from '../../core/config/constants.js';
import {
  bookmarkCreateSchema,
  bookmarkUpdateSchema,
  folderCreateSchema,
  folderUpdateSchema,
} from './schema.js';

function parseFolderId(value) {
  if (value === undefined || value === '' || value === 'root' || value === null) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function splitTags(value) {
  if (!value) return undefined;
  if (Array.isArray(value)) return value;
  return String(value)
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
}

export const bookmarksApiController = {
  // Folders
  listFolders: asyncHandler(async (req, res) => {
    if (req.query.parent_id === undefined) {
      res.json({ data: bookmarksService.listAllFolders(req.profile.id) });
    } else {
      const parentId = parseFolderId(req.query.parent_id);
      res.json({ data: bookmarksService.listFolders(req.profile.id, parentId) });
    }
  }),

  getFolder: asyncHandler(async (req, res) => {
    res.json({ data: bookmarksService.getFolder(req.params.id, req.profile.id) });
  }),

  createFolder: asyncHandler(async (req, res) => {
    const data = folderCreateSchema.parse({
      ...req.body,
      parent_id: parseFolderId(req.body.parent_id),
    });
    res.status(201).json({ data: bookmarksService.createFolder(req.profile.id, data) });
  }),

  updateFolder: asyncHandler(async (req, res) => {
    const data = folderUpdateSchema.parse(req.body);
    res.json({ data: bookmarksService.updateFolder(req.params.id, req.profile.id, data) });
  }),

  deleteFolder: asyncHandler(async (req, res) => {
    bookmarksService.deleteFolder(req.params.id, req.profile.id);
    res.status(204).end();
  }),

  // Bookmarks
  listBookmarks: asyncHandler(async (req, res) => {
    const pagination = parsePagination(req.query);
    const filters = {
      q: req.query.q || undefined,
      tag: req.query.tag || undefined,
      quick: req.query.quick === '1',
      folderId: parseFolderId(req.query.folder_id),
    };
    const result = bookmarksService.listBookmarks(req.profile.id, filters, pagination);
    const meta = buildPaginationMeta({
      page: result.page,
      pageSize: result.pageSize,
      total: result.total,
    });
    res.json({ data: result.items, page: meta.page, pageSize: meta.pageSize, total: meta.total });
  }),

  listByFolder: asyncHandler(async (req, res) => {
    const folderId = parseFolderId(req.params.folderId ?? req.query.folder_id);
    const result = bookmarksService.listBookmarks(
      req.profile.id,
      { folderId },
      { page: 1, pageSize: DEFAULTS.MAX_PAGE_SIZE },
    );
    res.json({ data: result.items, total: result.total });
  }),

  quickList: asyncHandler(async (req, res) => {
    res.json({ data: bookmarksService.quickList(req.profile.id) });
  }),

  getBookmark: asyncHandler(async (req, res) => {
    res.json({ data: bookmarksService.getBookmark(req.params.id, req.profile.id) });
  }),

  createBookmark: asyncHandler(async (req, res) => {
    const data = bookmarkCreateSchema.parse({
      ...req.body,
      folder_id: parseFolderId(req.body.folder_id),
      tags: splitTags(req.body.tags),
    });
    if (!data.favicon) {
      try {
        data.favicon = await fetchAndSaveFavicon(data.url);
      } catch (err) {
        console.warn('[favicon] createBookmark:', err.message);
      }
    }
    res.status(201).json({ data: bookmarksService.createBookmark(req.profile.id, data) });
  }),

  updateBookmark: asyncHandler(async (req, res) => {
    const data = bookmarkUpdateSchema.parse({
      ...req.body,
      folder_id: parseFolderId(req.body.folder_id),
      tags: splitTags(req.body.tags),
    });
    if (data.url && data.favicon === undefined) {
      const current = bookmarksService.getBookmark(req.params.id, req.profile.id);
      if (!current.favicon || (data.url && data.url !== current.url)) {
        try {
          data.favicon = await fetchAndSaveFavicon(data.url);
        } catch (err) {
          console.warn('[favicon] updateBookmark:', err.message);
        }
      }
    }
    res.json({ data: bookmarksService.updateBookmark(req.params.id, req.profile.id, data) });
  }),

  deleteBookmark: asyncHandler(async (req, res) => {
    bookmarksService.deleteBookmark(req.params.id, req.profile.id);
    res.status(204).end();
  }),

  toggleQuick: asyncHandler(async (req, res) => {
    res.json({ data: bookmarksService.toggleQuick(req.params.id, req.profile.id) });
  }),

  tagSuggestions: asyncHandler(async (req, res) => {
    res.json({ data: bookmarksService.tagSuggestions(req.profile.id, req.query.term) });
  }),
};

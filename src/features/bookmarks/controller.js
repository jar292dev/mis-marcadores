import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { bookmarksService } from './service.js';
import {
  bookmarkCreateSchema,
  bookmarkUpdateSchema,
  folderCreateSchema,
  folderUpdateSchema,
} from './schema.js';
import { parsePagination, buildPaginationMeta } from '../../shared/utils/pagination.js';
import { fetchAndSaveFavicon } from '../../shared/utils/favicon.js';

function parseFolderId(value) {
  if (value === undefined || value === '' || value === 'root') return null;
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

function buildBreadcrumbs(ancestors) {
  const crumbs = [{ label: 'Marcadores', url: '/bookmarks' }];
  ancestors.forEach((a, i) => {
    const isLast = i === ancestors.length - 1;
    crumbs.push({
      label: a.name,
      url: isLast ? undefined : `/bookmarks?folder_id=${a.id}`,
    });
  });
  return crumbs;
}

function redirectBack(req, res, fallback = '/bookmarks') {
  const referer = req.get('Referer');
  return res.redirect(referer || fallback);
}

function buildFilterObject(query) {
  return {
    q: query.q || undefined,
    tag: query.tag || undefined,
    quick: query.quick === '1',
    folderId: parseFolderId(query.folder_id),
    kind: query.kind || 'all',
  };
}

export const bookmarksController = {
  renderTree: asyncHandler(async (req, res) => {
    const parentId = parseFolderId(req.query.folder_id);
    const pagination = parsePagination(req.query);
    const filters = buildFilterObject(req.query);
    // En la vista árbol forzamos el folderId al actual y sin 'q' (la búsqueda usa /search)
    filters.q = undefined;
    filters.kind = undefined;
    filters.folderId = parentId;

    const result = bookmarksService.listBookmarks(req.profile.id, filters, pagination);
    const folders = bookmarksService.listFolders(req.profile.id, parentId);
    const currentFolder = parentId ? bookmarksService.getFolder(parentId, req.profile.id) : null;
    const ancestors = parentId ? bookmarksService.folderAncestors(req.profile.id, parentId) : [];
    const bookmarks = result.items;
    const paginationMeta = buildPaginationMeta({
      page: result.page,
      pageSize: result.pageSize,
      total: result.total,
    });

    res.render('pages/bookmarks', {
      folders,
      bookmarks,
      currentFolder,
      parentId,
      pagination: paginationMeta,
      filters: {
        folder_id: parentId ?? '',
        q: '',
        kind: 'all',
        tag: '',
        quick: '',
      },
      breadcrumbs: buildBreadcrumbs(ancestors),
    });
  }),

  search: asyncHandler(async (req, res) => {
    const pagination = parsePagination(req.query);
    const filters = buildFilterObject(req.query);
    const kind = filters.kind || 'all';

    let folderResults = [];
    if (kind !== 'bookmarks') {
      folderResults = bookmarksService.searchFolders(req.profile.id, filters.q);
    }

    let bookmarkResult = { items: [], total: 0, page: 1, pageSize: pagination.pageSize };
    if (kind !== 'folders') {
      bookmarkResult = bookmarksService.listBookmarks(req.profile.id, filters, pagination);
    }
    const paginationMeta = buildPaginationMeta({
      page: bookmarkResult.page,
      pageSize: bookmarkResult.pageSize,
      total: bookmarkResult.total,
    });

    const parentId = filters.folderId;
    const currentFolder = parentId ? bookmarksService.getFolder(parentId, req.profile.id) : null;
    const ancestors = parentId ? bookmarksService.folderAncestors(req.profile.id, parentId) : [];
    const crumbs = [{ label: 'Marcadores', url: '/bookmarks' }];
    for (const a of ancestors) crumbs.push({ label: a.name, url: `/bookmarks?folder_id=${a.id}` });
    crumbs.push({ label: 'Buscar' });

    res.render('pages/bookmark-search', {
      results: bookmarkResult.items,
      folderResults,
      q: filters.q || '',
      kind,
      pagination: paginationMeta,
      filters: {
        q: filters.q || '',
        kind,
        tag: filters.tag || '',
        quick: filters.quick ? '1' : '',
        folder_id: parentId ?? '',
      },
      breadcrumbs: crumbs,
    });
  }),

  createFolder: asyncHandler(async (req, res) => {
    const data = folderCreateSchema.parse({
      ...req.body,
      parent_id: parseFolderId(req.body.parent_id),
      tags: splitTags(req.body.tags),
    });
    bookmarksService.createFolder(req.profile.id, data);
    redirectBack(req, res);
  }),

  updateFolder: asyncHandler(async (req, res) => {
    const data = folderUpdateSchema.parse({
      ...req.body,
      tags: splitTags(req.body.tags),
    });
    bookmarksService.updateFolder(req.params.id, req.profile.id, data);
    redirectBack(req, res);
  }),

  deleteFolder: asyncHandler(async (req, res) => {
    bookmarksService.deleteFolder(req.params.id, req.profile.id);
    redirectBack(req, res);
  }),

  createBookmark: asyncHandler(async (req, res) => {
    const data = bookmarkCreateSchema.parse({
      ...req.body,
      folder_id: parseFolderId(req.body.folder_id),
      tags: splitTags(req.body.tags),
      is_quick: req.body.is_quick === 'true' || req.body.is_quick === true,
    });
    try {
      data.favicon = await fetchAndSaveFavicon(data.url);
    } catch (err) {
      console.warn('[favicon] createBookmark:', err.message);
    }
    bookmarksService.createBookmark(req.profile.id, data);
    redirectBack(req, res);
  }),

  updateBookmark: asyncHandler(async (req, res) => {
    const data = bookmarkUpdateSchema.parse({
      ...req.body,
      folder_id: parseFolderId(req.body.folder_id),
      tags: splitTags(req.body.tags),
      is_quick: req.body.is_quick === 'true' || req.body.is_quick === true,
    });
    if (data.url) {
      try {
        data.favicon = await fetchAndSaveFavicon(data.url);
      } catch (err) {
        console.warn('[favicon] updateBookmark:', err.message);
      }
    }
    bookmarksService.updateBookmark(req.params.id, req.profile.id, data);
    redirectBack(req, res);
  }),

  deleteBookmark: asyncHandler(async (req, res) => {
    bookmarksService.deleteBookmark(req.params.id, req.profile.id);
    redirectBack(req, res);
  }),

  toggleQuick: asyncHandler(async (req, res) => {
    bookmarksService.toggleQuick(req.params.id, req.profile.id);
    redirectBack(req, res);
  }),
};

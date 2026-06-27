import { DEFAULTS } from '../../core/config/constants.js';
import { AppError } from '../../core/errors/AppError.js';

/**
 * Normaliza query de paginación. Devuelve { page, pageSize, offset, limit }.
 */
export function parsePagination(query) {
  let page = Number(query?.page ?? 1);
  let pageSize = Number(query?.pageSize ?? DEFAULTS.PAGE_SIZE);
  if (!Number.isFinite(page) || page < 1) page = 1;
  if (!Number.isFinite(pageSize) || pageSize < 1) pageSize = DEFAULTS.PAGE_SIZE;
  if (pageSize > DEFAULTS.MAX_PAGE_SIZE) pageSize = DEFAULTS.MAX_PAGE_SIZE;
  return {
    page,
    pageSize,
    offset: (page - 1) * pageSize,
    limit: pageSize,
  };
}

/**
 * Construye metadatos de paginación a partir de { page, pageSize, total }.
 */
export function buildPaginationMeta({ page, pageSize, total }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const p = Math.min(Math.max(1, page), totalPages);
  const from = total === 0 ? 0 : (p - 1) * pageSize + 1;
  const to = Math.min(total, p * pageSize);
  return {
    page: p,
    pageSize,
    total,
    totalPages,
    hasPrev: p > 1,
    hasNext: p < totalPages,
    from,
    to,
  };
}

export function ensureNonEmptyString(value, field) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw AppError.badRequest(`${field} es obligatorio`);
  }
  return value.trim();
}

import { ZodError } from 'zod';
import { AppError } from '../errors/AppError.js';

/**
 * Handler final de errores. Convierte AppError y ZodError en JSON coherente.
 * En rutas HTML (Accept: text/html) renderiza la vista de error si procede.
 */
export function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let payload = { error: err.message || 'Error interno del servidor' };

  if (err instanceof ZodError) {
    statusCode = 422;
    payload = { error: 'Validación fallida', details: err.flatten() };
  } else if (err instanceof AppError) {
    payload = { error: err.message };
    if (err.details) payload.details = err.details;
  } else if (!err.isOperational && statusCode >= 500) {
    console.error('[errorHandler]', err);
    payload = { error: 'Error interno del servidor' };
  }

  if (req.accepts('html') && statusCode >= 400 && !req.xhr && !req.path.startsWith('/api/')) {
    return res.status(statusCode).render('pages/error', {
      statusCode,
      message: payload.error,
    });
  }

  return res.status(statusCode).json(payload);
}

/**
 * Captura 404 — rutas no encontradas.
 */
export function notFoundHandler(req, _res, next) {
  return next(new AppError(404, `Ruta no encontrada: ${req.method} ${req.path}`));
}

export class AppError extends Error {
  /**
   * @param {number} statusCode
   * @param {string} message
   * @param {object} [details]
   */
  constructor(statusCode, message, details) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.isOperational = true;
    if (details) this.details = details;
    Error.captureStackTrace?.(this, this.constructor);
  }

  static badRequest(message, details) {
    return new AppError(400, message ?? 'Solicitud inválida', details);
  }

  static unauthorized(message, details) {
    return new AppError(401, message ?? 'No autorizado', details);
  }

  static forbidden(message, details) {
    return new AppError(403, message ?? 'Prohibido', details);
  }

  static notFound(message, details) {
    return new AppError(404, message ?? 'No encontrado', details);
  }

  static conflict(message, details) {
    return new AppError(409, message ?? 'Conflicto', details);
  }

  static internal(message, details) {
    return new AppError(500, message ?? 'Error interno del servidor', details);
  }
}

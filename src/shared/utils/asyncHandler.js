/**
 * Envuelve un handler async para que rechazos vayan a next() automáticamente.
 * @param {(req,res,next)=>Promise<any>} fn
 */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

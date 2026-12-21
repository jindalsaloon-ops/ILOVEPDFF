/**
 * Error type used across the backend. The HTTP error handler turns these into
 * a consistent JSON envelope: { error: { code, message } }.
 */
export function httpError(status, message, code = 'REQUEST_FAILED') {
  const err = new Error(message);
  err.status = status;
  err.code = code;
  err.expose = true;
  return err;
}

// Lets services throw errors that carry an HTTP status.
// The central error handler in app.js reads error.status and error.message.
function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

module.exports = { httpError };

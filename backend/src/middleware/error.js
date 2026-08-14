function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const status = err.status || (err.name === 'ValidationError' ? 400 : 500);
  if (status >= 500) console.error('[error]', err);
  const duplicate = err.code === 11000;
  res.status(duplicate ? 409 : status).json({
    success: false,
    message: duplicate ? 'Duplicate value: this record already exists' : err.message || 'Internal server error',
  });
}

module.exports = { notFound, errorHandler };

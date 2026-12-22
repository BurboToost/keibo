export function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route ${req.method} ${req.originalUrl} not found`,
  });
}

export function errorHandler(err, req, res, _next) {
  console.error(err);

  if (err.name === 'ZodError') {
    return res.status(400).json({
      error: 'Validation failed',
      details: err.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }

  if (err.code === 'P2002') {
    return res.status(409).json({
      error: 'A post with this slug already exists',
    });
  }

  if (err.code === 'P2025') {
    return res.status(404).json({
      error: 'Requested record not found',
    });
  }

  const status = err.status || 500;
  return res.status(status).json({
    error: status === 500 ? 'Internal server error' : err.message,
  });
}

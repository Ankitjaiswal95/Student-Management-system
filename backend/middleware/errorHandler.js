export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error.code === 11000) {
    const duplicateField = Object.keys(error.keyPattern ?? {})[0];
    const message = duplicateField === 'email'
      ? 'A student with this email address already exists.'
      : 'A student with this ID already exists.';
    return res.status(409).json({ message });
  }

  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({ message: 'Request body must contain valid JSON.' });
  }

  if (error.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request body is too large.' });
  }

  if (error.status === 403) {
    return res.status(403).json({ message: error.message });
  }

  if (error.name === 'ValidationError') {
    const errors = Object.fromEntries(
      Object.entries(error.errors).map(([field, detail]) => [field, detail.message])
    );
    return res.status(400).json({ message: 'Student data is invalid.', errors });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'The supplied student ID is invalid.' });
  }

  console.error(error);
  return res.status(500).json({ message: 'An unexpected server error occurred.' });
}

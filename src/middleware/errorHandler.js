export function errorHandler(error, _req, res, _next) {
  if (error instanceof Error && error.name === 'MulterError') {
    const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    return res.status(status).json({ error: 'Resume upload was rejected.' });
  }

  console.error(error);
  return res.status(500).json({ error: 'Something went wrong. Please try again.' });
}

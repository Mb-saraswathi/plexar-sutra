const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || (res.statusCode !== 200 ? res.statusCode : 500);
  if (statusCode >= 500) {
    console.error('Server Error:', err);
  }
  res.status(statusCode).json({
    error: err.message || 'Internal Server Error'
  });
};

module.exports = {
  notFound,
  errorHandler
};

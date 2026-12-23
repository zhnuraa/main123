export function notFound(req, res, next) {
  const error = new Error('Route not found');
  error.status = 404;
  next(error);
}

export function methodNotAllowed(methods) {
  return function (req, res, next) {
    res.set('Allow', methods);
    const error = new Error('Method not allowed on this endpoint');
    error.status = 405;
    next(error);
  };
}

// Every error is returned in the same JSON format.
export function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const names = {
    400: 'Bad Request',
    404: 'Not Found',
    405: 'Method Not Allowed',
    409: 'Conflict',
    500: 'Internal Server Error'
  };

  let message = err.message;
  if (status >= 500) {
    console.error(err);
    message = 'An unexpected server error occurred';
  }

  const result = {
    error: names[status] || 'Request failed',
    message,
    requestId: req.requestId
  };
  if (err.details) {
    result.error = 'Validation failed';
    result.details = err.details;
  }
  return res.status(status).json(result);
}

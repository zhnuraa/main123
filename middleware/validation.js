const types = ['cardio', 'strength', 'yoga', 'hiit', 'swimming'];
const required = ['type', 'date', 'durationMin', 'calories'];
const fields = [...required, 'notes'];

function validationError(details) {
  const error = new Error('Validation failed');
  error.status = 400;
  error.details = details;
  return error;
}

function validDate(value) {
  if (typeof value !== 'string' || value.length !== 10) return false;
  const date = new Date(value);
  if (isNaN(date.getTime())) return false;
  return date.toISOString().slice(0, 10) === value;
}

function isObject(body) {
  return body !== null && typeof body === 'object' && !Array.isArray(body);
}

// POST and PUT require all required fields. PATCH checks only submitted fields.
export function validateWorkout(req, res, next) {
  const body = req.body;
  const details = [];

  if (!isObject(body) || Object.keys(body).length === 0) {
    return next(validationError([{ field: 'body', message: 'Provide a JSON object with workout fields' }]));
  }

  if (req.method !== 'PATCH') {
    for (const field of required) {
      if (!Object.hasOwn(body, field)) {
        details.push({ field, message: 'Field is required' });
      }
    }
  }

  for (const field of Object.keys(body)) {
    if (!fields.includes(field)) {
      details.push({ field, message: 'Field is not allowed' });
      continue;
    }

    const value = body[field];
    if (field === 'type' && !types.includes(value)) {
      details.push({ field, message: 'Choose a valid workout type' });
    }
    if (field === 'date' && !validDate(value)) {
      details.push({ field, message: 'Use a valid date (YYYY-MM-DD)' });
    }
    if (field === 'durationMin' && (!Number.isFinite(value) || value <= 0)) {
      details.push({ field, message: 'Duration must be a positive number' });
    }
    if (field === 'calories' && (!Number.isFinite(value) || value < 0)) {
      details.push({ field, message: 'Calories must be zero or more' });
    }
    if (field === 'notes' && typeof value !== 'string') {
      details.push({ field, message: 'Notes must be text' });
    }
  }

  if (details.length > 0) return next(validationError(details));
  return next();
}

export function validateRepeat(req, res, next) {
  if (!isObject(req.body) || Object.keys(req.body).length !== 1 || !validDate(req.body.date)) {
    return next(validationError([{ field: 'date', message: 'Provide only a valid repeat date (YYYY-MM-DD)' }]));
  }
  return next();
}

export function validateQuery(req, res, next) {
  const query = req.query;
  const details = [];

  for (const field of Object.keys(query)) {
    const value = query[field];
    let valid = typeof value === 'string';

    if (valid) {
      switch (field) {
        case 'type':
          valid = value === '' || types.includes(value.toLowerCase());
          break;
        case 'search':
          break;
        case 'sort':
          valid = ['date', 'durationMin', 'calories'].includes(value);
          break;
        case 'order':
          valid = ['asc', 'desc'].includes(value);
          break;
        case 'page':
        case 'limit':
          valid = Number.isSafeInteger(Number(value)) && Number(value) > 0;
          break;
        default:
          valid = false;
      }
    }
    if (!valid) details.push({ field, message: 'Invalid query parameter' });
  }

  if (details.length > 0) return next(validationError(details));
  return next();
}

const { ApiError } = require('../utils/ApiError');

// Validates req.body against a zod schema and replaces it with parsed data.
const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const msg = result.error.issues.map((i) => `${i.path.join('.') || 'body'}: ${i.message}`).join(', ');
    return next(new ApiError(400, msg));
  }
  req.body = result.data;
  next();
};

module.exports = { validate };

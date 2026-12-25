const AppError = require('../utils/AppError');

/**
 * Validate req[source] against a Joi schema.
 * @param {import('joi').Schema} schema
 * @param {'body'|'params'|'query'} [source='body']
 */
const validate = (schema, source = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[source], {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    const details = error.details.map((d) => d.message);
    return next(new AppError(details[0] || 'Validation failed', 400, details));
  }

  if (source === 'query') {
    Object.assign(req.query, value);
  } else {
    req[source] = value;
  }

  return next();
};

module.exports = validate;

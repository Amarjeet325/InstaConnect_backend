const Joi = require('joi');

const objectId = Joi.string()
  .pattern(/^[0-9a-fA-F]{24}$/)
  .messages({ 'string.pattern.base': 'Invalid resource ID format' });

const objectIdParam = (paramName = 'id') =>
  Joi.object({
    [paramName]: objectId.required()
  });

const paginationQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(20)
});

const feedQuery = Joi.object({
  cursor: Joi.string().trim().optional(),
  limit: Joi.number().integer().min(1).max(50).default(10),
  sort: Joi.string().valid('latest', 'popular').default('latest'),
  author: objectId.optional()
});

module.exports = {
  objectId,
  objectIdParam,
  paginationQuery,
  feedQuery
};

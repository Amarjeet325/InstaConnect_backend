const Joi = require('joi');

const updateProfileSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).trim().optional(),
  bio: Joi.string().max(300).allow('').optional(),
  avatar: Joi.string().uri({ scheme: ['http', 'https'] }).allow('').optional()
})
  .min(1)
  .messages({ 'object.min': 'At least one profile field must be provided' });

const searchUsersQuerySchema = Joi.object({
  q: Joi.string().trim().min(1).max(50).required(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(20)
});

module.exports = {
  updateProfileSchema,
  searchUsersQuerySchema
};

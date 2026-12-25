const Joi = require('joi');

const createPostSchema = Joi.object({
  caption: Joi.string().max(2200).trim().allow('').default(''),
  image: Joi.string().uri({ scheme: ['http', 'https'] }).allow('').default(''),
  mediaPublicId: Joi.string().trim().max(255).allow('').default('')
}).custom((value, helpers) => {
  if (!value.caption && !value.image) {
    return helpers.message('Post must include a caption or media URL');
  }
  return value;
});

const updatePostSchema = Joi.object({
  caption: Joi.string().max(2200).trim().allow('').optional(),
  image: Joi.string().uri({ scheme: ['http', 'https'] }).allow('').optional(),
  mediaPublicId: Joi.string().trim().max(255).allow('').optional()
})
  .min(1)
  .messages({ 'object.min': 'At least one field must be provided to update' });

module.exports = {
  createPostSchema,
  updatePostSchema
};

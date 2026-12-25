const Joi = require('joi');

const createCommentSchema = Joi.object({
  text: Joi.string().trim().min(1).max(1000).required()
});

const updateCommentSchema = Joi.object({
  text: Joi.string().trim().min(1).max(1000).required()
});

module.exports = {
  createCommentSchema,
  updateCommentSchema
};

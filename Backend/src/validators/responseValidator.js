// VALIDATOR for submitting answers. This only checks the SHAPE of the request.
// Whether each answer fits its question is checked in responseService.js,
// because that needs the survey's questions from the database.

const Joi = require('joi');

const submitResponseSchema = Joi.object({
  answers: Joi.array()
    .items(
      Joi.object({
        questionId: Joi.number().integer().positive().required(),
        answer: Joi.any(), // text, number, a choice, or a list of choices
      })
    )
    .max(200)
    .required(),
});

module.exports = { submitResponseSchema };

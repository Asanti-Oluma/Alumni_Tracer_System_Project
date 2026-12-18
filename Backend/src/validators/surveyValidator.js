// VALIDATOR = describes what a correct survey looks like (using Joi, like the rest of the project).
// Used with Person 1's validateBody(...) in the routes file. If the data is wrong,
// the request is rejected with a 400 before any of our code runs.

const Joi = require('joi');

const QUESTION_TYPES = ['text', 'single choice', 'multiple choice', 'number', 'rating'];
const CHOICE_TYPES = ['single choice', 'multiple choice'];

// One question
const questionSchema = Joi.object({
  questionText: Joi.string().trim().min(1).required(),
  questionType: Joi.string().valid(...QUESTION_TYPES).required(),
  // choice questions need at least 2 different options; other types have no options
  options: Joi.when('questionType', {
    is: Joi.valid(...CHOICE_TYPES),
    then: Joi.array().items(Joi.string().trim().min(1)).min(2).unique().required(),
    otherwise: Joi.valid(null).optional(),
  }),
  isRequired: Joi.boolean().default(false),
});

// Who gets the survey: departments (or "ALL") x graduation years
const targetsSchema = Joi.object({
  departmentIds: Joi.alternatives()
    .try(
      Joi.string().valid('ALL'),
      Joi.array().items(Joi.number().integer().positive()).min(1).unique()
    )
    .required(),
  graduationYears: Joi.array().items(Joi.number().integer().min(1950).max(2100)).min(1).unique().required(),
});

// The whole survey (used for creating AND for editing a draft)
const saveSurveySchema = Joi.object({
  title: Joi.string().trim().min(1).max(255).required(),
  description: Joi.string().trim().allow('', null).default(null),
  openDate: Joi.date().iso().required(),
  closeDate: Joi.date().iso().greater(Joi.ref('openDate'))
    .messages({ 'date.greater': 'closeDate must be after openDate' }).required(),
  questions: Joi.array().items(questionSchema).default([]),
  targets: targetsSchema.optional(),
  publish: Joi.boolean().default(false), // false = "Save draft", true = "Publish survey"
});

module.exports = { saveSurveySchema };

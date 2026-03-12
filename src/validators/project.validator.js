const { body, param, query } = require('express-validator');
const { PROJECT_STATUSES } = require('../constants/project-status');

const validateAllowedFields = (allowedFields) =>
  body().custom((value) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error('Request body must be a JSON object');
    }

    const invalidField = Object.keys(value).find((field) => !allowedFields.includes(field));

    if (invalidField) {
      throw new Error(`Field ${invalidField} is not allowed`);
    }

    return true;
  });

const projectIdValidation = [param('projectId').isUUID().withMessage('projectId must be a valid UUID')];

const createProjectValidation = [
  validateAllowedFields(['title', 'description', 'status']),
  body('title').isString().withMessage('Title must be a string').bail().trim().isLength({ min: 3, max: 120 }).withMessage('Title must be between 3 and 120 characters'),
  body('description')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('Description must be a string')
    .bail()
    .isLength({ max: 2000 })
    .withMessage('Description must be at most 2000 characters'),
  body('status')
    .optional()
    .isIn(PROJECT_STATUSES)
    .withMessage(`Status must be one of: ${PROJECT_STATUSES.join(', ')}`),
];

const updateProjectValidation = [
  ...projectIdValidation,
  validateAllowedFields(['title', 'description', 'status']),
  body().custom((value) => {
    const providedFields = Object.keys(value || {});

    if (!providedFields.length) {
      throw new Error('At least one field must be provided for update');
    }

    return true;
  }),
  body('title').optional().isString().withMessage('Title must be a string').bail().trim().isLength({ min: 3, max: 120 }).withMessage('Title must be between 3 and 120 characters'),
  body('description')
    .optional({ nullable: true })
    .custom((value) => typeof value === 'string' || value === null)
    .withMessage('Description must be a string or null')
    .custom((value) => value === null || value.length <= 2000)
    .withMessage('Description must be at most 2000 characters'),
  body('status')
    .optional()
    .isIn(PROJECT_STATUSES)
    .withMessage(`Status must be one of: ${PROJECT_STATUSES.join(', ')}`),
];

const listProjectsValidation = [
  query('status')
    .optional()
    .isIn(PROJECT_STATUSES)
    .withMessage(`Status must be one of: ${PROJECT_STATUSES.join(', ')}`),
];

module.exports = {
  projectIdValidation,
  createProjectValidation,
  updateProjectValidation,
  listProjectsValidation,
};

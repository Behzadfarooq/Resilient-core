const { body } = require('express-validator');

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

const registerValidation = [
  validateAllowedFields(['name', 'email', 'password', 'tenantId']),
  body('name').isString().withMessage('Name must be a string').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('email').isString().withMessage('Email must be a string').trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password')
    .isString()
    .withMessage('Password must be a string')
    .isLength({ min: 8, max: 64 })
    .withMessage('Password must be between 8 and 64 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).+$/)
    .withMessage('Password must contain uppercase, lowercase, number, and special character'),
  body('tenantId').isString().withMessage('tenantId must be a string').trim().isLength({ min: 2, max: 100 }).withMessage('tenantId must be between 2 and 100 characters'),
];

const loginValidation = [
  validateAllowedFields(['email', 'password', 'tenantId']),
  body('email').isString().withMessage('Email must be a string').trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').isString().withMessage('Password must be a string').isLength({ min: 8, max: 64 }).withMessage('Password must be between 8 and 64 characters'),
  body('tenantId').isString().withMessage('tenantId must be a string').trim().isLength({ min: 2, max: 100 }).withMessage('tenantId must be between 2 and 100 characters'),
];

module.exports = {
  registerValidation,
  loginValidation,
};

// src/validations/internship.validation.js
const { body } = require('express-validator');

const createInternshipValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('stipend').isFloat({ min: 0 }).withMessage('Stipend must be a positive number'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('skillsRequired')
    .isArray({ min: 1 })
    .withMessage('At least one skill is required'),
  body('deadline')
    .isISO8601()
    .withMessage('Deadline must be a valid date')
    .custom((val) => {
      if (new Date(val) <= new Date()) throw new Error('Deadline must be in the future');
      return true;
    }),
  body('status')
    .optional()
    .isIn(['OPEN', 'CLOSED', 'DRAFT'])
    .withMessage('Status must be OPEN, CLOSED, or DRAFT'),
];

const updateInternshipValidation = [
  body('title').optional().trim().notEmpty(),
  body('description').optional().trim().notEmpty(),
  body('stipend').optional().isFloat({ min: 0 }),
  body('location').optional().trim().notEmpty(),
  body('skillsRequired').optional().isArray({ min: 1 }),
  body('deadline').optional().isISO8601(),
  body('status').optional().isIn(['OPEN', 'CLOSED', 'DRAFT']),
];

module.exports = { createInternshipValidation, updateInternshipValidation };

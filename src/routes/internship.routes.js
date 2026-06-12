// src/routes/internship.routes.js
const express = require('express');
const router = express.Router();
const {
  createInternship, getInternships, getInternshipById,
  updateInternship, deleteInternship, getInternshipApplicants,
} = require('../controllers/internship.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { createInternshipValidation, updateInternshipValidation } = require('../validations/internship.validation');
const validate = require('../middleware/validate.middleware');

// Public routes
router.get('/', getInternships);
router.get('/:id', getInternshipById);

// Recruiter/Admin routes
router.post('/', authenticate, authorize('RECRUITER', 'ADMIN'), createInternshipValidation, validate, createInternship);
router.put('/:id', authenticate, authorize('RECRUITER', 'ADMIN'), updateInternshipValidation, validate, updateInternship);
router.delete('/:id', authenticate, authorize('RECRUITER', 'ADMIN'), deleteInternship);
router.get('/:id/applicants', authenticate, authorize('RECRUITER', 'ADMIN'), getInternshipApplicants);

module.exports = router;

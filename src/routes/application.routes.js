// src/routes/application.routes.js
const express = require('express');
const router = express.Router();
const {
  applyForInternship, getMyApplications, getApplicationById,
  updateApplicationStatus, withdrawApplication,
} = require('../controllers/application.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { body } = require('express-validator');
const validate = require('../middleware/validate.middleware');

const applyValidation = [
  body('internshipId').notEmpty().withMessage('Internship ID is required'),
  body('resumeUrl').optional().isURL().withMessage('Resume URL must be a valid URL'),
];

const statusValidation = [
  body('status')
    .isIn(['APPLIED', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'REJECTED', 'SELECTED'])
    .withMessage('Invalid status value'),
];

// Candidate routes
router.post('/', authenticate, authorize('CANDIDATE'), applyValidation, validate, applyForInternship);
router.get('/my', authenticate, authorize('CANDIDATE'), getMyApplications);
router.delete('/:id/withdraw', authenticate, authorize('CANDIDATE'), withdrawApplication);

// Shared (candidate + recruiter + admin)
router.get('/:id', authenticate, getApplicationById);

// Recruiter/Admin routes
router.patch('/:id/status', authenticate, authorize('RECRUITER', 'ADMIN'), statusValidation, validate, updateApplicationStatus);

module.exports = router;

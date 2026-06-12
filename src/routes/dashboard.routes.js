// src/routes/dashboard.routes.js
const express = require('express');
const router = express.Router();
const { recruiterDashboard, adminDashboard, getAllUsers, deleteUser } = require('../controllers/dashboard.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.get('/recruiter', authenticate, authorize('RECRUITER'), recruiterDashboard);
router.get('/admin', authenticate, authorize('ADMIN'), adminDashboard);
router.get('/admin/users', authenticate, authorize('ADMIN'), getAllUsers);
router.delete('/admin/users/:id', authenticate, authorize('ADMIN'), deleteUser);

module.exports = router;

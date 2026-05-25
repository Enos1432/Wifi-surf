// src/routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All admin routes require authentication
router.use(protect);
router.use(authorize('admin'));

// User management
router.get('/users', adminController.getUsers);
router.get('/users/:id', adminController.getUserById);
router.put('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);

// Token management
router.get('/tokens', adminController.getTokens);
router.post('/tokens/generate', adminController.generateTokens);
router.delete('/tokens/:id', adminController.deleteToken);

// Reports
router.get('/reports/sales', adminController.getSalesReport);
router.get('/reports/audit', adminController.getAuditLog);

// Settings
router.get('/settings', adminController.getSettings);
router.put('/settings/:key', adminController.updateSetting);

module.exports = router;

// src/routes/tokenRoutes.js
const express = require('express');
const router = express.Router();
const tokenController = require('../controllers/tokenController');
const { protect } = require('../middleware/auth');

// Public routes
router.get('/available', tokenController.getAvailableTokens);
router.post('/purchase', protect, tokenController.purchaseToken);

// Protected routes
router.get('/', protect, tokenController.getMyTokens);
router.get('/:id', protect, tokenController.getTokenById);
router.post('/:id/activate', protect, tokenController.activateToken);

module.exports = router;

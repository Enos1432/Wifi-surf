// src/routes/paymentRoutes.js
const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

// All payment routes require authentication
router.use(protect);

router.post('/stripe/create-intent', paymentController.createStripeIntent);
router.post('/stripe/confirm', paymentController.confirmStripePayment);
router.post('/paypal/create-order', paymentController.createPayPalOrder);
router.post('/paypal/capture', paymentController.capturePayPalPayment);
router.post('/cash/register', paymentController.registerCashPayment);
router.get('/history', paymentController.getPaymentHistory);
router.get('/:id', paymentController.getPaymentDetails);

module.exports = router;

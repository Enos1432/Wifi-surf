// src/controllers/paymentController.js
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Transaction = require('../models/Transaction');
const WiFiToken = require('../models/WiFiToken');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const logger = require('../utils/logger');

exports.createStripeIntent = async (req, res, next) => {
  try {
    const { tokenId } = req.body;

    const wifiToken = await WiFiToken.findByPk(tokenId);

    if (!wifiToken || wifiToken.status !== 'available') {
      return res.status(400).json({ error: 'Token not available' });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(wifiToken.price * 100),
      currency: 'usd',
      metadata: {
        tokenId: wifiToken.id,
        userId: req.user.id
      }
    });

    const transaction = await Transaction.create({
      transactionId: paymentIntent.id,
      userId: req.user.id,
      tokenId: wifiToken.id,
      amount: wifiToken.price,
      paymentMethod: 'stripe',
      status: 'pending',
      stripePaymentIntentId: paymentIntent.id
    });

    res.json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      transactionId: transaction.id
    });
  } catch (error) {
    next(error);
  }
};

exports.confirmStripePayment = async (req, res, next) => {
  try {
    const { paymentIntentId } = req.body;

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    const transaction = await Transaction.findOne({
      where: { stripePaymentIntentId: paymentIntentId }
    });

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    if (paymentIntent.status === 'succeeded') {
      transaction.status = 'completed';
      await transaction.save();

      const wifiToken = await WiFiToken.findByPk(transaction.tokenId);
      wifiToken.status = 'sold';
      wifiToken.purchasedBy = transaction.userId;
      wifiToken.purchaseDate = new Date();
      await wifiToken.save();

      await AuditLog.create({
        userId: transaction.userId,
        action: 'PAYMENT_COMPLETED',
        entityType: 'Transaction',
        entityId: transaction.id,
        details: { amount: transaction.amount },
        ipAddress: req.ip
      });

      res.json({
        success: true,
        message: 'Payment confirmed successfully',
        token: wifiToken.token
      });
    } else {
      res.status(400).json({ error: 'Payment not successful' });
    }
  } catch (error) {
    next(error);
  }
};
// stubs for other payment routes not currently implemented
exports.createPayPalOrder = async (req, res, next) => {
  res.status(501).json({ success: false, message: 'PayPal integration not implemented' });
};

exports.capturePayPalPayment = async (req, res, next) => {
  res.status(501).json({ success: false, message: 'PayPal integration not implemented' });
};

exports.registerCashPayment = async (req, res, next) => {
  res.status(501).json({ success: false, message: 'Cash payment not implemented' });
};

exports.getPaymentHistory = async (req, res, next) => {
  res.status(501).json({ success: false, message: 'Not implemented' });
};

exports.getPaymentDetails = async (req, res, next) => {
  res.status(501).json({ success: false, message: 'Not implemented' });
};

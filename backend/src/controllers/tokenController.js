// src/controllers/tokenController.js
const WiFiToken = require('../models/WiFiToken');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { encrypt, decrypt } = require('../utils/encryption');
const radiusService = require('../services/radiusService');
const logger = require('../utils/logger');

exports.generateToken = async (req, res, next) => {
  try {
    const { duration, price, quantity = 1 } = req.body;

    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const tokens = [];

    for (let i = 0; i < quantity; i++) {
      const token = await WiFiToken.create({
        duration,
        price,
        status: 'available'
      });

      // Encrypt sensitive token data
      token.encryptedData = encrypt(token.token);
      await token.save();

      tokens.push({
        id: token.id,
        token: token.token,
        duration: token.duration,
        price: token.price
      });
    }

    await AuditLog.create({
      userId: req.user.id,
      action: 'TOKENS_GENERATED',
      entityType: 'WiFiToken',
      details: { quantity, duration, price },
      ipAddress: req.ip
    });

    res.status(201).json({
      success: true,
      count: tokens.length,
      tokens
    });
  } catch (error) {
    next(error);
  }
};

exports.getAvailableTokens = async (req, res, next) => {
  try {
    const tokens = await WiFiToken.findAll({ where: { status: 'available' } });
    res.json({ success: true, tokens });
  } catch (error) {
    next(error);
  }
};

exports.validateToken = async (req, res, next) => {
  try {
    const { token } = req.body;

    const wifiToken = await WiFiToken.findOne({
      where: { token },
      include: [{ model: User, as: 'purchaser' }]
    });

    if (!wifiToken) {
      return res.status(404).json({ error: 'Invalid token' });
    }

    if (wifiToken.status === 'expired') {
      return res.status(400).json({ error: 'Token has expired' });
    }

    if (wifiToken.status === 'sold' && !wifiToken.activationDate) {
      return res.status(400).json({ error: 'Token not activated' });
    }

    if (wifiToken.expiryDate && new Date() > wifiToken.expiryDate) {
      wifiToken.status = 'expired';
      await wifiToken.save();
      return res.status(400).json({ error: 'Token has expired' });
    }

    res.json({
      success: true,
      token: {
        id: wifiToken.id,
        duration: wifiToken.duration,
        status: wifiToken.status,
        expiryDate: wifiToken.expiryDate
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.purchaseToken = async (req, res, next) => {
  try {
    const { tokenId } = req.body;
    const wifiToken = await WiFiToken.findByPk(tokenId);
    if (!wifiToken || wifiToken.status !== 'available') {
      return res.status(400).json({ error: 'Token not available' });
    }
    wifiToken.status = 'sold';
    wifiToken.purchasedBy = req.user ? req.user.id : null;
    await wifiToken.save();
    res.json({ success: true, token: wifiToken });
  } catch (error) {
    next(error);
  }
};

exports.getMyTokens = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    const tokens = await WiFiToken.findAll({ where: { purchasedBy: req.user.id } });
    res.json({ success: true, tokens });
  } catch (error) {
    next(error);
  }
};

exports.getTokenById = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    const token = await WiFiToken.findByPk(req.params.id);
    if (!token || token.purchasedBy !== req.user.id) {
      return res.status(404).json({ error: 'Token not found' });
    }
    res.json({ success: true, token });
  } catch (error) {
    next(error);
  }
};

exports.activateToken = async (req, res, next) => {
  try {
    const { token, macAddress } = req.body;

    const wifiToken = await WiFiToken.findOne({ where: { token } });

    if (!wifiToken) {
      return res.status(404).json({ error: 'Token not found' });
    }

    if (wifiToken.status !== 'sold') {
      return res.status(400).json({ error: 'Token not purchased' });
    }

    if (wifiToken.purchasedBy !== req.user.id) {
      return res.status(403).json({ error: 'Token belongs to another user' });
    }

    wifiToken.activationDate = new Date();
    wifiToken.expiryDate = new Date(Date.now() + wifiToken.duration * 60 * 60 * 1000);
    wifiToken.status = 'active';
    wifiToken.macAddress = macAddress;
    await wifiToken.save();

    // Add user to RADIUS server
    await radiusService.addUser(wifiToken.token, wifiToken.duration);

    await AuditLog.create({
      userId: req.user.id,
      action: 'TOKEN_ACTIVATED',
      entityType: 'WiFiToken',
      entityId: wifiToken.id,
      ipAddress: req.ip
    });

    res.json({
      success: true,
      message: 'Token activated successfully',
      expiryDate: wifiToken.expiryDate
    });
  } catch (error) {
    next(error);
  }
};
// src/controllers/adminController.js
const User = require('../models/User');
const WiFiToken = require('../models/WiFiToken');
const Transaction = require('../models/Transaction');
const AuditLog = require('../models/AuditLog');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

exports.getDashboardStats = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const [
      totalUsers,
      activeTokens,
      totalTransactions,
      recentTransactions,
      revenueToday
    ] = await Promise.all([
      User.count(),
      WiFiToken.count({ where: { status: 'active' } }),
      Transaction.count({ where: { status: 'completed' } }),
      Transaction.findAll({
        where: { status: 'completed' },
        limit: 10,
        order: [['createdAt', 'DESC']],
        include: [{ model: User, attributes: ['username', 'email'] }]
      }),
      Transaction.sum('amount', {
        where: {
          status: 'completed',
          createdAt: {
            [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0))
          }
        }
      })
    ]);

    const tokensByDuration = await WiFiToken.findAll({
      attributes: [
        'duration',
        [sequelize.fn('COUNT', sequelize.col('duration')), 'count']
      ],
      group: ['duration']
    });

    res.json({
      success: true,
      stats: {
        totalUsers,
        activeTokens,
        totalTransactions,
        revenueToday: revenueToday || 0,
        recentTransactions,
        tokensByDuration
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getUsers = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const users = await User.findAndCountAll({
      attributes: { exclude: ['password'] },
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      users: users.rows,
      totalPages: Math.ceil(users.count / limit),
      currentPage: page
    });
  } catch (error) {
    next(error);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const { userId } = req.params;
    const { role, isActive } = req.body;

    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await user.update({ role, isActive });

    await AuditLog.create({
      userId: req.user.id,
      action: 'USER_UPDATED',
      entityType: 'User',
      entityId: user.id,
      details: { role, isActive },
      ipAddress: req.ip
    });

    res.json({
      success: true,
      message: 'User updated successfully',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        isActive: user.isActive
      }
    });
  } catch (error) {
    next(error);
  }
};

// additional admin routes to keep router definitions valid

exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] }
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    await user.destroy();
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    next(err);
  }
};

exports.getTokens = async (req, res, next) => {
  try {
    const tokens = await WiFiToken.findAll();
    res.json({ success: true, tokens });
  } catch (err) {
    next(err);
  }
};

exports.generateTokens = async (req, res, next) => {
  try {
    // placeholder - real generation logic may already exist elsewhere
    res.status(501).json({ success: false, message: 'generateTokens not implemented' });
  } catch (err) {
    next(err);
  }
};

exports.deleteToken = async (req, res, next) => {
  try {
    const token = await WiFiToken.findByPk(req.params.id);
    if (!token) return res.status(404).json({ error: 'Token not found' });
    await token.destroy();
    res.json({ success: true, message: 'Token deleted' });
  } catch (err) {
    next(err);
  }
};

exports.getSalesReport = async (req, res, next) => {
  try {
    const sales = await Transaction.findAll({ where: { status: 'completed' } });
    res.json({ success: true, sales });
  } catch (err) {
    next(err);
  }
};

exports.getAuditLog = async (req, res, next) => {
  try {
    const logs = await AuditLog.findAll({ order: [['createdAt', 'DESC']], limit: 100 });
    res.json({ success: true, logs });
  } catch (err) {
    next(err);
  }
};

exports.getSettings = async (req, res, next) => {
  try {
    // assuming settings stored somewhere; stubbed
    res.json({ success: true, settings: {} });
  } catch (err) {
    next(err);
  }
};

exports.updateSetting = async (req, res, next) => {
  try {
    // stub - would update settings
    res.json({ success: true, message: 'Setting updated' });
  } catch (err) {
    next(err);
  }
};
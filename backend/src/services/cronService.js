// src/services/cronService.js
const cron = require('node-cron');
const WiFiToken = require('../models/WiFiToken');
const radiusService = require('./radiusService');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

class CronService {
  constructor() {
    this.initJobs();
  }

  initJobs() {
    // Check for expired tokens every hour
    cron.schedule('0 * * * *', async () => {
      try {
        const expiredTokens = await WiFiToken.findAll({
          where: {
            status: 'active',
            expiryDate: {
              [Op.lt]: new Date()
            }
          }
        });

        for (const token of expiredTokens) {
          token.status = 'expired';
          await token.save();

          // Remove from RADIUS
          await radiusService.removeUser(token.token);
          
          logger.info(`Token expired: ${token.token}`);
        }
      } catch (error) {
        logger.error('Error checking expired tokens:', error);
      }
    });

    // Clean up old audit logs (older than 90 days)
    cron.schedule('0 0 * * 0', async () => {
      try {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - 90);

        await AuditLog.destroy({
          where: {
            createdAt: {
              [Op.lt]: cutoffDate
            }
          }
        });

        logger.info('Old audit logs cleaned up');
      } catch (error) {
        logger.error('Error cleaning audit logs:', error);
      }
    });
  }
}

module.exports = new CronService();
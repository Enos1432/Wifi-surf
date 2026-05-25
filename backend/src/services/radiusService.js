// src/services/radiusService.js
const axios = require('axios');
const logger = require('../utils/logger');

class RadiusService {
  async addUser(username, hours) {
    try {
      const response = await axios.post(`${process.env.RADIUS_SERVER_URL}/add-user`, {
        username,
        password: username, // Use token as password
        hours,
        secret: process.env.RADIUS_SECRET
      });

      logger.info(`RADIUS user added: ${username}`);
      return response.data;
    } catch (error) {
      logger.error('RADIUS add user error:', error);
      throw new Error('Failed to add user to RADIUS server');
    }
  }

  async removeUser(username) {
    try {
      const response = await axios.post(`${process.env.RADIUS_SERVER_URL}/remove-user`, {
        username,
        secret: process.env.RADIUS_SECRET
      });

      logger.info(`RADIUS user removed: ${username}`);
      return response.data;
    } catch (error) {
      logger.error('RADIUS remove user error:', error);
      throw new Error('Failed to remove user from RADIUS server');
    }
  }

  async getActiveUsers() {
    try {
      const response = await axios.get(`${process.env.RADIUS_SERVER_URL}/active-users`, {
        params: { secret: process.env.RADIUS_SECRET }
      });

      return response.data;
    } catch (error) {
      logger.error('RADIUS get active users error:', error);
      throw new Error('Failed to get active users from RADIUS server');
    }
  }
}

module.exports = new RadiusService();
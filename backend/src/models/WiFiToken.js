// src/models/WiFiToken.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const crypto = require('crypto');

const WiFiToken = sequelize.define('WiFiToken', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  token: {
    type: DataTypes.STRING,
    unique: true,
    defaultValue: () => crypto.randomBytes(8).toString('hex').toUpperCase()
  },
  duration: {
    type: DataTypes.INTEGER, // in hours
    allowNull: false
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('available', 'sold', 'active', 'expired'),
    defaultValue: 'available'
  },
  purchasedBy: {
    type: DataTypes.UUID,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  purchaseDate: {
    type: DataTypes.DATE
  },
  activationDate: {
    type: DataTypes.DATE
  },
  expiryDate: {
    type: DataTypes.DATE
  },
  macAddress: {
    type: DataTypes.STRING,
    validate: {
      is: /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/
    }
  },
  encryptedData: {
    type: DataTypes.TEXT // For additional encrypted data
  }
});

module.exports = WiFiToken;
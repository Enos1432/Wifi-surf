const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const sequelize = require('./src/config/database');
const rateLimit = require('./src/middleware/rateLimiter');
const logger = require('./src/utils/logger');

dotenv.config();

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
app.use('/api/', rateLimit.general);
app.use('/api/auth', rateLimit.auth);
app.use('/api/payment', rateLimit.payment);

// Routes
app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/admin', require('./src/routes/adminRoutes'));
app.use('/api/wifi', require('./src/routes/wifiRoutes'));
app.use('/api/payment', require('./src/routes/paymentRoutes'));
app.use('/api/tokens', require('./src/routes/tokenRoutes'));

// Error handling middleware
app.use(require('./src/middleware/errorHandler'));

// Database connection and server start
const PORT = process.env.PORT || 5000;

sequelize.authenticate()
  .then(() => {
    logger.info('Database connected successfully');
    return sequelize.sync({ alter: true });
  })
  .then(() => {
    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    logger.error('Unable to connect to database:', err);
  });

module.exports = app;
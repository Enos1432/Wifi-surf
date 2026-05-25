// src/routes/wifiRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

// WiFi token routes - all require authentication
router.use(protect);

router.get('/tokens', require('../controllers/tokenController').getMyTokens);
router.get('/tokens/:id', require('../controllers/tokenController').getTokenById);
router.post('/activate', require('../controllers/tokenController').activateToken);
router.get('/validate/:token', require('../controllers/tokenController').validateToken);

module.exports = router;

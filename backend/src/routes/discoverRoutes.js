const express = require('express');
const router = express.Router();
const discoverController = require('../controllers/discoverController');

// Optional auth so logged in user is excluded from self-matching
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const jwt = require('jsonwebtoken');
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'sahyog_secret_key');
      const User = require('../models/User');
      req.user = await User.findById(decoded.userId);
    }
  } catch (e) {
    // ignore
  }
  next();
};

router.get('/', optionalAuth, discoverController.discover);
router.get('/nearby', optionalAuth, discoverController.discoverNearby);

module.exports = router;

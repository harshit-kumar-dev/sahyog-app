const express = require('express');
const router = express.Router();
const creditController = require('../controllers/creditController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/balance', creditController.getBalance);
router.get('/transactions', creditController.getTransactions);

module.exports = router;

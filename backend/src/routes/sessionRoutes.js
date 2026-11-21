const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/sessionController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/', sessionController.getMySessions);
router.get('/:id', sessionController.getSessionById);
router.post('/:id/confirm-completion', sessionController.confirmCompletion);

module.exports = router;

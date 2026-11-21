const express = require('express');
const router = express.Router();
const challengeController = require('../controllers/challengeController');
const authMiddleware = require('../middleware/auth');

router.get('/', challengeController.getChallenges);
router.post('/:id/submit', authMiddleware, challengeController.submitChallenge);

module.exports = router;

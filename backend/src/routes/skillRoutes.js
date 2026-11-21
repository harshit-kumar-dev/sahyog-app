const express = require('express');
const router = express.Router();
const skillController = require('../controllers/skillController');
const authMiddleware = require('../middleware/auth');

router.get('/', skillController.getSkills);
router.get('/my', authMiddleware, skillController.getMyUserSkills);
router.post('/user-skills', authMiddleware, skillController.addUserSkill);
router.delete('/user-skills/:id', authMiddleware, skillController.deleteUserSkill);

module.exports = router;

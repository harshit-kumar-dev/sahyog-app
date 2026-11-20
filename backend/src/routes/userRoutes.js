const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/auth');

router.get('/', userController.getUsers);
router.get('/:id', userController.getUserById);
router.put('/profile', authMiddleware, userController.updateProfile);

module.exports = router;

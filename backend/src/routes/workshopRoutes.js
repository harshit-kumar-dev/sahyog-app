const express = require('express');
const router = express.Router();
const workshopController = require('../controllers/workshopController');
const authMiddleware = require('../middleware/auth');

router.get('/', workshopController.getWorkshops);
router.get('/:id', workshopController.getWorkshopById);
router.post('/', authMiddleware, workshopController.createWorkshop);
router.post('/:id/join', authMiddleware, workshopController.joinWorkshop);
router.delete('/:id/leave', authMiddleware, workshopController.leaveWorkshop);
router.post('/:id/complete', authMiddleware, workshopController.completeWorkshop);

module.exports = router;

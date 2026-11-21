const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.post('/', requestController.createRequest);
router.get('/sent', requestController.getSentRequests);
router.get('/received', requestController.getReceivedRequests);
router.put('/:id/status', requestController.updateRequestStatus);

module.exports = router;

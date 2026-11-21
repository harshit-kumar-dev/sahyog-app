const LearningRequest = require('../models/LearningRequest');
const Session = require('../models/Session');
const User = require('../models/User');

// POST /api/requests
exports.createRequest = async (req, res) => {
  try {
    const { receiverId, skillId, message, preferredTime, shareSocials } = req.body;
    const senderId = req.user._id;

    if (!receiverId || !skillId) {
      return res.status(400).json({ success: false, message: 'Receiver and skill are required.' });
    }

    if (senderId.toString() === receiverId.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot send a learning request to yourself.' });
    }

    // Check sender credit balance
    const sender = await User.findById(senderId);
    if (sender.credits < 1) {
      return res.status(400).json({
        success: false,
        message: 'You need at least 1 credit to request a learning session. Teach a skill to earn credits!',
      });
    }

    // Check if duplicate pending request exists
    const existing = await LearningRequest.findOne({
      senderId,
      receiverId,
      skillId,
      status: 'Pending',
    });

    if (existing) {
      return res.status(400).json({ success: false, message: 'You already have a pending request with this mentor.' });
    }

    const newRequest = await LearningRequest.create({
      senderId,
      receiverId,
      skillId,
      message: message || 'Hi! I would love to learn this skill with you.',
      preferredTime: preferredTime || 'Flexible this week',
      shareSocials: shareSocials !== undefined ? shareSocials : true,
    });

    const populated = await LearningRequest.findById(newRequest._id)
      .populate('receiverId', 'name college profileImage')
      .populate('skillId', 'name category');

    res.status(201).json({ success: true, message: 'Request sent successfully!', request: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/requests/sent
exports.getSentRequests = async (req, res) => {
  try {
    const requests = await LearningRequest.find({ senderId: req.user._id })
      .populate('receiverId', 'name college bio profileImage availability gender socialLinks')
      .populate('skillId', 'name category')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: requests.length, requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/requests/received
exports.getReceivedRequests = async (req, res) => {
  try {
    const requests = await LearningRequest.find({ receiverId: req.user._id })
      .populate('senderId', 'name college bio profileImage availability gender socialLinks')
      .populate('skillId', 'name category')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: requests.length, requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/requests/:id/status
exports.updateRequestStatus = async (req, res) => {
  try {
    const { status, scheduledAt, location } = req.body;
    const request = await LearningRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found.' });
    }

    // Only receiver can accept or reject
    if (request.receiverId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized to update this request.' });
    }

    if (!['Accepted', 'Rejected', 'Cancelled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    }

    request.status = status;
    await request.save();

    let session = null;
    // If accepted, automatically create a Scheduled Session
    if (status === 'Accepted') {
      const sessionDate = scheduledAt ? new Date(scheduledAt) : new Date(Date.now() + 24 * 60 * 60 * 1000); // tomorrow by default
      session = await Session.create({
        teacherId: request.receiverId,
        learnerId: request.senderId,
        skillId: request.skillId,
        scheduledAt: sessionDate,
        duration: 60,
        location: location || 'Campus Library / SAC Discussion Pod',
        status: 'Scheduled',
      });
    }

    res.json({
      success: true,
      message: `Request ${status.toLowerCase()} successfully!`,
      request,
      session,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

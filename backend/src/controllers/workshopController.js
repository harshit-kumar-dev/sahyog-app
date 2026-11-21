const Workshop = require('../models/Workshop');

// GET /api/workshops
exports.getWorkshops = async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = { status: { $ne: 'Cancelled' } };

    if (category && category !== 'All') {
      query.category = category;
    }
    if (search && search.trim().length > 0) {
      const term = search.trim();
      query.$or = [
        { title: { $regex: term, $options: 'i' } },
        { description: { $regex: term, $options: 'i' } },
        { location: { $regex: term, $options: 'i' } },
      ];
    }

    const workshops = await Workshop.find(query)
      .populate('organizerId', 'name college profileImage')
      .populate('skillId', 'name category')
      .populate('participants', 'name email profileImage')
      .sort({ date: 1 });

    res.json({ success: true, count: workshops.length, workshops });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/workshops/:id
exports.getWorkshopById = async (req, res) => {
  try {
    const workshop = await Workshop.findById(req.params.id)
      .populate('organizerId', 'name college bio profileImage')
      .populate('skillId', 'name category')
      .populate('participants', 'name college profileImage');

    if (!workshop) {
      return res.status(404).json({ success: false, message: 'Workshop not found.' });
    }

    res.json({ success: true, workshop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/workshops
exports.createWorkshop = async (req, res) => {
  try {
    const { title, description, category, date, timeString, location, maxParticipants } = req.body;

    if (!title || !description || !date || !location) {
      return res.status(400).json({ success: false, message: 'Title, description, date, and location are required.' });
    }

    const workshop = await Workshop.create({
      title,
      description,
      category: category || 'Technology',
      organizerId: req.user._id,
      date: new Date(date),
      timeString: timeString || '4:00 PM - 5:30 PM',
      location,
      maxParticipants: maxParticipants || 25,
      participants: [req.user._id], // organizer is auto-joined
    });

    const populated = await Workshop.findById(workshop._id)
      .populate('organizerId', 'name college profileImage');

    res.status(201).json({ success: true, message: 'Workshop created successfully!', workshop: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/workshops/:id/join
exports.joinWorkshop = async (req, res) => {
  try {
    const workshop = await Workshop.findById(req.params.id);
    if (!workshop) {
      return res.status(404).json({ success: false, message: 'Workshop not found.' });
    }

    const userId = req.user._id;
    const isAlreadyJoined = workshop.participants.some((p) => p.toString() === userId.toString());

    if (isAlreadyJoined) {
      return res.status(400).json({ success: false, message: 'You have already joined this workshop.' });
    }

    if (workshop.participants.length >= workshop.maxParticipants) {
      return res.status(400).json({ success: false, message: 'Workshop has reached maximum capacity.' });
    }

    workshop.participants.push(userId);
    await workshop.save();

    res.json({ success: true, message: 'Successfully joined the workshop!', workshop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/workshops/:id/leave
exports.leaveWorkshop = async (req, res) => {
  try {
    const workshop = await Workshop.findById(req.params.id);
    if (!workshop) {
      return res.status(404).json({ success: false, message: 'Workshop not found.' });
    }

    workshop.participants = workshop.participants.filter(
      (p) => p.toString() !== req.user._id.toString()
    );
    await workshop.save();

    res.json({ success: true, message: 'Left workshop.', workshop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/workshops/:id/complete
// Allows ONLY the host / organizer of the workshop to mark it as completed
exports.completeWorkshop = async (req, res) => {
  try {
    const workshop = await Workshop.findById(req.params.id);
    if (!workshop) {
      return res.status(404).json({ success: false, message: 'Workshop not found.' });
    }

    // Security check: Only the host who organized the workshop can complete it
    if (workshop.organizerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the host who organized this workshop is authorized to confirm its completion.',
      });
    }

    if (workshop.status === 'Completed') {
      return res.status(400).json({ success: false, message: 'Workshop is already marked as completed.' });
    }

    workshop.status = 'Completed';
    await workshop.save();

    // Reward host with karma credits and increase sessionsTaughtCount
    const User = require('../models/User');
    const CreditTransaction = require('../models/CreditTransaction');

    await User.findByIdAndUpdate(workshop.organizerId, {
      $inc: { credits: 2, sessionsTaughtCount: 1 },
    });

    await CreditTransaction.create({
      userId: workshop.organizerId,
      amount: 2,
      type: 'EARNED',
      description: `Hosted campus workshop: ${workshop.title}`,
    });

    res.json({
      success: true,
      message: 'Workshop successfully marked as completed! 2 karma credits awarded to host.',
      workshop,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

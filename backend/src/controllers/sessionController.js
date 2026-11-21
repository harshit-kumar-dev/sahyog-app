const Session = require('../models/Session');
const User = require('../models/User');
const CreditTransaction = require('../models/CreditTransaction');

// GET /api/sessions
exports.getMySessions = async (req, res) => {
  try {
    const { status } = req.query;
    let query = {
      $or: [{ teacherId: req.user._id }, { learnerId: req.user._id }],
    };

    if (status) {
      query.status = status;
    }

    const sessions = await Session.find(query)
      .populate('teacherId', 'name email profileImage college campus')
      .populate('learnerId', 'name email profileImage college campus')
      .populate('skillId')
      .sort({ scheduledAt: -1 });

    res.json({ success: true, count: sessions.length, sessions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/sessions/:id
exports.getSessionById = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id)
      .populate('teacherId', 'name email profileImage college campus')
      .populate('learnerId', 'name email profileImage college campus')
      .populate('skillId');

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found.' });
    }

    res.json({ success: true, session });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/sessions/:id/confirm-completion
// Completes session and transfers 1 credit from learner to teacher
exports.confirmCompletion = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id).populate('skillId');

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found.' });
    }

    const isTeacher = session.teacherId.toString() === req.user._id.toString();
    const isLearner = session.learnerId.toString() === req.user._id.toString();

    if (!isTeacher && !isLearner) {
      return res.status(403).json({ success: false, message: 'Not authorized for this session.' });
    }

    if (isTeacher) session.completionConfirmedByTeacher = true;
    if (isLearner) session.completionConfirmedByLearner = true;

    // Either both confirm or one confirms with full completion
    session.status = 'Completed';

    // Transfer credit if not already transferred
    if (!session.creditsTransferred) {
      const skillName = session.skillId ? session.skillId.name : 'Skill';

      // 1. Credit Teacher (+1)
      await User.findByIdAndUpdate(session.teacherId, {
        $inc: { credits: 1, sessionsTaughtCount: 1 },
      });
      await CreditTransaction.create({
        userId: session.teacherId,
        amount: 1,
        type: 'EARNED',
        relatedSessionId: session._id,
        description: `Taught 1-hour session on ${skillName}`,
      });

      // 2. Deduct Learner (-1)
      await User.findByIdAndUpdate(session.learnerId, {
        $inc: { credits: -1, sessionsLearnedCount: 1 },
      });
      await CreditTransaction.create({
        userId: session.learnerId,
        amount: -1,
        type: 'SPENT',
        relatedSessionId: session._id,
        description: `Attended 1-hour learning session on ${skillName}`,
      });

      session.creditsTransferred = true;
    }

    await session.save();

    res.json({
      success: true,
      message: 'Session confirmed as completed! 1 credit transferred to teacher.',
      session,
    });
  } catch (error) {
    console.error('Completion error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

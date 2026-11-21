const Challenge = require('../models/Challenge');
const ChallengeSubmission = require('../models/ChallengeSubmission');
const User = require('../models/User');
const CreditTransaction = require('../models/CreditTransaction');

// GET /api/challenges
exports.getChallenges = async (req, res) => {
  try {
    const challenges = await Challenge.find().sort({ createdAt: -1 });

    // Check which ones user has submitted
    let userSubmissions = [];
    if (req.user) {
      userSubmissions = await ChallengeSubmission.find({ userId: req.user._id });
    }

    const submittedIds = new Set(userSubmissions.map((s) => s.challengeId.toString()));

    const results = challenges.map((ch) => ({
      ...ch.toObject(),
      hasSubmitted: submittedIds.has(ch._id.toString()),
    }));

    res.json({ success: true, count: results.length, challenges: results });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/challenges/:id/submit
exports.submitChallenge = async (req, res) => {
  try {
    const { submissionText, submissionLink } = req.body;
    const challengeId = req.params.id;
    const userId = req.user._id;

    if (!submissionText) {
      return res.status(400).json({ success: false, message: 'Submission description is required.' });
    }

    const challenge = await Challenge.findById(challengeId);
    if (!challenge) {
      return res.status(404).json({ success: false, message: 'Challenge not found.' });
    }

    const existing = await ChallengeSubmission.findOne({ challengeId, userId });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You have already submitted this challenge.' });
    }

    const submission = await ChallengeSubmission.create({
      challengeId,
      userId,
      submissionText,
      submissionLink: submissionLink || '',
      status: 'Accepted',
    });

    challenge.submissionsCount += 1;
    await challenge.save();

    // Award bonus credit for completing challenge
    const user = await User.findById(userId);
    if (user) {
      user.credits += challenge.rewardCredits || 1;
      await user.save();

      await CreditTransaction.create({
        userId: user._id,
        amount: challenge.rewardCredits || 1,
        type: 'EARNED',
        description: `Reward for completing challenge: ${challenge.title}`,
      });
    }

    res.status(201).json({
      success: true,
      message: `Challenge submitted! Earned +${challenge.rewardCredits || 1} credit.`,
      submission,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

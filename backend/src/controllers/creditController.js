const CreditTransaction = require('../models/CreditTransaction');
const User = require('../models/User');

// GET /api/credits/balance
exports.getBalance = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('credits sessionsTaughtCount sessionsLearnedCount');
    res.json({
      success: true,
      credits: user.credits,
      sessionsTaught: user.sessionsTaughtCount,
      sessionsLearned: user.sessionsLearnedCount,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/credits/transactions
exports.getTransactions = async (req, res) => {
  try {
    const transactions = await CreditTransaction.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ success: true, count: transactions.length, transactions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const CreditTransaction = require('../models/CreditTransaction');

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'sahyog_secret_key', {
    expiresIn: '30d',
  });
};

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password, college, campus, bio, availability, gender } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      gender: gender || 'unspecified',
      college: college || 'Delhi Technological University',
      campus: campus || 'Main Campus',
      bio: bio || 'Excited to learn and collaborate on Sahyog!',
      availability: availability || 'Weekdays after 4 PM, Weekends',
      credits: 5, // 5 welcome credits
    });

    // Record welcome bonus transaction
    await CreditTransaction.create({
      userId: newUser._id,
      amount: 5,
      type: 'INITIAL_BONUS',
      description: 'Welcome to Sahyog! Initial 5 learning credits bonus.',
    });

    const token = generateToken(newUser._id);

    const userObj = newUser.toObject();
    delete userObj.passwordHash;

    res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user: userObj,
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = generateToken(user._id);

    const userObj = user.toObject();
    delete userObj.passwordHash;

    res.json({
      success: true,
      message: 'Logged in successfully!',
      token,
      user: userObj,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-passwordHash');
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching user.' });
  }
};

const User = require('../models/User');
const UserSkill = require('../models/UserSkill');
const Session = require('../models/Session');

// GET /api/users
exports.getUsers = async (req, res) => {
  try {
    const { search, college } = req.query;
    let query = {};

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }
    if (college) {
      query.college = { $regex: college, $options: 'i' };
    }

    const users = await User.find(query).select('-passwordHash').limit(30);
    res.json({ success: true, count: users.length, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/users/:id
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Fetch skills taught & learned
    const userSkills = await UserSkill.find({ userId: user._id }).populate('skillId');

    const teachSkills = userSkills.filter((s) => s.type === 'TEACH');
    const learnSkills = userSkills.filter((s) => s.type === 'LEARN');

    res.json({
      success: true,
      user,
      teachSkills,
      learnSkills,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/users/profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, bio, college, campus, availability, profileImage, gender, socialLinks } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (name) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (college) user.college = college;
    if (campus) user.campus = campus;
    if (availability) user.availability = availability;
    if (profileImage !== undefined) user.profileImage = profileImage;
    if (gender !== undefined) user.gender = gender;
    if (socialLinks !== undefined) {
      user.socialLinks = {
        linkedin: socialLinks.linkedin !== undefined ? socialLinks.linkedin : (user.socialLinks?.linkedin || ''),
        github: socialLinks.github !== undefined ? socialLinks.github : (user.socialLinks?.github || ''),
        leetcode: socialLinks.leetcode !== undefined ? socialLinks.leetcode : (user.socialLinks?.leetcode || ''),
        instagram: socialLinks.instagram !== undefined ? socialLinks.instagram : (user.socialLinks?.instagram || ''),
        other1Name: socialLinks.other1Name !== undefined ? socialLinks.other1Name : (user.socialLinks?.other1Name || ''),
        other1Url: socialLinks.other1Url !== undefined ? socialLinks.other1Url : (user.socialLinks?.other1Url || ''),
        other2Name: socialLinks.other2Name !== undefined ? socialLinks.other2Name : (user.socialLinks?.other2Name || ''),
        other2Url: socialLinks.other2Url !== undefined ? socialLinks.other2Url : (user.socialLinks?.other2Url || ''),
      };
    }

    await user.save();

    const userObj = user.toObject();
    delete userObj.passwordHash;

    res.json({ success: true, message: 'Profile updated!', user: userObj });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

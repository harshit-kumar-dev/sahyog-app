const UserSkill = require('../models/UserSkill');
const Skill = require('../models/Skill');
const User = require('../models/User');

// GET /api/discover
// Returns mentors/learners with search, category, and campus filtering
exports.discover = async (req, res) => {
  try {
    const { query, category, type = 'TEACH', campus } = req.query;

    let skillIds = [];
    let userIds = [];
    let hasQuery = query && query.trim().length > 0;
    let hasCategory = category && category !== 'All';

    // 1. If category or query is provided, find matching skills
    if (hasCategory || hasQuery) {
      let skillMatch = {};
      if (hasCategory) {
        skillMatch.category = category;
      }
      if (hasQuery) {
        skillMatch.$or = [
          { name: { $regex: query.trim(), $options: 'i' } },
          { description: { $regex: query.trim(), $options: 'i' } },
        ];
      }
      const matchingSkills = await Skill.find(skillMatch).select('_id');
      skillIds = matchingSkills.map((s) => s._id);
    }

    // 2. If query is provided, also find users matching name, bio, or college
    if (hasQuery) {
      const matchingUsers = await User.find({
        $or: [
          { name: { $regex: query.trim(), $options: 'i' } },
          { bio: { $regex: query.trim(), $options: 'i' } },
          { college: { $regex: query.trim(), $options: 'i' } },
        ],
      }).select('_id');
      userIds = matchingUsers.map((u) => u._id);
    }

    // 3. Build UserSkill query
    let userSkillFilter = {
      type: type.toUpperCase(), // 'TEACH' or 'LEARN'
    };

    if (hasCategory) {
      // Must belong to matching category skills
      if (hasQuery) {
        userSkillFilter.$and = [
          { skillId: { $in: skillIds } },
          {
            $or: [
              { skillId: { $in: skillIds } },
              { userId: { $in: userIds } },
              { description: { $regex: query.trim(), $options: 'i' } },
            ],
          },
        ];
      } else {
        userSkillFilter.skillId = { $in: skillIds };
      }
    } else if (hasQuery) {
      userSkillFilter.$or = [
        { skillId: { $in: skillIds } },
        { userId: { $in: userIds } },
        { description: { $regex: query.trim(), $options: 'i' } },
      ];
    }

    // Exclude current user if logged in
    if (req.user) {
      if (userSkillFilter.userId) {
        // If userId was already set via equality, handle carefully
      }
      userSkillFilter.userId = { ...(userSkillFilter.userId || {}), $ne: req.user._id };
    }

    const userSkills = await UserSkill.find(userSkillFilter)
      .populate('userId', 'name email profileImage college campus bio credits sessionsTaughtCount sessionsLearnedCount availability')
      .populate('skillId')
      .sort({ createdAt: -1 })
      .limit(50);

    // Filter by campus if requested
    let results = userSkills;
    if (campus) {
      results = results.filter(
        (item) => item.userId && item.userId.campus && item.userId.campus.toLowerCase().includes(campus.toLowerCase())
      );
    }

    // Format results cleanly for mobile
    const formatted = results
      .filter((item) => item.userId && item.skillId)
      .map((item) => ({
        userSkillId: item._id,
        user: item.userId,
        skill: item.skillId,
        type: item.type,
        proficiency: item.proficiency,
        pricingType: item.pricingType || 'FREE',
        fee: item.fee || 0,
        description: item.description,
      }));

    res.json({ success: true, count: formatted.length, results: formatted });
  } catch (error) {
    console.error('Discover error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/discover/nearby
// Returns learning opportunities around campus/coordinates
exports.discoverNearby = async (req, res) => {
  try {
    // Return mentors and study hubs on campus
    const mentors = await UserSkill.find({ type: 'TEACH' })
      .populate('userId', 'name college campus bio location profileImage availability')
      .populate('skillId')
      .limit(20);

    const nearbyPoints = mentors
      .filter((m) => m.userId && m.skillId)
      .map((m, index) => {
        // Base Swaminarayan University, Gandhinagar coordinates
        const baseLat = 23.2380;
        const baseLng = 72.5310;
        const offsets = [
          { lat: 0.0008, lng: 0.0012, zone: 'Central Library & Reading Hall, Swaminarayan University' },
          { lat: -0.0012, lng: 0.0008, zone: 'FET Computer Science Labs & IT Center' },
          { lat: 0.0006, lng: -0.0015, zone: 'Student Activity Centre (SAC) & Seminar Hall' },
          { lat: -0.0008, lng: -0.0011, zone: 'Campus Garden & Gazebo Study Hub' },
          { lat: 0.0015, lng: -0.0004, zone: 'Pharmacy & Health Sciences Wing' },
          { lat: -0.0003, lng: 0.0018, zone: 'Sports Complex & Pavilion Grounds' },
        ];
        const offset = offsets[index % offsets.length];

        return {
          id: m._id,
          type: 'MENTOR',
          title: m.skillId.name,
          skill: m.skillId.name,
          category: m.skillId.category,
          proficiency: m.proficiency,
          mentorName: m.userId.name,
          mentorId: m.userId._id,
          gender: m.userId.gender,
          college: m.userId.college || 'Swaminarayan University, Gandhinagar',
          campus: m.userId.college || 'Swaminarayan University, Gandhinagar',
          user: m.userId,
          zone: offset.zone,
          latitude: baseLat + offset.lat,
          longitude: baseLng + offset.lng,
          distance: `${(150 + (index * 75) % 450)}m away`,
        };
      });

    res.json({ success: true, count: nearbyPoints.length, points: nearbyPoints });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

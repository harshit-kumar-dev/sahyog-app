const Skill = require('../models/Skill');
const UserSkill = require('../models/UserSkill');

// GET /api/skills
exports.getSkills = async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = {};
    if (category && category !== 'All') {
      query.category = category;
    }
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }
    const skills = await Skill.find(query).sort({ name: 1 });
    res.json({ success: true, count: skills.length, skills });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/user-skills/my
exports.getMyUserSkills = async (req, res) => {
  try {
    const userSkills = await UserSkill.find({ userId: req.user._id }).populate('skillId');
    const teach = userSkills.filter((s) => s.type === 'TEACH');
    const learn = userSkills.filter((s) => s.type === 'LEARN');
    const coStudy = userSkills.filter((s) => s.type === 'CO_STUDY');
    res.json({ success: true, teach, learn, coStudy });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/user-skills
exports.addUserSkill = async (req, res) => {
  try {
    const { skillId, skillName, category, type, proficiency, description, pricingType, fee, shareSocials } = req.body;

    let targetSkillId = skillId;

    // If user typed a custom skill name or no skillId provided
    if (!targetSkillId && skillName) {
      let skill = await Skill.findOne({ name: { $regex: `^${skillName.trim()}$`, $options: 'i' } });
      if (!skill) {
        skill = await Skill.create({
          name: skillName.trim(),
          category: category || 'Technology',
          description: description || '',
        });
      }
      targetSkillId = skill._id;
    }

    if (!targetSkillId || !type || !['TEACH', 'LEARN', 'CO_STUDY'].includes(type)) {
      return res.status(400).json({ success: false, message: 'Valid skill and type (TEACH, LEARN, or CO_STUDY) are required.' });
    }

    // Check if already added
    const existing = await UserSkill.findOne({
      userId: req.user._id,
      skillId: targetSkillId,
      type,
    });

    if (existing) {
      existing.proficiency = proficiency || existing.proficiency;
      existing.description = description || existing.description;
      if (pricingType) existing.pricingType = pricingType;
      if (fee !== undefined) existing.fee = Number(fee) || 0;
      await existing.save();
      const populated = await existing.populate('skillId');
      return res.json({ success: true, message: 'Skill updated!', userSkill: populated });
    }

    const newUserSkill = await UserSkill.create({
      userId: req.user._id,
      skillId: targetSkillId,
      type,
      proficiency: proficiency || 'Intermediate',
      pricingType: pricingType || 'FREE',
      fee: Number(fee) || 0,
      description: description || '',
      shareSocials: shareSocials !== undefined ? shareSocials : true,
    });

    const populated = await newUserSkill.populate('skillId');
    res.status(201).json({ success: true, message: 'Skill added successfully!', userSkill: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/user-skills/:id
exports.deleteUserSkill = async (req, res) => {
  try {
    const userSkill = await UserSkill.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!userSkill) {
      return res.status(404).json({ success: false, message: 'Skill entry not found.' });
    }

    res.json({ success: true, message: 'Skill removed.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

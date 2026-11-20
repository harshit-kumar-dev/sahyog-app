const mongoose = require('mongoose');

const userSkillSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    skillId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      required: true,
    },
    type: {
      type: String,
      enum: ['TEACH', 'LEARN', 'CO_STUDY'],
      required: true,
    },
    proficiency: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
    pricingType: {
      type: String,
      enum: ['FREE', 'PAID'],
      default: 'FREE',
    },
    fee: {
      type: Number,
      default: 0,
    },
    description: {
      type: String,
      default: '',
    },
    shareSocials: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

userSkillSchema.index({ userId: 1, skillId: 1, type: 1 }, { unique: true });
userSkillSchema.index({ skillId: 1, type: 1 });

module.exports = mongoose.model('UserSkill', userSkillSchema);

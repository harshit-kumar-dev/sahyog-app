const mongoose = require('mongoose');

const learningRequestSchema = new mongoose.Schema(
  {
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    skillId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      required: true,
    },
    message: {
      type: String,
      default: 'Hey, I would love to learn this skill with you!',
      trim: true,
    },
    preferredTime: {
      type: String,
      default: 'This weekend or upcoming weekday evening',
      trim: true,
    },
    shareSocials: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected', 'Cancelled'],
      default: 'Pending',
    },
  },
  {
    timestamps: true,
  }
);

learningRequestSchema.index({ senderId: 1, receiverId: 1 });
learningRequestSchema.index({ receiverId: 1, status: 1 });

module.exports = mongoose.model('LearningRequest', learningRequestSchema);

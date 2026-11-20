const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Technology',
        'Technology & Coding',
        'Design',
        'Design & UI/UX',
        'Communication',
        'Communication & Speech',
        'Content Creation',
        'Content & Media',
        'Academics',
        'Academics & Science',
        'Music & Creative Arts',
        'Fitness & Wellness',
        'Other',
      ],
      default: 'Technology',
    },
    description: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

skillSchema.index({ category: 1, name: 1 });

module.exports = mongoose.model('Skill', skillSchema);

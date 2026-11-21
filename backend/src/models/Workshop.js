const mongoose = require('mongoose');

const workshopSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
      default: 'Technology',
    },
    skillId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
    },
    organizerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    timeString: {
      type: String,
      default: '4:00 PM - 6:00 PM',
    },
    location: {
      type: String,
      required: true,
      default: 'FET Seminar Hall, Swaminarayan University, Gandhinagar',
    },
    coordinates: {
      latitude: { type: Number, default: 23.2380 },
      longitude: { type: Number, default: 72.5310 },
    },
    maxParticipants: {
      type: Number,
      default: 30,
    },
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    status: {
      type: String,
      enum: ['Upcoming', 'Completed', 'Cancelled'],
      default: 'Upcoming',
    },
  },
  {
    timestamps: true,
  }
);

workshopSchema.index({ category: 1, date: 1 });

module.exports = mongoose.model('Workshop', workshopSchema);

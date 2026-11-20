const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
    },
    profileImage: {
      type: String,
      default: '',
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'unspecified'],
      default: 'unspecified',
    },
    socialLinks: {
      linkedin: { type: String, default: '', trim: true },
      github: { type: String, default: '', trim: true },
      leetcode: { type: String, default: '', trim: true },
      instagram: { type: String, default: '', trim: true },
      other1Name: { type: String, default: '', trim: true },
      other1Url: { type: String, default: '', trim: true },
      other2Name: { type: String, default: '', trim: true },
      other2Url: { type: String, default: '', trim: true },
    },
    college: {
      type: String,
      default: 'Swaminarayan University, Gandhinagar',
      trim: true,
    },
    campus: {
      type: String,
      default: 'Main Campus, Saij',
      trim: true,
    },
    bio: {
      type: String,
      default: 'Eager to exchange skills, teach what I know, and learn new things!',
      trim: true,
    },
    credits: {
      type: Number,
      default: 5, // Give new students 5 credits to start learning right away
    },
    sessionsTaughtCount: {
      type: Number,
      default: 0,
    },
    sessionsLearnedCount: {
      type: Number,
      default: 0,
    },
    availability: {
      type: String,
      default: 'Weekdays after 4 PM, Weekends',
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [72.6285, 23.1885], // Gandhinagar Knowledge Corridor coords
      },
      address: {
        type: String,
        default: 'DA-IICT Resource Centre (RC)',
      },
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ college: 1 });

module.exports = mongoose.model('User', userSchema);

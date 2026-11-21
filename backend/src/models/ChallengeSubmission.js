const mongoose = require('mongoose');

const challengeSubmissionSchema = new mongoose.Schema(
  {
    challengeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Challenge',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    submissionText: {
      type: String,
      required: true,
    },
    submissionLink: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Submitted', 'Reviewed', 'Accepted'],
      default: 'Submitted',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('ChallengeSubmission', challengeSubmissionSchema);

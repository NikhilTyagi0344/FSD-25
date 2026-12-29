import mongoose from 'mongoose';

export const INTERVIEW_MODES = ['Online', 'In-Person', 'Phone'];
export const INTERVIEW_STATUSES = ['Scheduled', 'Rescheduled', 'Completed', 'Cancelled'];

const interviewSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    opportunity: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Opportunity',
      required: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    scheduledAt: {
      type: Date,
      required: [true, 'Interview date and time are required.'],
    },
    durationMinutes: {
      type: Number,
      min: 15,
      max: 180,
      default: 45,
    },
    mode: {
      type: String,
      enum: INTERVIEW_MODES,
      default: 'Online',
    },
    meetingLinkOrVenue: {
      type: String,
      required: [true, 'Meeting link or interview venue is required.'],
      trim: true,
      maxlength: 400,
    },
    instructions: {
      type: String,
      trim: true,
      maxlength: 1200,
      default: '',
    },
    status: {
      type: String,
      enum: INTERVIEW_STATUSES,
      default: 'Scheduled',
    },
    scheduledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

interviewSchema.index({ student: 1, scheduledAt: 1 });
interviewSchema.index({ scheduledAt: 1, status: 1 });

export const Interview = mongoose.model('Interview', interviewSchema);

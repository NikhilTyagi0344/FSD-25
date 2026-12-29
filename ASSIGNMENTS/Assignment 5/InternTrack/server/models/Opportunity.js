import mongoose from 'mongoose';

export const OPPORTUNITY_CATEGORIES = [
  'Software Development',
  'Web Development',
  'Data Science',
  'Machine Learning',
  'Artificial Intelligence',
  'Cybersecurity',
  'Cloud Computing',
  'UI/UX Design',
  'Mobile Development',
  'Data Analytics',
  'Marketing',
  'Business Development',
];

export const WORK_MODES = ['Remote', 'On-site', 'Hybrid'];
export const EMPLOYMENT_TYPES = ['Full-time', 'Part-time'];
export const OPPORTUNITY_TYPES = ['Internship', 'Placement'];
export const OPPORTUNITY_STATUSES = ['Open', 'Closed', 'Draft'];

const opportunitySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required.'],
      trim: true,
      maxlength: 140,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    companyName: {
      type: String,
      required: true,
      trim: true,
    },
    opportunityType: {
      type: String,
      enum: OPPORTUNITY_TYPES,
      default: 'Internship',
    },
    category: {
      type: String,
      enum: OPPORTUNITY_CATEGORIES,
      required: [true, 'Job category is required.'],
    },
    description: {
      type: String,
      required: [true, 'Opportunity description is required.'],
      trim: true,
    },
    responsibilities: {
      type: [String],
      default: [],
    },
    requiredSkills: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one required skill must be listed.',
      },
    },
    location: {
      type: String,
      required: [true, 'Location is required.'],
      trim: true,
    },
    workMode: {
      type: String,
      enum: WORK_MODES,
      required: [true, 'Work mode is required.'],
    },
    employmentType: {
      type: String,
      enum: EMPLOYMENT_TYPES,
      default: 'Full-time',
    },
    durationMonths: {
      type: Number,
      min: 1,
      max: 24,
      default: 6,
    },
    stipendMonthly: {
      type: Number,
      min: 0,
      default: 0,
    },
    salaryPackageLpa: {
      type: Number,
      min: 0,
      default: 0,
    },
    minCgpa: {
      type: Number,
      min: 0,
      max: 10,
      default: 6.0,
    },
    eligibleBranches: {
      type: [String],
      default: ['CSE', 'IT', 'ECE', 'AI & DS'],
    },
    eligibleGraduationYears: {
      type: [Number],
      default: [2026, 2027, 2028],
    },
    positions: {
      type: Number,
      min: 1,
      default: 1,
    },
    deadline: {
      type: Date,
      required: [true, 'Application deadline is required.'],
    },
    status: {
      type: String,
      enum: OPPORTUNITY_STATUSES,
      default: 'Open',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

opportunitySchema.index({ opportunityType: 1, status: 1, deadline: 1 });
opportunitySchema.index({ category: 1, workMode: 1, location: 1 });
opportunitySchema.index({ stipendMonthly: -1, createdAt: -1 });
opportunitySchema.index({
  title: 'text',
  companyName: 'text',
  description: 'text',
  requiredSkills: 'text',
  location: 'text',
});

export const Opportunity = mongoose.model('Opportunity', opportunitySchema);

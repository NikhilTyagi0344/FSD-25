import mongoose from 'mongoose';

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Company name is required.'],
      trim: true,
      unique: true,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    industry: {
      type: String,
      required: [true, 'Industry is required.'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Headquarters / primary location is required.'],
      trim: true,
    },
    website: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Company description is required.'],
      trim: true,
      maxlength: 1500,
    },
    companySize: {
      type: String,
      trim: true,
      default: '50-200 employees',
    },
    foundedYear: {
      type: Number,
      default: 2020,
    },
    logoInitials: {
      type: String,
      trim: true,
      maxlength: 4,
      default: 'CO',
    },
    logoColor: {
      type: String,
      trim: true,
      default: '#2563EB',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

companySchema.index({ name: 'text', industry: 'text', location: 'text' });

export const Company = mongoose.model('Company', companySchema);

import mongoose from 'mongoose';

const resumeSubSchema = new mongoose.Schema(
  {
    fileId: { type: mongoose.Schema.Types.ObjectId, required: true },
    filename: { type: String, required: true, trim: true },
    originalName: { type: String, required: true, trim: true },
    sizeBytes: { type: Number, required: true },
    isDefault: { type: Boolean, default: false },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required.'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters.'],
      maxlength: [100, 'Name cannot exceed 100 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required.'],
      trim: true,
      lowercase: true,
      unique: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address.'],
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
    },
    rollNumber: {
      type: String,
      trim: true,
      uppercase: true,
      sparse: true,
      unique: true,
    },
    branch: {
      type: String,
      trim: true,
      default: '',
    },
    academicYear: {
      type: String,
      trim: true,
      default: '',
    },
    graduationYear: {
      type: Number,
      min: 2024,
      max: 2032,
      default: null,
    },
    cgpa: {
      type: Number,
      min: [0, 'CGPA cannot be negative.'],
      max: [10, 'CGPA cannot exceed 10.0.'],
      default: null,
    },
    skills: {
      type: [String],
      default: [],
    },
    preferredRoles: {
      type: [String],
      default: [],
    },
    preferredLocations: {
      type: [String],
      default: [],
    },
    workModePreference: {
      type: String,
      enum: ['Remote', 'On-site', 'Hybrid', 'Any'],
      default: 'Any',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 600,
      default: '',
    },
    githubUrl: {
      type: String,
      trim: true,
      default: '',
    },
    linkedinUrl: {
      type: String,
      trim: true,
      default: '',
    },
    portfolioUrl: {
      type: String,
      trim: true,
      default: '',
    },
    resumes: {
      type: [resumeSubSchema],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ role: 1, branch: 1, graduationYear: 1 });

/**
 * Computes profile completion percentage (0-100) from actual completed profile fields.
 */
export function calculateProfileCompletion(user) {
  if (!user || user.role === 'admin') {
    return { percentage: 100, missingFields: [] };
  }

  const checks = [
    { key: 'name', label: 'Full Name', done: Boolean(user.name?.trim()) },
    { key: 'email', label: 'College Email', done: Boolean(user.email?.trim()) },
    { key: 'rollNumber', label: 'Roll Number', done: Boolean(user.rollNumber?.trim()) },
    { key: 'branch', label: 'Branch', done: Boolean(user.branch?.trim()) },
    { key: 'academicYear', label: 'Academic Year', done: Boolean(user.academicYear?.trim()) },
    { key: 'graduationYear', label: 'Graduation Year', done: Number.isFinite(Number(user.graduationYear)) && Number(user.graduationYear) >= 2024 },
    { key: 'cgpa', label: 'CGPA', done: user.cgpa !== null && user.cgpa !== undefined && Number(user.cgpa) > 0 },
    { key: 'skills', label: 'Technical Skills', done: Array.isArray(user.skills) && user.skills.length > 0 },
    { key: 'preferredRoles', label: 'Preferred Job Roles', done: Array.isArray(user.preferredRoles) && user.preferredRoles.length > 0 },
    { key: 'preferredLocations', label: 'Preferred Locations', done: Array.isArray(user.preferredLocations) && user.preferredLocations.length > 0 },
    { key: 'profiles', label: 'GitHub / LinkedIn / Portfolio Link', done: Boolean(user.githubUrl?.trim() || user.linkedinUrl?.trim() || user.portfolioUrl?.trim()) },
    { key: 'resumes', label: 'PDF Resume Upload', done: Array.isArray(user.resumes) && user.resumes.length > 0 },
  ];

  const completedCount = checks.filter((item) => item.done).length;
  const percentage = Math.round((completedCount / checks.length) * 100);
  const missingFields = checks.filter((item) => !item.done).map((item) => item.label);

  return { percentage, missingFields };
}

userSchema.methods.toSafeObject = function toSafeObject() {
  const obj = this.toObject({ virtuals: false });
  delete obj.passwordHash;
  const completion = calculateProfileCompletion(obj);
  return {
    ...obj,
    profileCompletion: completion.percentage,
    missingProfileFields: completion.missingFields,
  };
};

export const User = mongoose.model('User', userSchema);

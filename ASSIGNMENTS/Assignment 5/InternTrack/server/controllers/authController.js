import bcrypt from 'bcrypt';
import { User } from '../models/User.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { clearAuthCookie, setAuthCookie, signAuthToken } from '../utils/jwt.js';
import { issueCsrfToken } from '../middleware/csrfMiddleware.js';
import { createNotification } from '../services/notificationService.js';
import { logActivity } from '../services/activityService.js';

export const getCsrfToken = asyncHandler(async (req, res) => {
  const csrfToken = issueCsrfToken(req, res);
  res.status(200).json({ success: true, csrfToken });
});

export const registerStudent = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    rollNumber,
    password,
    branch = '',
    academicYear = '',
    graduationYear = null,
    cgpa = null,
  } = req.body;

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedRoll = rollNumber.trim().toUpperCase();

  const existingEmail = await User.findOne({ email: normalizedEmail }).lean();
  if (existingEmail) {
    throw new ApiError(409, 'An account with this email address already exists.');
  }

  const existingRoll = await User.findOne({ rollNumber: normalizedRoll }).lean();
  if (existingRoll) {
    throw new ApiError(409, 'A student with this roll number is already registered.');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  // Public registration strictly creates a student account regardless of request body
  const student = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    rollNumber: normalizedRoll,
    passwordHash,
    role: 'student',
    branch: branch.trim(),
    academicYear: academicYear.trim(),
    graduationYear: graduationYear ? Number(graduationYear) : null,
    cgpa: cgpa !== null && cgpa !== '' ? Number(cgpa) : null,
    lastLoginAt: new Date(),
  });

  const token = signAuthToken(student);
  setAuthCookie(res, token);
  issueCsrfToken(req, res);

  await createNotification({
    recipient: student._id,
    type: 'profile_reminder',
    title: 'Welcome to InternTrack! Complete your student profile',
    message:
      'Add your technical skills, CGPA, and upload a PDF resume to unlock tailored opportunity recommendations.',
    link: '/student/profile/edit',
    dedupeKey: `welcome_${student._id}`,
  });

  await logActivity({
    actor: student,
    action: 'STUDENT_REGISTERED',
    entityType: 'User',
    entityId: student._id,
    details: `${student.name} (${student.rollNumber}) registered`,
  });

  res.status(201).json({
    success: true,
    message: 'Student account created successfully.',
    user: student.toSafeObject(),
  });
});

export const loginStudent = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
  if (!user || user.role !== 'student') {
    throw new ApiError(401, 'Invalid student email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your student account has been deactivated. Contact placement cell.');
  }

  const passwordOk = await bcrypt.compare(password, user.passwordHash);
  if (!passwordOk) {
    throw new ApiError(401, 'Invalid student email or password.');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signAuthToken(user);
  setAuthCookie(res, token);
  issueCsrfToken(req, res);

  res.status(200).json({
    success: true,
    message: 'Welcome back to InternTrack.',
    user: user.toSafeObject(),
  });
});

export const loginAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const admin = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
  if (!admin || admin.role !== 'admin') {
    throw new ApiError(401, 'Invalid administrator credentials.');
  }

  if (!admin.isActive) {
    throw new ApiError(403, 'Administrator account is inactive.');
  }

  const passwordOk = await bcrypt.compare(password, admin.passwordHash);
  if (!passwordOk) {
    throw new ApiError(401, 'Invalid administrator credentials.');
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  const token = signAuthToken(admin);
  setAuthCookie(res, token);
  issueCsrfToken(req, res);

  await logActivity({
    actor: admin,
    action: 'ADMIN_LOGIN',
    entityType: 'User',
    entityId: admin._id,
    details: 'Placement administrator signed in',
  });

  res.status(200).json({
    success: true,
    message: 'Administrator session started.',
    user: admin.toSafeObject(),
  });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user.toSafeObject(),
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+passwordHash');

  const matches = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!matches) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.passwordHash = await bcrypt.hash(newPassword, 10);
  await user.save();

  await logActivity({
    actor: user,
    action: 'PASSWORD_CHANGED',
    entityType: 'User',
    entityId: user._id,
    details: 'User updated account password',
  });

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});

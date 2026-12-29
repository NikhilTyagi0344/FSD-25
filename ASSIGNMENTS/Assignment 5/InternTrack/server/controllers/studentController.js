import { Application } from '../models/Application.js';
import { Interview } from '../models/Interview.js';
import { Notification } from '../models/Notification.js';
import { Opportunity } from '../models/Opportunity.js';
import { SavedOpportunity } from '../models/SavedOpportunity.js';
import { User } from '../models/User.js';
import { asyncHandler } from '../utils/ApiError.js';
import { scoreOpportunityForStudent } from '../services/recommendationService.js';

export const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user.toSafeObject(),
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = [
    'name',
    'branch',
    'academicYear',
    'graduationYear',
    'cgpa',
    'skills',
    'preferredRoles',
    'preferredLocations',
    'workModePreference',
    'phone',
    'bio',
    'githubUrl',
    'linkedinUrl',
    'portfolioUrl',
  ];

  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  // Normalize comma-separated or array skill/preference inputs cleanly
  for (const listField of ['skills', 'preferredRoles', 'preferredLocations']) {
    if (updates[listField] !== undefined) {
      const arr = Array.isArray(updates[listField])
        ? updates[listField]
        : String(updates[listField]).split(',');
      updates[listField] = [...new Set(arr.map((v) => String(v).trim()).filter(Boolean))];
    }
  }

  if (updates.cgpa !== undefined && updates.cgpa !== '' && updates.cgpa !== null) {
    updates.cgpa = Number(updates.cgpa);
  }
  if (updates.graduationYear !== undefined && updates.graduationYear !== '' && updates.graduationYear !== null) {
    updates.graduationYear = Number(updates.graduationYear);
  }

  const updated = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Student profile updated successfully.',
    user: updated.toSafeObject(),
  });
});

export const getStudentDashboard = asyncHandler(async (req, res) => {
  const studentId = req.user._id;
  const now = new Date();
  const safeUser = req.user.toSafeObject();

  const [applications, upcomingInterviews, savedCount, notifications, openOpportunities] =
    await Promise.all([
      Application.find({ student: studentId })
        .populate('opportunity', 'title opportunityType location workMode stipendMonthly salaryPackageLpa deadline')
        .populate('company', 'name logoInitials logoColor')
        .sort({ updatedAt: -1 })
        .lean(),
      Interview.find({
        student: studentId,
        status: { $in: ['Scheduled', 'Rescheduled'] },
        scheduledAt: { $gte: now },
      })
        .populate('opportunity', 'title opportunityType')
        .populate('company', 'name logoInitials logoColor')
        .sort({ scheduledAt: 1 })
        .limit(5)
        .lean(),
      SavedOpportunity.countDocuments({ student: studentId }),
      Notification.find({ recipient: studentId }).sort({ createdAt: -1 }).limit(6).lean(),
      Opportunity.find({ status: 'Open', deadline: { $gte: now } })
        .populate('company', 'name logoInitials logoColor location industry')
        .sort({ createdAt: -1 })
        .lean(),
    ]);

  const statusBreakdownMap = new Map();
  for (const app of applications) {
    statusBreakdownMap.set(app.status, (statusBreakdownMap.get(app.status) || 0) + 1);
  }

  const appliedOpportunityIds = new Set(applications.map((a) => String(a.opportunity?._id || a.opportunity)));

  const recommendations = openOpportunities
    .filter((opp) => !appliedOpportunityIds.has(String(opp._id)))
    .map((opp) => ({
      ...opp,
      recommendation: scoreOpportunityForStudent(safeUser, opp),
    }))
    .filter((item) => item.recommendation.eligibilityMet)
    .sort((a, b) => b.recommendation.matchPercentage - a.recommendation.matchPercentage)
    .slice(0, 6);

  const upcomingDeadlines = openOpportunities
    .filter((opp) => !appliedOpportunityIds.has(String(opp._id)))
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 5);

  const unreadNotifications = await Notification.countDocuments({
    recipient: studentId,
    isRead: false,
  });

  res.status(200).json({
    success: true,
    metrics: {
      totalApplications: applications.length,
      shortlisted: statusBreakdownMap.get('Shortlisted') || 0,
      interviewsScheduled:
        (statusBreakdownMap.get('Interview Scheduled') || 0) + upcomingInterviews.length > 0
          ? upcomingInterviews.length || statusBreakdownMap.get('Interview Scheduled') || 0
          : 0,
      selected: statusBreakdownMap.get('Selected') || 0,
      savedOpportunities: savedCount,
      profileCompletion: safeUser.profileCompletion,
      unreadNotifications,
    },
    statusChart: Array.from(statusBreakdownMap.entries()).map(([status, count]) => ({
      status,
      count,
    })),
    recentApplications: applications.slice(0, 5),
    upcomingInterviews,
    recommendations,
    upcomingDeadlines,
    notifications,
  });
});

export const getRecommendations = asyncHandler(async (req, res) => {
  const safeUser = req.user.toSafeObject();
  const now = new Date();

  const [openOpportunities, appliedIds] = await Promise.all([
    Opportunity.find({ status: 'Open', deadline: { $gte: now } })
      .populate('company', 'name slug logoInitials logoColor location industry')
      .sort({ createdAt: -1 })
      .lean(),
    Application.find({ student: req.user._id }).distinct('opportunity'),
  ]);

  const appliedSet = new Set(appliedIds.map(String));

  const evaluated = openOpportunities.map((opp) => ({
    ...opp,
    alreadyApplied: appliedSet.has(String(opp._id)),
    recommendation: scoreOpportunityForStudent(safeUser, opp),
  }));

  const eligible = evaluated
    .filter((item) => item.recommendation.eligibilityMet)
    .sort((a, b) => b.recommendation.matchPercentage - a.recommendation.matchPercentage);

  const recentlyAdded = [...eligible]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 8);

  res.status(200).json({
    success: true,
    recommended: eligible.slice(0, 12),
    eligibleCount: eligible.length,
    recentlyAdded,
  });
});

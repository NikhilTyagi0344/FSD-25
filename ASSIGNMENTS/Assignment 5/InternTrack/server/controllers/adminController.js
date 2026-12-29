import mongoose from 'mongoose';
import { ActivityLog } from '../models/ActivityLog.js';
import { Application, APPLICATION_STATUSES } from '../models/Application.js';
import { Company } from '../models/Company.js';
import { Interview } from '../models/Interview.js';
import { Opportunity } from '../models/Opportunity.js';
import { User } from '../models/User.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { logActivity } from '../services/activityService.js';
import { createNotification, notifyStudentsBulk } from '../services/notificationService.js';

const STATUS_NOTIFICATION_META = {
  'Under Review': {
    type: 'application_review',
    title: 'Application Under Review',
  },
  Shortlisted: {
    type: 'application_shortlisted',
    title: 'Congratulations! You Have Been Shortlisted',
  },
  'Interview Scheduled': {
    type: 'interview_scheduled',
    title: 'Interview Stage Reached',
  },
  Selected: {
    type: 'application_selected',
    title: 'Offer / Selection Update',
  },
  Rejected: {
    type: 'application_rejected',
    title: 'Application Status Update',
  },
};

function sanitizeCsvCell(value) {
  const str = String(value ?? '');
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export const getAdminDashboard = asyncHandler(async (_req, res) => {
  const now = new Date();

  const [
    totalStudents,
    totalCompanies,
    activeInternships,
    activeDrives,
    totalApplications,
    shortlistedStudents,
    scheduledInterviews,
    selectedStudents,
    recentApplications,
    recentLogs,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    Company.countDocuments({ isActive: true }),
    Opportunity.countDocuments({ opportunityType: 'Internship', status: 'Open', deadline: { $gte: now } }),
    Opportunity.countDocuments({ opportunityType: 'Placement', status: 'Open', deadline: { $gte: now } }),
    Application.countDocuments(),
    Application.countDocuments({ status: 'Shortlisted' }),
    Interview.countDocuments({ status: { $in: ['Scheduled', 'Rescheduled'] } }),
    Application.countDocuments({ status: 'Selected' }),
    Application.find()
      .populate('student', 'name email rollNumber branch cgpa')
      .populate('opportunity', 'title opportunityType companyName')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    ActivityLog.find().sort({ createdAt: -1 }).limit(10).lean(),
  ]);

  res.status(200).json({
    success: true,
    metrics: {
      totalStudents,
      totalCompanies,
      activeInternships,
      activeDrives,
      totalApplications,
      shortlistedStudents,
      scheduledInterviews,
      selectedStudents,
    },
    recentApplications,
    recentLogs,
  });
});

export const getAdminStudents = asyncHandler(async (req, res) => {
  const { q = '', branch = '', graduationYear = '' } = req.query;
  const filter = { role: 'student' };

  if (q.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { rollNumber: regex }, { skills: regex }];
  }
  if (branch.trim()) {
    filter.branch = new RegExp(`^${branch.trim()}$`, 'i');
  }
  if (graduationYear.trim() && !Number.isNaN(Number(graduationYear))) {
    filter.graduationYear = Number(graduationYear);
  }

  const students = await User.find(filter).sort({ createdAt: -1 }).lean();
  res.status(200).json({
    success: true,
    count: students.length,
    students,
  });
});

export const toggleStudentStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid student ID.');
  }

  const student = await User.findOne({ _id: id, role: 'student' });
  if (!student) {
    throw new ApiError(404, 'Student account not found.');
  }

  student.isActive = !student.isActive;
  await student.save();

  await logActivity({
    actor: req.user,
    action: student.isActive ? 'STUDENT_ACTIVATED' : 'STUDENT_DEACTIVATED',
    entityType: 'User',
    entityId: student._id,
    details: `${student.name} (${student.rollNumber}) status set to ${student.isActive ? 'Active' : 'Inactive'}`,
  });

  res.status(200).json({
    success: true,
    message: `Student account ${student.isActive ? 'activated' : 'deactivated'}.`,
    student: student.toSafeObject(),
  });
});

export const getAdminApplications = asyncHandler(async (req, res) => {
  const { status = '', opportunityId = '', q = '' } = req.query;
  const filter = {};

  if (status.trim()) {
    filter.status = status.trim();
  }
  if (opportunityId.trim() && mongoose.Types.ObjectId.isValid(opportunityId)) {
    filter.opportunity = opportunityId;
  }

  let applications = await Application.find(filter)
    .populate('student', 'name email rollNumber branch graduationYear cgpa skills')
    .populate('opportunity', 'title opportunityType category companyName stipendMonthly salaryPackageLpa')
    .populate('company', 'name logoInitials logoColor')
    .sort({ createdAt: -1 })
    .lean();

  if (q.trim()) {
    const query = q.trim().toLowerCase();
    applications = applications.filter(
      (app) =>
        app.student?.name?.toLowerCase().includes(query) ||
        app.student?.rollNumber?.toLowerCase().includes(query) ||
        app.opportunity?.title?.toLowerCase().includes(query) ||
        app.opportunity?.companyName?.toLowerCase().includes(query)
    );
  }

  res.status(200).json({
    success: true,
    count: applications.length,
    applications,
  });
});

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, note = '', adminRemarks = '' } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid application ID.');
  }

  if (!APPLICATION_STATUSES.includes(status) || status === 'Withdrawn') {
    throw new ApiError(400, 'Invalid administrator status transition.');
  }

  const application = await Application.findById(id)
    .populate('opportunity', 'title companyName')
    .populate('student', 'name email');

  if (!application) {
    throw new ApiError(404, 'Application record not found.');
  }

  if (application.status === 'Withdrawn') {
    throw new ApiError(400, 'Cannot modify an application already withdrawn by the student.');
  }

  application.status = status;
  if (adminRemarks !== undefined) {
    application.adminRemarks = String(adminRemarks).trim();
  }
  application.statusHistory.push({
    status,
    note: note.trim() || `Status updated to ${status} by Placement Cell.`,
    updatedBy: req.user._id,
    updatedAt: new Date(),
  });
  await application.save();

  const notifMeta = STATUS_NOTIFICATION_META[status] || {
    type: 'application_review',
    title: 'Application Status Updated',
  };

  await createNotification({
    recipient: application.student._id,
    type: notifMeta.type,
    title: `${notifMeta.title}: ${application.opportunity?.title}`,
    message: `${application.opportunity?.companyName} updated your application status to "${status}". ${note}`.trim(),
    link: `/student/applications/${application._id}`,
    dedupeKey: `app_status_${application._id}_${status}_${application.statusHistory.length}`,
  });

  await logActivity({
    actor: req.user,
    action: 'APPLICATION_STATUS_UPDATED',
    entityType: 'Application',
    entityId: application._id,
    details: `${application.student.name} -> ${application.opportunity?.title}: ${status}`,
  });

  res.status(200).json({
    success: true,
    message: `Application status updated to ${status}.`,
    application,
  });
});

export const getPlacementAnalytics = asyncHandler(async (_req, res) => {
  const [
    monthlyTrend,
    statusDistribution,
    branchDistribution,
    categoryDistribution,
    companyWiseApplications,
    topSkills,
    selectionSummary,
  ] = await Promise.all([
    Application.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          applications: { $sum: 1 },
          selected: {
            $sum: { $cond: [{ $eq: ['$status', 'Selected'] }, 1, 0] },
          },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]),
    Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Application.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'student',
          foreignField: '_id',
          as: 'studentDoc',
        },
      },
      { $unwind: '$studentDoc' },
      {
        $group: {
          _id: { $ifNull: ['$studentDoc.branch', 'Unspecified'] },
          applications: { $sum: 1 },
          selected: { $sum: { $cond: [{ $eq: ['$status', 'Selected'] }, 1, 0] } },
        },
      },
      { $sort: { applications: -1 } },
    ]),
    Opportunity.aggregate([
      { $group: { _id: '$category', opportunities: { $sum: 1 } } },
      { $sort: { opportunities: -1 } },
    ]),
    Application.aggregate([
      {
        $lookup: {
          from: 'companies',
          localField: 'company',
          foreignField: '_id',
          as: 'companyDoc',
        },
      },
      { $unwind: '$companyDoc' },
      {
        $group: {
          _id: '$companyDoc.name',
          applications: { $sum: 1 },
          shortlisted: {
            $sum: {
              $cond: [
                { $in: ['$status', ['Shortlisted', 'Interview Scheduled', 'Selected']] },
                1,
                0,
              ],
            },
          },
        },
      },
      { $sort: { applications: -1 } },
      { $limit: 10 },
    ]),
    Opportunity.aggregate([
      { $unwind: '$requiredSkills' },
      { $group: { _id: '$requiredSkills', demandCount: { $sum: 1 } } },
      { $sort: { demandCount: -1 } },
      { $limit: 12 },
    ]),
    Application.aggregate([
      {
        $group: {
          _id: null,
          totalApplications: { $sum: 1 },
          selectedCount: { $sum: { $cond: [{ $eq: ['$status', 'Selected'] }, 1, 0] } },
          shortlistedCount: { $sum: { $cond: [{ $eq: ['$status', 'Shortlisted'] }, 1, 0] } },
          interviewCount: {
            $sum: { $cond: [{ $eq: ['$status', 'Interview Scheduled'] }, 1, 0] },
          },
        },
      },
    ]),
  ]);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  res.status(200).json({
    success: true,
    analytics: {
      monthlyApplications: monthlyTrend.map((m) => ({
        label: `${monthNames[(m._id.month - 1) % 12]} ${m._id.year}`,
        applications: m.applications,
        selected: m.selected,
      })),
      statusDistribution: statusDistribution.map((s) => ({ status: s._id, count: s.count })),
      branchDistribution: branchDistribution.map((b) => ({
        branch: b._id || 'Unspecified',
        applications: b.applications,
        selected: b.selected,
      })),
      categoryDistribution: categoryDistribution.map((c) => ({
        category: c._id,
        opportunities: c.opportunities,
      })),
      companyWiseApplications: companyWiseApplications.map((c) => ({
        company: c._id,
        applications: c.applications,
        shortlisted: c.shortlisted,
      })),
      topSkills: topSkills.map((s) => ({ skill: s._id, demandCount: s.demandCount })),
      selectionStats: selectionSummary[0] || {
        totalApplications: 0,
        selectedCount: 0,
        shortlistedCount: 0,
        interviewCount: 0,
      },
    },
  });
});

export const exportApplicationsCsv = asyncHandler(async (req, res) => {
  const applications = await Application.find()
    .populate('student', 'name email rollNumber branch graduationYear cgpa')
    .populate('opportunity', 'title opportunityType companyName location workMode')
    .sort({ createdAt: -1 })
    .lean();

  const headers = [
    'Application ID',
    'Student Name',
    'Roll Number',
    'Email',
    'Branch',
    'Graduation Year',
    'CGPA',
    'Opportunity Title',
    'Type',
    'Company',
    'Work Mode',
    'Location',
    'Status',
    'Submitted Date',
  ];

  const rows = applications.map((app) => [
    app._id,
    app.student?.name || '',
    app.student?.rollNumber || '',
    app.student?.email || '',
    app.student?.branch || '',
    app.student?.graduationYear || '',
    app.student?.cgpa ?? '',
    app.opportunity?.title || '',
    app.opportunity?.opportunityType || '',
    app.opportunity?.companyName || '',
    app.opportunity?.workMode || '',
    app.opportunity?.location || '',
    app.status,
    new Date(app.createdAt).toISOString(),
  ]);

  const csvContent = [headers, ...rows]
    .map((line) => line.map(sanitizeCsvCell).join(','))
    .join('\r\n');

  await logActivity({
    actor: req.user,
    action: 'REPORT_EXPORTED_CSV',
    entityType: 'Application',
    details: `Exported ${applications.length} application records to CSV`,
  });

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="interntrack-applications.csv"');
  res.status(200).send(csvContent);
});

export const broadcastNotification = asyncHandler(async (req, res) => {
  const { title, message, branch = '' } = req.body;
  const studentFilter = { role: 'student', isActive: true };
  if (branch.trim()) {
    studentFilter.branch = new RegExp(`^${branch.trim()}$`, 'i');
  }

  const students = await User.find(studentFilter).select('_id').lean();
  const batchKey = Date.now();
  await notifyStudentsBulk(
    students.map((s) => s._id),
    (studentId) => ({
      type: 'admin_broadcast',
      title: title.trim(),
      message: message.trim(),
      link: '/student/notifications',
      dedupeKey: `broadcast_${batchKey}_${studentId}`,
    })
  );

  await logActivity({
    actor: req.user,
    action: 'NOTIFICATION_BROADCAST',
    entityType: 'Notification',
    details: `Sent "${title.trim()}" to ${students.length} students`,
  });

  res.status(201).json({
    success: true,
    message: `Notification sent to ${students.length} student(s).`,
    recipientCount: students.length,
  });
});

export const getActivityLogs = asyncHandler(async (_req, res) => {
  const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(50).lean();
  res.status(200).json({
    success: true,
    logs,
  });
});

import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { Interview } from '../models/Interview.js';
import { Opportunity } from '../models/Opportunity.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { logActivity } from '../services/activityService.js';
import { createNotification } from '../services/notificationService.js';
import { evaluateEligibility } from '../services/recommendationService.js';

const WITHDRAWABLE_STATUSES = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled'];

export const submitApplication = asyncHandler(async (req, res) => {
  const { opportunityId, resumeFileId, coverLetter = '' } = req.body;

  if (!mongoose.Types.ObjectId.isValid(opportunityId)) {
    throw new ApiError(400, 'Invalid opportunity identifier.');
  }

  const opportunity = await Opportunity.findById(opportunityId);
  if (!opportunity) {
    throw new ApiError(404, 'Opportunity not found.');
  }

  const eligibility = evaluateEligibility(req.user, opportunity);
  if (!eligibility.eligible) {
    throw new ApiError(400, eligibility.reasons[0], eligibility.reasons);
  }

  // Prevent duplicate submission cleanly before insertion
  const duplicate = await Application.findOne({
    student: req.user._id,
    opportunity: opportunity._id,
  }).lean();
  if (duplicate) {
    throw new ApiError(409, 'You have already applied for this opportunity.');
  }

  // Resolve and verify the student's chosen or default GridFS resume
  const studentResumes = req.user.resumes || [];
  let chosenResume = null;
  if (resumeFileId) {
    chosenResume = studentResumes.find((r) => String(r.fileId) === String(resumeFileId));
    if (!chosenResume) {
      throw new ApiError(403, 'Selected resume does not belong to your account.');
    }
  } else {
    chosenResume = studentResumes.find((r) => r.isDefault) || studentResumes[0];
  }

  if (!chosenResume) {
    throw new ApiError(400, 'Please upload a PDF resume before submitting your application.');
  }

  const application = await Application.create({
    student: req.user._id,
    opportunity: opportunity._id,
    company: opportunity.company,
    resumeFileId: chosenResume.fileId,
    resumeFilename: chosenResume.filename,
    coverLetter: coverLetter.trim(),
    status: 'Applied',
    statusHistory: [
      {
        status: 'Applied',
        note: 'Application submitted via InternTrack.',
        updatedBy: req.user._id,
        updatedAt: new Date(),
      },
    ],
    eligibilitySnapshot: {
      cgpa: req.user.cgpa,
      branch: req.user.branch,
      graduationYear: req.user.graduationYear,
      met: true,
    },
  });

  await createNotification({
    recipient: req.user._id,
    type: 'application_submitted',
    title: `Application Submitted: ${opportunity.title}`,
    message: `Your application to ${opportunity.companyName} for ${opportunity.title} has been received.`,
    link: `/student/applications/${application._id}`,
    dedupeKey: `app_submit_${application._id}`,
  });

  await logActivity({
    actor: req.user,
    action: 'APPLICATION_SUBMITTED',
    entityType: 'Application',
    entityId: application._id,
    details: `Applied to ${opportunity.title} at ${opportunity.companyName}`,
  });

  res.status(201).json({
    success: true,
    message: 'Application submitted successfully.',
    application,
  });
});

export const getMyApplications = asyncHandler(async (req, res) => {
  const { status = '' } = req.query;
  const filter = { student: req.user._id };
  if (status.trim()) {
    filter.status = status.trim();
  }

  const applications = await Application.find(filter)
    .populate(
      'opportunity',
      'title opportunityType category location workMode stipendMonthly salaryPackageLpa deadline status'
    )
    .populate('company', 'name slug logoInitials logoColor location')
    .sort({ createdAt: -1 })
    .lean();

  const interviews = await Interview.find({ student: req.user._id }).lean();
  const interviewMap = new Map(interviews.map((i) => [String(i.application), i]));

  const enriched = applications.map((app) => ({
    ...app,
    interview: interviewMap.get(String(app._id)) || null,
  }));

  res.status(200).json({
    success: true,
    count: enriched.length,
    applications: enriched,
  });
});

export const getApplicationById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid application ID.');
  }

  const application = await Application.findById(id)
    .populate('student', 'name email rollNumber branch academicYear graduationYear cgpa skills githubUrl linkedinUrl')
    .populate('opportunity')
    .populate('company')
    .lean();

  if (!application) {
    throw new ApiError(404, 'Application record not found.');
  }

  if (req.user.role === 'student' && String(application.student._id) !== String(req.user._id)) {
    throw new ApiError(403, 'You are not authorized to view this application.');
  }

  const interviews = await Interview.find({ application: application._id })
    .sort({ scheduledAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    application,
    interviews,
  });
});

export const withdrawApplication = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid application ID.');
  }

  const application = await Application.findById(id).populate('opportunity', 'title companyName');
  if (!application) {
    throw new ApiError(404, 'Application not found.');
  }

  if (String(application.student) !== String(req.user._id)) {
    throw new ApiError(403, 'You cannot modify another student’s application.');
  }

  if (!WITHDRAWABLE_STATUSES.includes(application.status)) {
    throw new ApiError(
      400,
      `Applications with status "${application.status}" cannot be withdrawn.`
    );
  }

  application.status = 'Withdrawn';
  application.statusHistory.push({
    status: 'Withdrawn',
    note: req.body?.reason?.trim() || 'Withdrawn by student.',
    updatedBy: req.user._id,
    updatedAt: new Date(),
  });
  await application.save();

  // Cancel any open scheduled interviews linked to this withdrawn application
  await Interview.updateMany(
    { application: application._id, status: { $in: ['Scheduled', 'Rescheduled'] } },
    { status: 'Cancelled' }
  );

  await createNotification({
    recipient: req.user._id,
    type: 'application_withdrawn',
    title: `Application Withdrawn: ${application.opportunity?.title || 'Opportunity'}`,
    message: `You withdrew your application for ${application.opportunity?.title || 'this role'}.`,
    link: `/student/applications/${application._id}`,
    dedupeKey: `app_withdraw_${application._id}`,
  });

  await logActivity({
    actor: req.user,
    action: 'APPLICATION_WITHDRAWN',
    entityType: 'Application',
    entityId: application._id,
    details: `Withdrew application for ${application.opportunity?.title}`,
  });

  res.status(200).json({
    success: true,
    message: 'Application withdrawn successfully.',
    application,
  });
});

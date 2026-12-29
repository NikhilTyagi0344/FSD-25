import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { Interview } from '../models/Interview.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { logActivity } from '../services/activityService.js';
import { createNotification } from '../services/notificationService.js';

function formatIST(dateValue) {
  return new Date(dateValue).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

/**
 * Checks whether a student already has another active interview overlapping the requested slot.
 */
async function ensureNoSchedulingConflict({ studentId, scheduledAt, durationMinutes, excludeInterviewId = null }) {
  const startMs = new Date(scheduledAt).getTime();
  const durationMs = Number(durationMinutes || 45) * 60 * 1000;
  const endMs = startMs + durationMs;

  const query = {
    student: studentId,
    status: { $in: ['Scheduled', 'Rescheduled'] },
  };
  if (excludeInterviewId) {
    query._id = { $ne: excludeInterviewId };
  }

  const existing = await Interview.find(query).lean();
  for (const item of existing) {
    const itemStart = new Date(item.scheduledAt).getTime();
    const itemEnd = itemStart + Number(item.durationMinutes || 45) * 60 * 1000;
    const overlaps = startMs < itemEnd && endMs > itemStart;
    if (overlaps) {
      throw new ApiError(
        409,
        `Scheduling conflict: Student already has an interview at ${formatIST(item.scheduledAt)} IST.`
      );
    }
  }
}

export const getMyInterviews = asyncHandler(async (req, res) => {
  const interviews = await Interview.find({ student: req.user._id })
    .populate('opportunity', 'title opportunityType location workMode')
    .populate('company', 'name logoInitials logoColor')
    .sort({ scheduledAt: 1 })
    .lean();

  res.status(200).json({
    success: true,
    count: interviews.length,
    interviews,
  });
});

export const getAllInterviews = asyncHandler(async (req, res) => {
  const { status = '' } = req.query;
  const filter = {};
  if (status.trim()) {
    filter.status = status.trim();
  }

  const interviews = await Interview.find(filter)
    .populate('student', 'name email rollNumber branch')
    .populate('opportunity', 'title opportunityType')
    .populate('company', 'name logoInitials logoColor')
    .sort({ scheduledAt: 1 })
    .lean();

  res.status(200).json({
    success: true,
    count: interviews.length,
    interviews,
  });
});

export const scheduleInterview = asyncHandler(async (req, res) => {
  const {
    applicationId,
    scheduledAt,
    durationMinutes = 45,
    mode = 'Online',
    meetingLinkOrVenue,
    instructions = '',
  } = req.body;

  if (!mongoose.Types.ObjectId.isValid(applicationId)) {
    throw new ApiError(400, 'Invalid application ID.');
  }

  const interviewDate = new Date(scheduledAt);
  if (Number.isNaN(interviewDate.getTime()) || interviewDate <= new Date()) {
    throw new ApiError(400, 'Interview date and time must be a valid future timestamp.');
  }

  const application = await Application.findById(applicationId)
    .populate('opportunity', 'title companyName')
    .populate('student', 'name email');

  if (!application) {
    throw new ApiError(404, 'Application not found.');
  }

  if (['Rejected', 'Withdrawn', 'Selected'].includes(application.status)) {
    throw new ApiError(
      400,
      `Cannot schedule an interview for an application with status "${application.status}".`
    );
  }

  await ensureNoSchedulingConflict({
    studentId: application.student._id,
    scheduledAt: interviewDate,
    durationMinutes,
  });

  const interview = await Interview.create({
    application: application._id,
    student: application.student._id,
    opportunity: application.opportunity._id,
    company: application.company,
    scheduledAt: interviewDate,
    durationMinutes: Number(durationMinutes),
    mode,
    meetingLinkOrVenue: meetingLinkOrVenue.trim(),
    instructions: instructions.trim(),
    status: 'Scheduled',
    scheduledBy: req.user._id,
  });

  application.status = 'Interview Scheduled';
  application.statusHistory.push({
    status: 'Interview Scheduled',
    note: `Interview scheduled for ${formatIST(interviewDate)} IST (${mode}).`,
    updatedBy: req.user._id,
    updatedAt: new Date(),
  });
  await application.save();

  await createNotification({
    recipient: application.student._id,
    type: 'interview_scheduled',
    title: `Interview Scheduled: ${application.opportunity?.title}`,
    message: `Your ${mode} interview with ${application.opportunity?.companyName} is set for ${formatIST(
      interviewDate
    )} IST.`,
    link: '/student/interviews',
    dedupeKey: `int_sched_${interview._id}`,
  });

  await logActivity({
    actor: req.user,
    action: 'INTERVIEW_SCHEDULED',
    entityType: 'Interview',
    entityId: interview._id,
    details: `Scheduled interview for ${application.student.name} (${application.opportunity?.title})`,
  });

  res.status(201).json({
    success: true,
    message: 'Interview scheduled and student notified.',
    interview,
  });
});

export const updateInterview = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid interview ID.');
  }

  const interview = await Interview.findById(id)
    .populate('opportunity', 'title companyName')
    .populate('student', 'name');

  if (!interview) {
    throw new ApiError(404, 'Interview record not found.');
  }

  const { scheduledAt, durationMinutes, mode, meetingLinkOrVenue, instructions, status } = req.body;

  if (scheduledAt) {
    const nextDate = new Date(scheduledAt);
    if (Number.isNaN(nextDate.getTime()) || nextDate <= new Date()) {
      throw new ApiError(400, 'Rescheduled interview time must be in the future.');
    }

    await ensureNoSchedulingConflict({
      studentId: interview.student._id,
      scheduledAt: nextDate,
      durationMinutes: durationMinutes || interview.durationMinutes,
      excludeInterviewId: interview._id,
    });

    interview.scheduledAt = nextDate;
    if (!status) {
      interview.status = 'Rescheduled';
    }
  }

  if (durationMinutes) interview.durationMinutes = Number(durationMinutes);
  if (mode) interview.mode = mode;
  if (meetingLinkOrVenue) interview.meetingLinkOrVenue = meetingLinkOrVenue.trim();
  if (instructions !== undefined) interview.instructions = String(instructions).trim();
  if (status) interview.status = status;

  await interview.save();

  if (interview.status === 'Rescheduled') {
    await createNotification({
      recipient: interview.student._id,
      type: 'interview_rescheduled',
      title: `Interview Rescheduled: ${interview.opportunity?.title}`,
      message: `Updated interview timing: ${formatIST(interview.scheduledAt)} IST (${interview.mode}).`,
      link: '/student/interviews',
      dedupeKey: `int_resched_${interview._id}_${interview.scheduledAt.toISOString()}`,
    });
  } else if (interview.status === 'Cancelled') {
    await createNotification({
      recipient: interview.student._id,
      type: 'interview_rescheduled',
      title: `Interview Cancelled: ${interview.opportunity?.title}`,
      message: `Your scheduled interview with ${interview.opportunity?.companyName} has been cancelled.`,
      link: '/student/interviews',
      dedupeKey: `int_cancel_${interview._id}`,
    });
  }

  res.status(200).json({
    success: true,
    message: 'Interview updated successfully.',
    interview,
  });
});

import mongoose from 'mongoose';
import { Opportunity } from '../models/Opportunity.js';
import { SavedOpportunity } from '../models/SavedOpportunity.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { scoreOpportunityForStudent } from '../services/recommendationService.js';

export const getSavedOpportunities = asyncHandler(async (req, res) => {
  const saved = await SavedOpportunity.find({ student: req.user._id })
    .populate({
      path: 'opportunity',
      populate: { path: 'company', select: 'name slug logoInitials logoColor location industry' },
    })
    .sort({ createdAt: -1 })
    .lean();

  const items = saved
    .filter((entry) => entry.opportunity)
    .map((entry) => ({
      savedId: entry._id,
      savedAt: entry.createdAt,
      opportunity: {
        ...entry.opportunity,
        isSaved: true,
        recommendation: scoreOpportunityForStudent(req.user, entry.opportunity),
      },
    }));

  res.status(200).json({
    success: true,
    count: items.length,
    items,
  });
});

export const saveOpportunity = asyncHandler(async (req, res) => {
  const { opportunityId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(opportunityId)) {
    throw new ApiError(400, 'Invalid opportunity ID.');
  }

  const opportunity = await Opportunity.findById(opportunityId).lean();
  if (!opportunity) {
    throw new ApiError(404, 'Opportunity not found.');
  }

  await SavedOpportunity.findOneAndUpdate(
    { student: req.user._id, opportunity: opportunityId },
    { student: req.user._id, opportunity: opportunityId },
    { upsert: true, new: true }
  );

  res.status(201).json({
    success: true,
    message: 'Opportunity saved to bookmarks.',
  });
});

export const unsaveOpportunity = asyncHandler(async (req, res) => {
  const { opportunityId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(opportunityId)) {
    throw new ApiError(400, 'Invalid opportunity ID.');
  }

  await SavedOpportunity.deleteOne({
    student: req.user._id,
    opportunity: opportunityId,
  });

  res.status(200).json({
    success: true,
    message: 'Opportunity removed from saved list.',
  });
});

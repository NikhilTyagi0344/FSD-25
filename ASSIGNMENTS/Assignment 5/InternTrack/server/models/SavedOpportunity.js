import mongoose from 'mongoose';

const savedOpportunitySchema = new mongoose.Schema(
  {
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
  },
  {
    timestamps: true,
  }
);

savedOpportunitySchema.index({ student: 1, opportunity: 1 }, { unique: true });

export const SavedOpportunity = mongoose.model('SavedOpportunity', savedOpportunitySchema);

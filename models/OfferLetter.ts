import { Schema, model, models, Model } from 'mongoose';

const OfferLetterSchema = new Schema(
  {
    candidateName: { type: String, required: true, trim: true },
    candidateEmail: { type: String, required: true, trim: true },
    roleTitle: { type: String, required: true },
    department: { type: String, default: 'Engineering' },
    joiningDate: { type: String, required: true },
    annualCTC: { type: Number, required: true },
    basicAnnual: { type: Number, required: true },
    hraAnnual: { type: Number, required: true },
    specialAllowanceAnnual: { type: Number, required: true },
    issuedBy: { type: String, required: true },
    approvedBy: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Pending Approval', 'Approved', 'Rejected'],
      default: 'Pending Approval',
    },
    corporateEmail: { type: String, default: '' },
    accountCreated: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const OfferLetter: Model<any> = (models.OfferLetter as Model<any>) || model<any>('OfferLetter', OfferLetterSchema);

import { Schema, model, models, Model } from 'mongoose';
const InquirySchema = new Schema({
  clientName: { type: String, required: true, trim: true },
  clientEmail: { type: String, required: true, trim: true },
  company: { type: String, default: '' },
  serviceInterest: { type: String, required: true },
  budget: { type: String, default: 'Not Specified' },
  message: { type: String, required: true },
  status: { type: String, enum: ['New', 'In Review', 'Proposal Sent', 'Closed'], default: 'New' },
}, { timestamps: true });
export const Inquiry: Model<any> = (models.Inquiry as Model<any>) || model<any>('Inquiry', InquirySchema);

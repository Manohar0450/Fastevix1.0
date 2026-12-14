import { Schema, model, models } from 'mongoose';
const OperationRecordSchema = new Schema({
  moduleType: { type: String, enum: ['attendance', 'leave', 'recruitment', 'vault', 'asset', 'reimbursement', 'offboarding'], required: true },
  title: { type: String, required: true },
  ownerEmail: { type: String, required: true },
  details: { type: String, default: '' },
  amount: { type: Number, default: 0 },
  status: { type: String, default: 'Active' },
  version: { type: String, default: 'v1.0' },
}, { timestamps: true });
export const OperationRecord = models.OperationRecord || model('OperationRecord', OperationRecordSchema);

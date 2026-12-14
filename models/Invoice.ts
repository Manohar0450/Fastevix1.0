import { Schema, model, models, Model } from 'mongoose';
const InvoiceSchema = new Schema({
  invoiceNumber: { type: String, required: true, unique: true },
  clientName: { type: String, required: true },
  clientGSTIN: { type: String, default: 'URP' },
  serviceDescription: { type: String, required: true },
  baseAmount: { type: Number, required: true },
  gstRate: { type: Number, default: 18 },
  gstAmount: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  dueDate: { type: String, required: true },
  status: { type: String, enum: ['Paid', 'Pending', 'Overdue'], default: 'Pending' },
}, { timestamps: true });
export const Invoice: Model<any> = (models.Invoice as Model<any>) || model<any>('Invoice', InvoiceSchema);

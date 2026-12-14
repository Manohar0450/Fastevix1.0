import { Schema, model, models, Model } from 'mongoose';
const ServiceSchema = new Schema({
  title: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  deliverables: [{ type: String }],
  startingPriceINR: { type: String, default: 'Custom Quote' },
  active: { type: Boolean, default: true },
}, { timestamps: true });
export const Service: Model<any> = (models.Service as Model<any>) || model<any>('Service', ServiceSchema);

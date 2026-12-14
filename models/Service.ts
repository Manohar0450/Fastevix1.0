import { Schema, model, models } from 'mongoose';
const ServiceSchema = new Schema({
  title: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  deliverables: [{ type: String }],
  startingPriceINR: { type: String, default: 'Custom Quote' },
  active: { type: Boolean, default: true },
}, { timestamps: true });
export const Service = models.Service || model('Service', ServiceSchema);

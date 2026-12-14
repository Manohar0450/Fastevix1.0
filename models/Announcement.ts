import { Schema, model, models, Model } from 'mongoose';
const AnnouncementSchema = new Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  priority: { type: String, enum: ['Normal', 'High', 'Critical'], default: 'Normal' },
  postedBy: { type: String, default: 'Co-Founder Office' },
}, { timestamps: true });
export const Announcement: Model<any> = (models.Announcement as Model<any>) || model<any>('Announcement', AnnouncementSchema);

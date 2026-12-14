import { Schema, model, models } from 'mongoose';

const NotificationSchema = new Schema(
  {
    recipientRole: { type: String, default: 'cofounder' },
    type: { type: String, enum: ['offer_letter', 'leave_request', 'system'], required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    link: { type: String, default: '/portal' },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Notification = models.Notification || model('Notification', NotificationSchema);

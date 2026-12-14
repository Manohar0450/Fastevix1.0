import { Schema, model, models, Model } from 'mongoose';

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['cofounder', 'ceo', 'manager', 'hr', 'finance', 'employee'],
      default: 'employee',
      required: true,
    },
    department: { type: String, default: 'Engineering' },
    designation: { type: String, default: 'Software Engineer' },
    monthlyBasePay: { type: Number, default: 60000 },
    hraPercent: { type: Number, default: 25 },
    specialPercent: { type: Number, default: 25 },
    pfPercent: { type: Number, default: 12 },
    bonusINR: { type: Number, default: 0 },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  },
  { timestamps: true }
);

export const User: Model<any> = (models.User as Model<any>) || model<any>('User', UserSchema);

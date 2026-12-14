import { NextResponse } from 'next/server';
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || '';

async function connectDB() {
  if (!MONGODB_URI) throw new Error('MONGODB_URI is not configured');
  if (mongoose.connection.readyState >= 1) return;
  await mongoose.connect(MONGODB_URI);
}

const LeaveSchema = new mongoose.Schema(
  {
    employeeName: { type: String, required: true },
    employeeEmail: { type: String, required: true },
    role: { type: String, default: 'employee' },
    leaveType: { type: String, required: true },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
    reviewedBy: { type: String, default: '' },
  },
  { timestamps: true }
);

const LeaveModel: mongoose.Model<any> =
  mongoose.models.LeaveRequest || mongoose.model('LeaveRequest', LeaveSchema);

export async function GET(req: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const email = searchParams.get('email');
    const role = searchParams.get('role');

    const canApprove = ['cofounder', 'ceo'].includes((role || '').toLowerCase());
    const filter: Record<string, any> = canApprove ? {} : email ? { employeeEmail: email } : {};
    const leaves = await LeaveModel.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json(leaves);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to load leaves' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = await req.json();
    const created = await LeaveModel.create({
      employeeName: body.employeeName,
      employeeEmail: body.employeeEmail,
      role: body.role || 'employee',
      leaveType: body.leaveType || 'Casual Leave',
      startDate: body.startDate,
      endDate: body.endDate,
      reason: body.reason,
      status: 'Pending',
    });
    return NextResponse.json(created, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to submit leave' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    await connectDB();
    const body = await req.json();
    const reviewerRole = (body.reviewerRole || '').toLowerCase();
    if (!['cofounder', 'ceo'].includes(reviewerRole)) {
      return NextResponse.json({ error: 'Only CEO or Co-Founder can approve or reject leaves.' }, { status: 403 });
    }
    const updated = await LeaveModel.findByIdAndUpdate(
      body.id,
      { status: body.status, reviewedBy: body.reviewedBy || 'Co-Founder' },
      { returnDocument: 'after' }
    ).lean();
    return NextResponse.json(updated);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update leave' }, { status: 500 });
  }
}
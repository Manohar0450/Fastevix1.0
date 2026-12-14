import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { OperationRecord } from '@/models/OperationRecord';
import { Notification } from '@/models/Notification';

export async function GET(req: Request) {
  try {
    const moduleType = new URL(req.url).searchParams.get('moduleType');
    await connectDB();
    return NextResponse.json({
      records: await OperationRecord.find(moduleType ? { moduleType } : {}).sort({ createdAt: -1 }).lean(),
    });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const b = await req.json();
    if (!b.moduleType || !b.title || !b.ownerEmail) {
      return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 });
    }
    const record = await OperationRecord.create({
      moduleType: b.moduleType,
      title: b.title,
      ownerEmail: b.ownerEmail,
      details: b.details || '',
      amount: Number(b.amount || 0),
      status: b.status || 'Active',
      version: b.version || 'v1.0',
    });

    if (b.status === 'Leave Pending') {
      await Notification.create({
        recipientRole: 'cofounder',
        type: 'leave_request',
        title: 'New Leave Request Submitted',
        message: `${b.title}: ${b.details}`,
        link: '/portal/attendance',
      });
    }

    return NextResponse.json({ record }, { status: 201 });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const role = req.headers.get('x-user-role') || '';
    if (!['cofounder', 'manager'].includes(role)) {
      return NextResponse.json({ error: '403 Forbidden: Only Co-Founder or Manager can approve/reject leaves.' }, { status: 403 });
    }
    await connectDB();
    const b = await req.json();
    const updated = await OperationRecord.findByIdAndUpdate(b.id, { status: b.status }, { new: true }).lean();
    return NextResponse.json({ record: updated });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 500 });
  }
}

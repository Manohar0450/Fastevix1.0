import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Notification } from '@/models/Notification';

export async function GET(req: Request) {
  try {
    if (req.headers.get('x-user-role') !== 'cofounder') {
      return NextResponse.json({ notifications: [] });
    }
    await connectDB();
    const notifications = await Notification.find({ recipientRole: 'cofounder' })
      .sort({ createdAt: -1 })
      .limit(25)
      .lean();
    return NextResponse.json({ notifications });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error', notifications: [] }, { status: 200 });
  }
}

export async function PATCH(req: Request) {
  try {
    if (req.headers.get('x-user-role') !== 'cofounder') {
      return NextResponse.json({ error: '403 Forbidden' }, { status: 403 });
    }
    await connectDB();
    const b = await req.json();
    if (b.markAll) {
      await Notification.updateMany({ recipientRole: 'cofounder', read: false }, { read: true });
    } else if (b.id) {
      await Notification.findByIdAndUpdate(b.id, { read: true });
    }
    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Announcement } from '@/models/Announcement';

export async function GET() {
  try {
    await connectDB();
    return NextResponse.json({ announcements: await Announcement.find({}).sort({ createdAt: -1 }).lean() });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error', announcements: [] }, { status: 200 });
  }
}

export async function POST(req: Request) {
  try {
    if (req.headers.get('x-user-role') !== 'cofounder') return NextResponse.json({ error: '403 Forbidden' }, { status: 403 });
    await connectDB();
    const b = await req.json();
    const announcement = await Announcement.create({ title: b.title, content: b.content, priority: b.priority || 'Normal', postedBy: b.postedBy || 'Co-Founder Office' });
    return NextResponse.json({ announcement }, { status: 201 });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 500 });
  }
}

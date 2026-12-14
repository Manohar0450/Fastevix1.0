import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Inquiry } from '@/models/Inquiry';

export async function GET() {
  try {
    await connectDB();
    return NextResponse.json({ inquiries: await Inquiry.find({}).sort({ createdAt: -1 }).lean() });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const b = await req.json();
    if (!b.clientName || !b.clientEmail || !b.serviceInterest || !b.message) return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 });
    const inquiry = await Inquiry.create({ clientName: b.clientName, clientEmail: b.clientEmail, company: b.company || '', serviceInterest: b.serviceInterest, budget: b.budget || 'Not Specified', message: b.message });
    return NextResponse.json({ inquiry }, { status: 201 });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 500 });
  }
}

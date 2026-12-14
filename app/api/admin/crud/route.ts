import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/models/User';
import { Service } from '@/models/Service';
import { Inquiry } from '@/models/Inquiry';
import { OfferLetter } from '@/models/OfferLetter';
import { Invoice } from '@/models/Invoice';
import { Announcement } from '@/models/Announcement';

const MAP: Record<string, typeof User> = { users: User, services: Service, inquiries: Inquiry, offers: OfferLetter, invoices: Invoice, announcements: Announcement };

export async function GET(req: Request) {
  try {
    if (req.headers.get('x-user-role') !== 'cofounder') return NextResponse.json({ error: '403 Forbidden' }, { status: 403 });
    await connectDB();
    const [users, services, inquiries, offers, invoices, announcements] = await Promise.all([
      User.find({}, '-passwordHash').sort({ createdAt: -1 }).lean(),
      Service.find({}).sort({ createdAt: -1 }).lean(),
      Inquiry.find({}).sort({ createdAt: -1 }).lean(),
      OfferLetter.find({}).sort({ createdAt: -1 }).lean(),
      Invoice.find({}).sort({ createdAt: -1 }).lean(),
      Announcement.find({}).sort({ createdAt: -1 }).lean(),
    ]);
    return NextResponse.json({ users, services, inquiries, offers, invoices, announcements });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    if (req.headers.get('x-user-role') !== 'cofounder') return NextResponse.json({ error: '403 Forbidden' }, { status: 403 });
    await connectDB();
    const b = await req.json();
    const Model = MAP[b.collection];
    if (!Model || !b.id) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    const updates = { ...(b.updates || {}) };
    if (b.collection === 'users' && updates.newPassword) {
      updates.passwordHash = await bcrypt.hash(String(updates.newPassword), 10);
      delete updates.newPassword;
    }
    return NextResponse.json({ record: await Model.findByIdAndUpdate(b.id, updates, { new: true }).lean() });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    if (req.headers.get('x-user-role') !== 'cofounder') return NextResponse.json({ error: '403 Forbidden' }, { status: 403 });
    await connectDB();
    const sp = new URL(req.url).searchParams;
    const Model = MAP[sp.get('collection') || ''];
    const id = sp.get('id') || '';
    if (!Model || !id) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    await Model.findByIdAndDelete(id);
    return NextResponse.json({ deleted: true, id });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 500 });
  }
}

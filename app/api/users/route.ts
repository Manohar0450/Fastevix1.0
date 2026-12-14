import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/models/User';

export async function GET(req: Request) {
  try {
    const role = req.headers.get('x-user-role') || '';
    const email = (req.headers.get('x-user-email') || '').toLowerCase();
    await connectDB();

    if (['cofounder', 'ceo', 'hr', 'manager', 'finance'].includes(role)) {
      const users = await User.find({}, '-passwordHash').sort({ createdAt: -1 }).lean();
      return NextResponse.json({ users });
    }
    const self = await User.findOne({ email }, '-passwordHash').lean();
    return NextResponse.json({ users: self ? [self] : [] });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const role = req.headers.get('x-user-role') || '';
    if (!['cofounder', 'ceo'].includes(role)) {
      return NextResponse.json({ error: '403 Forbidden: Only Co-Founder / CEO can add employees.' }, { status: 403 });
    }
    await connectDB();
    const b = await req.json();
    const email = String(b.email || '').trim().toLowerCase();
    if (!b.name || !email || !b.password) {
      return NextResponse.json({ error: 'Name, email & password required.' }, { status: 400 });
    }
    if (await User.findOne({ email })) {
      return NextResponse.json({ error: 'Email already exists.' }, { status: 409 });
    }
    const passwordHash = await bcrypt.hash(String(b.password), 10);
    const user = await User.create({
      name: b.name,
      email,
      passwordHash,
      role: b.role || 'employee',
      department: b.department || 'Engineering',
      designation: b.designation || 'Software Engineer',
      monthlyBasePay: Number(b.monthlyBasePay || 60000),
      hraPercent: Number(b.hraPercent ?? 25),
      specialPercent: Number(b.specialPercent ?? 25),
      pfPercent: Number(b.pfPercent ?? 12),
      bonusINR: Number(b.bonusINR || 0),
    });
    return NextResponse.json({ user }, { status: 201 });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const role = req.headers.get('x-user-role') || '';
    if (!['cofounder', 'ceo'].includes(role)) {
      return NextResponse.json({ error: '403 Forbidden: Only Co-Founder / CEO can edit employees or payroll.' }, { status: 403 });
    }
    await connectDB();
    const b = await req.json();
    if (!b.id) return NextResponse.json({ error: 'User ID required.' }, { status: 400 });
    const updates = { ...(b.updates || {}) };
    if (updates.newPassword) {
      updates.passwordHash = await bcrypt.hash(String(updates.newPassword), 10);
      delete updates.newPassword;
    }
    const updated = await User.findByIdAndUpdate(b.id, updates, { new: true }).select('-passwordHash').lean();
    return NextResponse.json({ user: updated });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const role = req.headers.get('x-user-role') || '';
    if (!['cofounder', 'ceo'].includes(role)) {
      return NextResponse.json({ error: '403 Forbidden: Only Co-Founder / CEO can delete employees.' }, { status: 403 });
    }
    await connectDB();
    const id = new URL(req.url).searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'User ID required.' }, { status: 400 });
    await User.findByIdAndDelete(id);
    return NextResponse.json({ deleted: true });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 500 });
  }
}

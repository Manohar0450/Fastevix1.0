import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/models/User';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const portalMode = body.portalMode === 'cofounder' ? 'cofounder' : 'staff';
    if (!email || !password) return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });

    const masterEmail = (process.env.COFOUNDER_MASTER_EMAIL || '').trim().toLowerCase();
    const masterPass = process.env.COFOUNDER_MASTER_PASSWORD || '';
    if (masterEmail && email === masterEmail && password === masterPass) {
      if (portalMode !== 'cofounder') return NextResponse.json({ error: 'Use the Co-Founder Portal login button.' }, { status: 403 });
      return NextResponse.json({
        user: { id: 'master-cofounder', name: 'Nallamsetty Sri Krishna Manohar & Palepu Stephen', email: masterEmail, role: 'cofounder', department: 'Executive', designation: 'Co-Founder & Managing Director' }
      });
    }

    await connectDB();
    const dbUser = await User.findOne({ email });
    if (!dbUser || dbUser.status === 'Inactive') return NextResponse.json({ error: 'Invalid credentials or inactive account.' }, { status: 401 });
    if (!(await bcrypt.compare(password, dbUser.passwordHash))) return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
    if (portalMode === 'cofounder' && dbUser.role !== 'cofounder') return NextResponse.json({ error: '403: Co-Founder access only.' }, { status: 403 });
    if (portalMode === 'staff' && dbUser.role === 'cofounder') return NextResponse.json({ error: 'Use the Co-Founder shield icon at top right.' }, { status: 403 });

    return NextResponse.json({
      user: { id: String(dbUser._id), name: dbUser.name, email: dbUser.email, role: dbUser.role, department: dbUser.department, designation: dbUser.designation }
    });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Server error' }, { status: 500 });
  }
}

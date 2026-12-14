import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { OfferLetter } from '@/models/OfferLetter';
import { User } from '@/models/User';
import { Notification } from '@/models/Notification';

export async function POST(req: Request) {
  try {
    const role = req.headers.get('x-user-role') || '';
    if (!['hr', 'manager', 'cofounder'].includes(role)) {
      return NextResponse.json(
        { error: '403 Forbidden: Only HR, Manager, or Co-Founder can provision corporate email logins.' },
        { status: 403 }
      );
    }

    await connectDB();
    const b = await req.json();
    const offerId = String(b.offerId || '');
    const corporateEmail = String(b.corporateEmail || '').trim().toLowerCase();
    const password = String(b.password || '');
    const assignedRole = b.role || 'employee';

    if (!offerId || !corporateEmail || !password) {
      return NextResponse.json({ error: 'Offer ID, corporate email, and initial password are required.' }, { status: 400 });
    }

    const offer = await OfferLetter.findById(offerId);
    if (!offer) {
      return NextResponse.json({ error: 'Offer letter not found.' }, { status: 404 });
    }

    if (offer.status !== 'Approved') {
      return NextResponse.json(
        { error: '403 Blocked: Offer Letter must be Approved by Co-Founder/Manager before creating corporate mail/login.' },
        { status: 403 }
      );
    }

    if (offer.accountCreated) {
      return NextResponse.json({ error: 'Corporate mail/login has already been created for this offer.' }, { status: 409 });
    }

    if (await User.findOne({ email: corporateEmail })) {
      return NextResponse.json({ error: 'A user with this corporate email already exists.' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const monthlyBasePay = Math.round(offer.basicAnnual / 12);

    const newUser = await User.create({
      name: offer.candidateName,
      email: corporateEmail,
      passwordHash,
      role: assignedRole,
      department: offer.department || 'Engineering',
      designation: offer.roleTitle,
      monthlyBasePay,
      status: 'Active',
    });

    offer.corporateEmail = corporateEmail;
    offer.accountCreated = true;
    await offer.save();

    await Notification.create({
      recipientRole: 'cofounder',
      type: 'system',
      title: 'Corporate Mail & Login Provisioned',
      message: `${role.toUpperCase()} created ${corporateEmail} (${assignedRole}) for approved candidate ${offer.candidateName}.`,
      link: '/portal/employees',
    });

    return NextResponse.json({ user: { id: newUser._id, name: newUser.name, email: newUser.email }, offer }, { status: 201 });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Provisioning error' }, { status: 500 });
  }
}

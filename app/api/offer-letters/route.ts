import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { OfferLetter } from '@/models/OfferLetter';
import { Notification } from '@/models/Notification';

export async function GET(req: Request) {
  try {
    const role = req.headers.get('x-user-role') || '';
    if (!['hr', 'cofounder', 'manager'].includes(role)) {
      return NextResponse.json({ error: '403 Forbidden' }, { status: 403 });
    }
    await connectDB();
    return NextResponse.json({ offers: await OfferLetter.find({}).sort({ createdAt: -1 }).lean() });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const role = req.headers.get('x-user-role') || '';
    if (!['hr', 'cofounder'].includes(role)) {
      return NextResponse.json({ error: '403 Forbidden: Only HR and Co-Founder can create offer letters.' }, { status: 403 });
    }
    await connectDB();
    const b = await req.json();
    const annualCTC = Number(b.annualCTC || 0);
    if (!b.candidateName || !b.candidateEmail || !b.roleTitle || annualCTC <= 0) {
      return NextResponse.json({ error: 'All candidate and CTC fields are required.' }, { status: 400 });
    }
    const basicAnnual = Math.round(annualCTC * 0.5);
    const hraAnnual = Math.round(annualCTC * 0.25);
    const isCoFounder = role === 'cofounder';

    const offer = await OfferLetter.create({
      candidateName: b.candidateName,
      candidateEmail: b.candidateEmail,
      roleTitle: b.roleTitle,
      department: b.department || 'Engineering',
      joiningDate: b.joiningDate,
      annualCTC,
      basicAnnual,
      hraAnnual,
      specialAllowanceAnnual: annualCTC - basicAnnual - hraAnnual,
      issuedBy: b.issuedBy || role.toUpperCase(),
      approvedBy: isCoFounder ? (b.issuedBy || 'Co-Founder') : '',
      status: isCoFounder ? 'Approved' : 'Pending Approval',
    });

    if (!isCoFounder) {
      await Notification.create({
        recipientRole: 'cofounder',
        type: 'offer_letter',
        title: 'New Offer Letter Pending Approval',
        message: `${b.issuedBy || 'HR'} drafted an offer for ${b.candidateName} (${b.roleTitle} — ₹${annualCTC.toLocaleString('en-IN')}/yr).`,
        link: '/portal/offer-letter',
      });
    }

    return NextResponse.json({ offer }, { status: 201 });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const role = req.headers.get('x-user-role') || '';
    if (!['cofounder', 'manager'].includes(role)) {
      return NextResponse.json({ error: '403 Forbidden: Only Co-Founder or Manager can approve/reject offer letters.' }, { status: 403 });
    }
    await connectDB();
    const b = await req.json();
    const updated = await OfferLetter.findByIdAndUpdate(
      b.id,
      { status: b.status, approvedBy: b.approvedBy || role.toUpperCase() },
      { new: true }
    ).lean();
    return NextResponse.json({ offer: updated });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 500 });
  }
}

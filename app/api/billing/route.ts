import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Invoice } from '@/models/Invoice';

export async function GET(req: Request) {
  try {
    const role = req.headers.get('x-user-role') || '';
    if (!['cofounder', 'ceo', 'finance'].includes(role)) {
      return NextResponse.json({ error: '403 Forbidden' }, { status: 403 });
    }
    await connectDB();
    return NextResponse.json({ invoices: await Invoice.find({}).sort({ createdAt: -1 }).lean() });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const role = req.headers.get('x-user-role') || '';
    if (!['cofounder', 'ceo', 'finance'].includes(role)) {
      return NextResponse.json({ error: '403 Forbidden' }, { status: 403 });
    }
    await connectDB();
    const b = await req.json();
    const baseAmount = Number(b.baseAmount || 0);
    if (!b.clientName || !b.serviceDescription || baseAmount <= 0) {
      return NextResponse.json({ error: 'Client, description, and base amount required.' }, { status: 400 });
    }
    const gstAmount = Math.round(baseAmount * 0.18);
    const invoice = await Invoice.create({
      invoiceNumber: 'QS9400-' + Date.now().toString().slice(-6),
      clientName: b.clientName,
      clientGSTIN: b.clientGSTIN || 'URP',
      serviceDescription: b.serviceDescription,
      baseAmount,
      gstRate: 18,
      gstAmount,
      totalAmount: baseAmount + gstAmount,
      dueDate: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
      status: b.status || 'Pending',
    });
    return NextResponse.json({ invoice }, { status: 201 });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const role = req.headers.get('x-user-role') || '';
    if (!['cofounder', 'ceo'].includes(role)) {
      return NextResponse.json({ error: '403 Forbidden: Only Co-Founder / CEO can edit bills.' }, { status: 403 });
    }
    await connectDB();
    const b = await req.json();
    const updates = { ...(b.updates || {}) };
    if (updates.baseAmount !== undefined) {
      const base = Number(updates.baseAmount);
      updates.baseAmount = base;
      updates.gstAmount = Math.round(base * 0.18);
      updates.totalAmount = base + updates.gstAmount;
    }
    const updated = await Invoice.findByIdAndUpdate(b.id, updates, { new: true }).lean();
    return NextResponse.json({ invoice: updated });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const role = req.headers.get('x-user-role') || '';
    if (!['cofounder', 'ceo'].includes(role)) {
      return NextResponse.json({ error: '403 Forbidden' }, { status: 403 });
    }
    await connectDB();
    const id = new URL(req.url).searchParams.get('id');
    await Invoice.findByIdAndDelete(id);
    return NextResponse.json({ deleted: true });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error' }, { status: 500 });
  }
}

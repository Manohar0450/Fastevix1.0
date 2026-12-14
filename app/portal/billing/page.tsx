'use client';
import React, { useCallback, useEffect, useState } from 'react';
import { ShieldAlert, Plus, Printer, Download } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

interface Inv { _id: string; invoiceNumber: string; clientName: string; clientGSTIN: string; serviceDescription: string; baseAmount: number; gstAmount: number; totalAmount: number; dueDate: string; status: string; }

export default function BillingPage() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState<Inv[]>([]);
  const [selectedInv, setSelectedInv] = useState<Inv | null>(null);
  const [form, setForm] = useState({ clientName: '', clientGSTIN: '', serviceDescription: 'Software Development', baseAmount: 100000 });
  const isExec = user?.role === 'cofounder' || user?.role === 'ceo';
  const allowed = isExec || user?.role === 'finance';

  const load = useCallback(async () => {
    if (!user || !allowed) return;
    const res = await fetch('/api/billing', { headers: { 'x-user-role': user.role } });
    const d = await res.json();
    if (res.ok) setInvoices(d.invoices || []);
  }, [user, allowed]);

  useEffect(() => { load(); }, [load]);

  if (!allowed) return <div className="rounded-2xl border border-red-600/40 bg-red-600/10 p-4 sm:p-8 text-center"><ShieldAlert className="mx-auto h-10 w-10 text-red-500" /><h1 className="mt-3 text-xl font-black">403 — Restricted Billing (QS9400)</h1></div>;

  async function createInv(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/billing', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-user-role': user!.role }, body: JSON.stringify(form) });
    if (res.ok) { setForm({ clientName: '', clientGSTIN: '', serviceDescription: 'Software Development', baseAmount: 100000 }); load(); }
  }

  async function updateInv(id: string, updates: Record<string, unknown>) {
    await fetch('/api/billing', { method: 'PATCH', headers: { 'Content-Type': 'application/json', 'x-user-role': user!.role }, body: JSON.stringify({ id, updates }) });
    load();
  }

  function downloadBill(inv: Inv) {
    const html = `<!DOCTYPE html><html><head><title>${inv.invoiceNumber}</title><style>body{font-family:Arial,sans-serif;padding:40px;color:#111}h1{color:#dc2626}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{border:1px solid #ccc;padding:10px;text-align:left}</style></head><body><h1>FASTEVIX SOLUTIONS PRIVATE LIMITED</h1><h2>TAX INVOICE: ${inv.invoiceNumber}</h2><p><strong>Client:</strong> ${inv.clientName} | <strong>GSTIN:</strong> ${inv.clientGSTIN || 'URP'}</p><p><strong>Status:</strong> ${inv.status}</p><table><tr><th>Description</th><th>Base (INR)</th><th>GST (18%)</th><th>Total (INR)</th></tr><tr><td>${inv.serviceDescription}</td><td>₹${inv.baseAmount.toLocaleString('en-IN')}</td><td>₹${inv.gstAmount.toLocaleString('en-IN')}</td><td><strong>₹${inv.totalAmount.toLocaleString('en-IN')}</strong></td></tr></table></body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${inv.invoiceNumber}.html`; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="print:hidden space-y-6">
        <h1 className="text-2xl font-black">Client Billing & GST Invoices (QS9400)</h1>
        <form onSubmit={createInv} className="grid gap-4 rounded-2xl border border-zinc-800 bg-[#111115] p-6 sm:grid-cols-5">
          <input required placeholder="Client Name" value={form.clientName} onChange={(e) => setForm({ ...form, clientName: e.target.value })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs" />
          <input placeholder="GSTIN" value={form.clientGSTIN} onChange={(e) => setForm({ ...form, clientGSTIN: e.target.value })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs" />
          <input required placeholder="Description" value={form.serviceDescription} onChange={(e) => setForm({ ...form, serviceDescription: e.target.value })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs" />
          <input required type="number" value={form.baseAmount} onChange={(e) => setForm({ ...form, baseAmount: Number(e.target.value) })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs" />
          <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-lg bg-red-600 px-4 py-2 text-xs font-bold"><Plus className="h-4 w-4" /> Issue (+18% GST)</button>
        </form>
        <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-[#111115]">
          <table className="min-w-[640px] w-full text-left text-xs">
            <thead className="border-b border-zinc-800 bg-[#09090B] text-zinc-400">
              <tr><th className="p-4">Invoice #</th><th className="p-4">Client</th><th className="p-4">Base (Editable by CEO/Co-Founder)</th><th className="p-4">GST (18%)</th><th className="p-4">Total</th><th className="p-4">Status</th><th className="p-4">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {invoices.map((i) => (
                <tr key={i._id}>
                  <td className="p-4 font-bold text-red-400">{i.invoiceNumber}</td>
                  <td className="p-4">{i.clientName}</td>
                  <td className="p-4">
                    {isExec ? <input type="number" defaultValue={i.baseAmount} onBlur={(e) => { const v = Number(e.target.value); if (v > 0 && v !== i.baseAmount) updateInv(i._id, { baseAmount: v }); }} className="w-28 rounded border border-zinc-700 bg-[#09090B] px-2 py-1" /> : `₹${i.baseAmount.toLocaleString('en-IN')}`}
                  </td>
                  <td className="p-4">₹{i.gstAmount.toLocaleString('en-IN')}</td>
                  <td className="p-4 font-bold">₹{i.totalAmount.toLocaleString('en-IN')}</td>
                  <td className="p-4">
                    {isExec ? <select value={i.status} onChange={(e) => updateInv(i._id, { status: e.target.value })} className="rounded border border-zinc-700 bg-[#09090B] px-2 py-1"><option>Pending</option><option>Paid</option><option>Overdue</option></select> : i.status}
                  </td>
                  <td className="p-4 flex gap-2">
                    <button onClick={() => { setSelectedInv(i); setTimeout(() => window.print(), 100); }} className="inline-flex items-center gap-1 rounded border border-zinc-700 px-2.5 py-1 hover:border-red-600"><Printer className="h-3 w-3" /> Print</button>
                    <button onClick={() => downloadBill(i)} className="inline-flex items-center gap-1 rounded bg-red-600 px-2.5 py-1 font-bold text-white"><Download className="h-3 w-3" /> Download</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {selectedInv && (
        <div className="hidden print:block rounded-xl bg-white p-10 text-zinc-900">
          <div className="flex justify-between border-b-2 border-red-600 pb-4">
            <div><div className="text-2xl font-black">FASTEVIX SOLUTIONS PRIVATE LIMITED</div></div>
            <div className="text-right"><div className="font-bold">{selectedInv.invoiceNumber}</div><div className="text-xs">Status: {selectedInv.status}</div></div>
          </div>
          <div className="mt-6 text-sm space-y-2">
            <p><strong>Billed To:</strong> {selectedInv.clientName} (GSTIN: {selectedInv.clientGSTIN || 'URP'})</p>
            <p><strong>Service:</strong> {selectedInv.serviceDescription}</p>
            <table className="min-w-[640px] w-full border-collapse border border-zinc-400 mt-4 text-xs">
              <thead><tr className="bg-zinc-100"><th className="border p-2">Base Amount</th><th className="border p-2">GST (18%)</th><th className="border p-2">Grand Total</th></tr></thead>
              <tbody><tr><td className="border p-2">₹{selectedInv.baseAmount.toLocaleString('en-IN')}</td><td className="border p-2">₹{selectedInv.gstAmount.toLocaleString('en-IN')}</td><td className="border p-2 font-bold">₹{selectedInv.totalAmount.toLocaleString('en-IN')}</td></tr></tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';
import React, { useCallback, useEffect, useState } from 'react';
import { Printer, Save, ShieldAlert, CheckCircle2, XCircle, MailPlus } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

interface OfferItem {
  _id: string;
  candidateName: string;
  candidateEmail: string;
  roleTitle: string;
  department: string;
  joiningDate: string;
  annualCTC: number;
  issuedBy: string;
  approvedBy: string;
  status: string;
  corporateEmail?: string;
  accountCreated?: boolean;
}

export default function OfferLetterStudioPage() {
  const { user } = useAuth();
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [form, setForm] = useState({
    candidateName: 'Karthikeya Varma',
    candidateEmail: 'karthikeya@example.com',
    roleTitle: 'Full-Stack Software Engineer',
    department: 'Engineering',
    joiningDate: '2026-12-20',
    annualCTC: 1200000,
  });
  const [msg, setMsg] = useState('');
  const [provisioningId, setProvisioningId] = useState<string | null>(null);
  const [mailForm, setMailForm] = useState({ corporateEmail: '', password: '', role: 'employee' });

  const canCreate = user?.role === 'hr' || user?.role === 'cofounder';
  const canApprove = user?.role === 'cofounder' || user?.role === 'manager';
  const canProvision = ['hr', 'manager', 'cofounder'].includes(user?.role || '');
  const canAccess = canCreate || canApprove;

  const loadOffers = useCallback(async () => {
    if (!user || !canAccess) return;
    const res = await fetch('/api/offer-letters', { headers: { 'x-user-role': user.role } });
    const d = await res.json();
    if (res.ok) setOffers(d.offers || []);
  }, [user, canAccess]);

  useEffect(() => { loadOffers(); }, [loadOffers]);

  if (!canAccess) {
    return (
      <div className="rounded-2xl border border-red-600/40 bg-red-600/10 p-4 sm:p-8 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-red-500" />
        <h1 className="mt-3 text-xl font-black">403 — HR, Manager, or Co-Founder Access Only</h1>
      </div>
    );
  }

  const basic = Math.round(form.annualCTC * 0.5);
  const hra = Math.round(form.annualCTC * 0.25);
  const special = form.annualCTC - basic - hra;

  async function saveOffer() {
    const res = await fetch('/api/offer-letters', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': user!.role },
      body: JSON.stringify({ ...form, issuedBy: user?.name }),
    });
    const d = await res.json();
    setMsg(res.ok ? (user?.role === 'cofounder' ? 'Offer Letter created & approved.' : 'Offer Letter created by HR. Co-Founder notified for approval.') : d.error || 'Error');
    loadOffers();
  }

  async function decideOffer(id: string, status: 'Approved' | 'Rejected') {
    await fetch('/api/offer-letters', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-user-role': user!.role },
      body: JSON.stringify({ id, status, approvedBy: user?.name }),
    });
    setMsg(`Offer Letter marked as ${status}.`);
    loadOffers();
  }

  function openProvision(o: OfferItem) {
    const suggested = o.candidateName.toLowerCase().replace(/[^a-z0-9]/g, '.') + '@fastevix';
    setProvisioningId(o._id);
    setMailForm({ corporateEmail: suggested, password: '', role: 'employee' });
  }

  async function submitProvision(e: React.FormEvent) {
    e.preventDefault();
    if (!provisioningId) return;
    const res = await fetch('/api/offer-letters/provision', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': user!.role },
      body: JSON.stringify({ offerId: provisioningId, ...mailForm }),
    });
    const d = await res.json();
    if (!res.ok) {
      setMsg(d.error || 'Failed to create corporate mail');
      return;
    }
    setMsg(`Corporate mail ${mailForm.corporateEmail} created & synced to Employee Directory and Payroll!`);
    setProvisioningId(null);
    loadOffers();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-black">Offer Letter Studio, Approval & Mail Provisioning</h1>
          <p className="text-xs text-zinc-400">1. HR creates offer → 2. Co-Founder/Manager approves → 3. HR/Manager creates @fastevix mail</p>
        </div>
        <div className="flex gap-3">
          {canCreate && <button onClick={saveOffer} className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-bold"><Save className="h-4 w-4" /> Submit Offer Letter</button>}
          <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-[#111115] px-4 py-2 text-xs font-bold"><Printer className="h-4 w-4" /> Print Letterhead</button>
        </div>
      </div>

      {msg && <div className="rounded-lg border border-red-600/40 bg-red-600/15 p-3 text-xs text-red-200 print:hidden">{msg}</div>}

      {canCreate && (
        <div className="grid gap-4 sm:p-8 lg:grid-cols-1 sm:grid-cols-1 sm:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-zinc-800 bg-[#111115] p-6 print:hidden">
            <h2 className="text-xs font-bold uppercase text-red-400">Candidate & Package Fields</h2>
            <input value={form.candidateName} onChange={(e) => setForm({ ...form, candidateName: e.target.value })} placeholder="Candidate Name" className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-4 py-2.5 text-sm" />
            <input value={form.candidateEmail} onChange={(e) => setForm({ ...form, candidateEmail: e.target.value })} placeholder="Personal Email" className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-4 py-2.5 text-sm" />
            <input value={form.roleTitle} onChange={(e) => setForm({ ...form, roleTitle: e.target.value })} placeholder="Designation / Role" className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-4 py-2.5 text-sm" />
            <input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="Department" className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-4 py-2.5 text-sm" />
            <div className="grid grid-cols-1 sm:grid-cols-1 sm:grid-cols-2 gap-4">
              <input type="date" value={form.joiningDate} onChange={(e) => setForm({ ...form, joiningDate: e.target.value })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-4 py-2.5 text-sm" />
              <input type="number" value={form.annualCTC} onChange={(e) => setForm({ ...form, annualCTC: Number(e.target.value) })} placeholder="Annual CTC (INR)" className="rounded-lg border border-zinc-800 bg-[#09090B] px-4 py-2.5 text-sm" />
            </div>
          </div>

          <div className="rounded-2xl bg-white p-4 sm:p-8 text-zinc-900">
            <div className="flex justify-between border-b-2 border-red-600 pb-4">
              <div><div className="text-xl font-black">FASTEVIX SOLUTIONS PRIVATE LIMITED</div></div>
              <div className="text-xs text-zinc-500">OFFER OF EMPLOYMENT</div>
            </div>
            <div className="mt-6 space-y-4 text-sm">
              <p>Dear <strong>{form.candidateName}</strong>,</p>
              <p>We offer you the role of <strong>{form.roleTitle}</strong> ({form.department}) starting <strong>{form.joiningDate}</strong> at an Annual CTC of <strong>₹{form.annualCTC.toLocaleString('en-IN')}</strong>.</p>
              <table className="min-w-[640px] w-full border-collapse border border-zinc-300 text-xs">
                <thead><tr className="bg-zinc-100"><th className="border p-2 text-left">Component</th><th className="border p-2 text-right">Annual (INR)</th></tr></thead>
                <tbody>
                  <tr><td className="border p-2">Basic (50%)</td><td className="border p-2 text-right">₹{basic.toLocaleString('en-IN')}</td></tr>
                  <tr><td className="border p-2">HRA (25%)</td><td className="border p-2 text-right">₹{hra.toLocaleString('en-IN')}</td></tr>
                  <tr><td className="border p-2">Special Allowance (25%)</td><td className="border p-2 text-right">₹{special.toLocaleString('en-IN')}</td></tr>
                  <tr className="bg-zinc-900 font-bold text-white"><td className="border p-2">Total CTC</td><td className="border p-2 text-right">₹{form.annualCTC.toLocaleString('en-IN')}</td></tr>
                </tbody>
              </table>
              <p className="pt-4 text-xs text-zinc-600">Drafted by: <strong>{user.name}</strong> • Authorized by Co-Founders: Nallamsetty Sri Krishna Manohar & Palepu Stephen</p>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-6 print:hidden">
        <h2 className="mb-4 text-lg font-bold">Offer Letters Ledger & Corporate Mail Provisioning</h2>
        <div className="space-y-3">
          {offers.map((o) => (
            <div key={o._id} className="rounded-xl border border-zinc-800 bg-[#09090B] p-4 text-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="font-bold text-white">{o.candidateName} — {o.roleTitle} ({o.department})</div>
                  <div className="text-zinc-400">CTC: ₹{o.annualCTC.toLocaleString('en-IN')} • Joining: {o.joiningDate} • Drafted by: {o.issuedBy}</div>
                  {o.approvedBy && <div className="text-emerald-400">Approved/Reviewed by: {o.approvedBy}</div>}
                  {o.accountCreated && <div className="text-sky-400 font-semibold">Corporate Mail Created: {o.corporateEmail}</div>}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded px-2.5 py-1 font-bold ${o.status === 'Approved' ? 'bg-emerald-600/20 text-emerald-400' : o.status === 'Rejected' ? 'bg-red-600/20 text-red-400' : 'bg-amber-500/20 text-amber-300'}`}>
                    {o.status}
                  </span>

                  {canApprove && o.status === 'Pending Approval' && (
                    <>
                      <button onClick={() => decideOffer(o._id, 'Approved')} className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 font-bold text-white"><CheckCircle2 className="h-3.5 w-3.5" /> Approve</button>
                      <button onClick={() => decideOffer(o._id, 'Rejected')} className="inline-flex items-center gap-1 rounded bg-red-600 px-2.5 py-1 font-bold text-white"><XCircle className="h-3.5 w-3.5" /> Reject</button>
                    </>
                  )}

                  {canProvision && o.status === 'Approved' && !o.accountCreated && (
                    <button onClick={() => openProvision(o)} className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1 font-bold text-white hover:bg-red-500">
                      <MailPlus className="h-3.5 w-3.5" /> Create Corporate Mail
                    </button>
                  )}
                </div>
              </div>

              {provisioningId === o._id && o.status === 'Approved' && (
                <form onSubmit={submitProvision} className="grid gap-3 border-t border-zinc-800 pt-3 sm:grid-cols-1 sm:grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                  <input required type="email" placeholder="name@fastevix" value={mailForm.corporateEmail} onChange={(e) => setMailForm({ ...mailForm, corporateEmail: e.target.value })} className="rounded-lg border border-zinc-700 bg-[#111115] px-3 py-2 text-xs" />
                  <input required type="password" placeholder="Initial Login Password" value={mailForm.password} onChange={(e) => setMailForm({ ...mailForm, password: e.target.value })} className="rounded-lg border border-zinc-700 bg-[#111115] px-3 py-2 text-xs" />
                  <select value={mailForm.role} onChange={(e) => setMailForm({ ...mailForm, role: e.target.value })} className="rounded-lg border border-zinc-700 bg-[#111115] px-3 py-2 text-xs">
                    <option value="employee">employee</option>
                    <option value="hr">hr</option>
                    <option value="manager">manager</option>
                    <option value="finance">finance</option>
                  </select>
                  <div className="flex gap-2">
                    <button type="submit" className="flex-1 rounded-lg bg-emerald-600 px-3 py-2 font-bold text-white">Provision Login</button>
                    <button type="button" onClick={() => setProvisioningId(null)} className="rounded-lg border border-zinc-700 px-3 py-2">Cancel</button>
                  </div>
                </form>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

'use client';
import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

export default function AttendancePage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<{ _id: string; title: string; details: string; status: string }[]>([]);
  const [reason, setReason] = useState('');
  const canApprove = user?.role === 'cofounder' || user?.role === 'manager';

  const load = useCallback(async () => {
    const res = await fetch('/api/operations?moduleType=attendance');
    const d = await res.json();
    setLogs(d.records || []);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function punch(status: string) {
    await fetch('/api/operations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ moduleType: 'attendance', title: `${status} — ${user?.name}`, ownerEmail: user?.email, details: new Date().toLocaleString('en-IN'), status }) });
    load();
  }

  async function applyLeave(e: React.FormEvent) {
    e.preventDefault();
    if (!reason) return;
    await fetch('/api/operations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ moduleType: 'attendance', title: `Leave Request — ${user?.name}`, ownerEmail: user?.email, details: reason, status: 'Leave Pending' }) });
    setReason('');
    load();
  }

  async function decideLeave(id: string, status: 'Leave Approved' | 'Leave Rejected') {
    await fetch('/api/operations', { method: 'PATCH', headers: { 'Content-Type': 'application/json', 'x-user-role': user!.role }, body: JSON.stringify({ id, status }) });
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black">Attendance & Leave Approvals</h1>
          <p className="text-xs text-zinc-400">Only Co-Founder & Manager can approve or reject leave requests</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => punch('Checked In')} className="rounded-lg bg-red-600 px-4 py-2 text-xs font-bold">Check In</button>
          <button onClick={() => punch('Checked Out')} className="rounded-lg border border-zinc-700 bg-[#111115] px-4 py-2 text-xs font-bold">Check Out</button>
        </div>
      </div>
      <form onSubmit={applyLeave} className="flex gap-3 rounded-xl border border-zinc-800 bg-[#111115] p-4">
        <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Leave dates & reason..." className="flex-1 rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs" />
        <button type="submit" className="rounded-lg bg-red-600 px-4 py-2 text-xs font-bold">Request Leave</button>
      </form>
      <div className="space-y-2">
        {logs.map((l) => (
          <div key={l._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-[#111115] p-4 text-xs">
            <div><div className="font-bold">{l.title}</div><div className="text-zinc-400">{l.details}</div></div>
            <div className="flex items-center gap-2">
              <span className={`rounded px-2 py-0.5 font-bold ${l.status === 'Leave Approved' ? 'bg-emerald-600/20 text-emerald-400' : l.status === 'Leave Rejected' ? 'bg-red-600/20 text-red-400' : 'bg-zinc-800 text-red-400'}`}>{l.status}</span>
              {canApprove && l.status.startsWith('Leave') && (
                <>
                  <button onClick={() => decideLeave(l._id, 'Leave Approved')} className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 font-bold text-white"><CheckCircle2 className="h-3.5 w-3.5" /> Approve</button>
                  <button onClick={() => decideLeave(l._id, 'Leave Rejected')} className="inline-flex items-center gap-1 rounded bg-red-600 px-2.5 py-1 font-bold text-white"><XCircle className="h-3.5 w-3.5" /> Reject</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

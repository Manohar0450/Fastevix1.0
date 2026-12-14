'use client';

import React, { useEffect, useState } from 'react';
import { CalendarCheck, CheckCircle2, Clock, Send, XCircle } from 'lucide-react';

interface LeaveItem {
  _id: string;
  employeeName: string;
  employeeEmail: string;
  role: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  reviewedBy?: string;
}

export default function LeavesPage() {
  const [user, setUser] = useState<any>(null);
  const [leaves, setLeaves] = useState<LeaveItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [leaveType, setLeaveType] = useState('Casual Leave');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');

  const loadLeaves = async (u: any) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/leaves?email=${encodeURIComponent(u.email)}&role=${encodeURIComponent(u.role)}`);
      const data = await res.json();
      if (Array.isArray(data)) setLeaves(data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => {
    const raw = sessionStorage.getItem('fastevix_user') || localStorage.getItem('fastevix_user');
    if (raw) {
      const parsed = JSON.parse(raw);
      setUser(parsed);
      loadLeaves(parsed);
    }
  }, []);

  const canApprove = user && ['cofounder', 'ceo'].includes((user.role || '').toLowerCase());

  const handleApplyLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !startDate || !endDate || !reason.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/leaves', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeName: user.name,
          employeeEmail: user.email,
          role: user.role,
          leaveType,
          startDate,
          endDate,
          reason: reason.trim(),
        }),
      });
      if (res.ok) {
        setStartDate('');
        setEndDate('');
        setReason('');
        await loadLeaves(user);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecision = async (id: string, status: 'Approved' | 'Rejected') => {
    if (!user) return;
    await fetch('/api/leaves', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status, reviewedBy: user.name, reviewerRole: user.role }),
    });
    await loadLeaves(user);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black tracking-tight text-white sm:text-3xl">
          Leave Requests & Approval
        </h1>
        <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
          Apply for time off and manage team leave approvals in real time.
        </p>
      </div>

      {/* Apply for Leave Card */}
      <form
        onSubmit={handleApplyLeave}
        className="space-y-4 rounded-2xl border border-zinc-800 bg-[#0d0d11] p-4 sm:p-6"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <CalendarCheck className="h-4 w-4 text-red-500" />
          Request New Leave
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-zinc-400">Leave Type</label>
            <select
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-white focus:border-red-600 focus:outline-none"
            >
              <option>Casual Leave</option>
              <option>Sick Leave</option>
              <option>Privilege / Earned Leave</option>
              <option>Work From Home</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-zinc-400">From Date</label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-white focus:border-red-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-zinc-400">To Date</label>
            <input
              type="date"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-white focus:border-red-600 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-zinc-400">Reason</label>
          <textarea
            rows={2}
            required
            placeholder="Briefly state the reason for your leave..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-red-600 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-500 disabled:opacity-50 sm:w-auto"
        >
          <Send className="h-4 w-4" />
          {submitting ? 'Submitting...' : 'Submit Leave for Approval'}
        </button>
      </form>

      {/* Leave Requests List */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400">
          {canApprove ? 'All Team Leave Requests' : 'My Leave History'}
        </h2>

        {loading ? (
          <div className="rounded-2xl border border-zinc-800 bg-[#0d0d11] p-6 text-center text-xs text-zinc-500">
            Loading leave records...
          </div>
        ) : leaves.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800 bg-[#0d0d11] p-6 text-center text-xs text-zinc-500">
            No leave requests found yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {leaves.map((item) => (
              <div
                key={item._id}
                className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-[#0d0d11] p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-white">{item.employeeName}</div>
                      <div className="text-[11px] text-zinc-400">
                        {item.leaveType} • {item.startDate} to {item.endDate}
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        item.status === 'Approved'
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : item.status === 'Rejected'
                          ? 'bg-red-500/15 text-red-400'
                          : 'bg-amber-500/15 text-amber-400'
                      }`}
                    >
                      {item.status === 'Approved' && <CheckCircle2 className="h-3 w-3" />}
                      {item.status === 'Rejected' && <XCircle className="h-3 w-3" />}
                      {item.status === 'Pending' && <Clock className="h-3 w-3" />}
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs text-zinc-300">{item.reason}</p>
                </div>

                {canApprove && item.status === 'Pending' && (
                  <div className="mt-4 flex items-center gap-2 border-t border-zinc-800/80 pt-3">
                    <button
                      type="button"
                      onClick={() => handleDecision(item._id, 'Approved')}
                      className="flex-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-500"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDecision(item._id, 'Rejected')}
                      className="flex-1 rounded-xl border border-red-600/50 bg-red-600/15 px-3 py-2 text-xs font-bold text-red-400 transition hover:bg-red-600/25"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

'use client';
import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';

const TEMPLATES = [
  '01. Employment Contract', '02. Non-Disclosure Agreement (NDA)', '03. IP Assignment',
  '04. Probation Confirmation', '05. Annual Appraisal Letter', '06. Promotion Letter',
  '07. Salary Certificate', '08. Address Bonafide Letter', '09. WFH Policy Agreement',
  '10. Disciplinary Notice', '11. Performance Improvement Plan', '12. Internship Certificate',
  '13. Resignation Acceptance', '14. Experience Certificate', '15. Relieving & F&F Letter',
];

export default function OperationsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<'vault' | 'recruitment' | 'asset' | 'reimbursement' | 'offboarding'>('vault');
  const [records, setRecords] = useState<{ _id: string; title: string; details: string; status: string; version: string }[]>([]);
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');

  const load = useCallback(async () => {
    const res = await fetch(`/api/operations?moduleType=${tab}`);
    const d = await res.json();
    setRecords(d.records || []);
  }, [tab]);

  useEffect(() => { load(); }, [load]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!title) return;
    await fetch('/api/operations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ moduleType: tab, title, ownerEmail: user?.email || 'ops@fastevix', details, status: 'Active', version: 'v1.0' }) });
    setTitle(''); setDetails(''); load();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black">Operations & Document Vault</h1>
      <div className="flex flex-wrap gap-2">
        {(['vault', 'recruitment', 'asset', 'reimbursement', 'offboarding'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-lg px-4 py-2 text-xs font-bold uppercase ${tab === t ? 'bg-red-600 text-white' : 'bg-[#111115] text-zinc-400'}`}>{t}</button>
        ))}
      </div>
      {tab === 'vault' && (
        <div className="grid gap-2 rounded-2xl border border-zinc-800 bg-[#111115] p-5 sm:grid-cols-1 sm:grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATES.map((tpl) => <div key={tpl} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs text-zinc-300">{tpl}</div>)}
        </div>
      )}
      <form onSubmit={add} className="grid gap-3 rounded-xl border border-zinc-800 bg-[#111115] p-4 sm:grid-cols-1 sm:grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <input required placeholder={`New ${tab} record...`} value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs" />
        <input placeholder="Details / Notes" value={details} onChange={(e) => setDetails(e.target.value)} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs" />
        <button type="submit" className="rounded-lg bg-red-600 px-4 py-2 text-xs font-bold">Save to MongoDB</button>
      </form>
      <div className="space-y-2">
        {records.map((r) => <div key={r._id} className="flex justify-between rounded-xl border border-zinc-800 bg-[#111115] p-4 text-xs"><div><div className="font-bold">{r.title}</div><div className="text-zinc-400">{r.details}</div></div><span className="rounded bg-zinc-800 px-2 py-1">{r.version} • {r.status}</span></div>)}
      </div>
    </div>
  );
}

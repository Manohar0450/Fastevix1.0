'use client';
import React, { useCallback, useEffect, useState } from 'react';
import { Trash2, Plus, ShieldAlert, RefreshCw } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

type TabKey = 'users' | 'services' | 'inquiries' | 'offers' | 'invoices' | 'announcements';

export default function CoFounderAdminPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<TabKey>('users');
  const [data, setData] = useState<Record<TabKey, Record<string, unknown>[]>>({ users: [], services: [], inquiries: [], offers: [], invoices: [], announcements: [] });
  const [msg, setMsg] = useState('');
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'employee', designation: 'Software Engineer' });
  const [newService, setNewService] = useState({ title: '', category: 'Engineering', description: '', startingPriceINR: 'INR 1,00,000' });
  const [newAnn, setNewAnn] = useState({ title: '', content: '', priority: 'High' });

  const loadAll = useCallback(async () => {
    if (!user || user.role !== 'cofounder') return;
    const res = await fetch('/api/admin/crud', { headers: { 'x-user-role': user.role } });
    const json = await res.json();
    if (res.ok) setData({ users: json.users || [], services: json.services || [], inquiries: json.inquiries || [], offers: json.offers || [], invoices: json.invoices || [], announcements: json.announcements || [] });
  }, [user]);

  useEffect(() => { loadAll(); }, [loadAll]);

  if (user?.role !== 'cofounder') {
    return <div className="rounded-2xl border border-red-600/40 bg-red-600/10 p-4 sm:p-8 text-center"><ShieldAlert className="mx-auto h-10 w-10 text-red-500" /><h1 className="mt-3 text-xl font-black">403 — Co-Founder Clearance Required</h1></div>;
  }

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/users', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-user-role': 'cofounder' }, body: JSON.stringify(newUser) });
    const json = await res.json();
    if (!res.ok) return setMsg(json.error || 'Error');
    setNewUser({ name: '', email: '', password: '', role: 'employee', designation: 'Software Engineer' });
    setMsg('User login created.');
    loadAll();
  }

  async function createService(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/services', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-user-role': 'cofounder' }, body: JSON.stringify(newService) });
    if (res.ok) { setNewService({ title: '', category: 'Engineering', description: '', startingPriceINR: 'INR 1,00,000' }); setMsg('Service added.'); loadAll(); }
  }

  async function createAnn(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/announcements', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-user-role': 'cofounder' }, body: JSON.stringify({ ...newAnn, postedBy: user?.name }) });
    if (res.ok) { setNewAnn({ title: '', content: '', priority: 'High' }); setMsg('Announcement published.'); loadAll(); }
  }

  async function updateRec(collection: TabKey, id: string, updates: Record<string, unknown>) {
    await fetch('/api/admin/crud', { method: 'PATCH', headers: { 'Content-Type': 'application/json', 'x-user-role': 'cofounder' }, body: JSON.stringify({ collection, id, updates }) });
    setMsg('Updated in MongoDB.');
    loadAll();
  }

  async function deleteRec(collection: TabKey, id: string) {
    await fetch(`/api/admin/crud?collection=${collection}&id=${id}`, { method: 'DELETE', headers: { 'x-user-role': 'cofounder' } });
    setMsg('Deleted from MongoDB.');
    loadAll();
  }

  const tabs: TabKey[] = ['users', 'services', 'inquiries', 'offers', 'invoices', 'announcements'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black">Co-Founder Master MongoDB Control Center</h1>
          <p className="text-xs text-zinc-400">Real-time CRUD across all collections</p>
        </div>
        <button onClick={loadAll} className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-[#111115] px-4 py-2 text-xs font-semibold"><RefreshCw className="h-3.5 w-3.5" /> Sync</button>
      </div>
      {msg && <div className="rounded-lg border border-red-600/40 bg-red-600/15 px-4 py-2 text-xs text-red-200">{msg}</div>}
      <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-3">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-lg px-3.5 py-2 text-xs font-bold uppercase ${tab === t ? 'bg-red-600 text-white' : 'bg-[#111115] text-zinc-400'}`}>
            {t} ({data[t].length})
          </button>
        ))}
      </div>

      {tab === 'users' && (
        <form onSubmit={createUser} className="grid gap-3 rounded-xl border border-zinc-800 bg-[#111115] p-5 sm:grid-cols-6">
          <input required placeholder="Full Name" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs" />
          <input required type="email" placeholder="Email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs" />
          <input required type="password" placeholder="Password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs" />
          <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs">
            <option value="employee">employee</option><option value="manager">manager</option><option value="hr">hr</option><option value="finance">finance</option><option value="cofounder">cofounder</option>
          </select>
          <input placeholder="Designation" value={newUser.designation} onChange={(e) => setNewUser({ ...newUser, designation: e.target.value })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs" />
          <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white"><Plus className="h-3.5 w-3.5" /> Create Login</button>
        </form>
      )}

      {tab === 'services' && (
        <form onSubmit={createService} className="grid gap-3 rounded-xl border border-zinc-800 bg-[#111115] p-5 sm:grid-cols-5">
          <input required placeholder="Title" value={newService.title} onChange={(e) => setNewService({ ...newService, title: e.target.value })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs" />
          <input required placeholder="Category" value={newService.category} onChange={(e) => setNewService({ ...newService, category: e.target.value })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs" />
          <input required placeholder="Description" value={newService.description} onChange={(e) => setNewService({ ...newService, description: e.target.value })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs" />
          <input placeholder="Price INR" value={newService.startingPriceINR} onChange={(e) => setNewService({ ...newService, startingPriceINR: e.target.value })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs" />
          <button type="submit" className="rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white">Add Service</button>
        </form>
      )}

      {tab === 'announcements' && (
        <form onSubmit={createAnn} className="grid gap-3 rounded-xl border border-zinc-800 bg-[#111115] p-5 sm:grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <input required placeholder="Title" value={newAnn.title} onChange={(e) => setNewAnn({ ...newAnn, title: e.target.value })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs" />
          <input required placeholder="Content" value={newAnn.content} onChange={(e) => setNewAnn({ ...newAnn, content: e.target.value })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs" />
          <select value={newAnn.priority} onChange={(e) => setNewAnn({ ...newAnn, priority: e.target.value })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs"><option>Normal</option><option>High</option><option>Critical</option></select>
          <button type="submit" className="rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white">Publish</button>
        </form>
      )}

      <div className="space-y-3">
        {(data[tab] || []).map((item) => {
          const id = String(item._id);
          return (
            <div key={id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-[#111115] p-4 text-xs">
              <div className="max-w-2xl space-y-1">
                <div className="font-bold text-white">{String(item.name || item.title || item.clientName || item.candidateName || item.invoiceNumber || id)}</div>
                <div className="text-zinc-400">{JSON.stringify(Object.fromEntries(Object.entries(item).filter(([k]) => !['_id', '__v', 'updatedAt'].includes(k))))}</div>
              </div>
              <div className="flex items-center gap-2">
                {tab === 'users' && (
                  <>
                    <select value={String(item.role || 'employee')} onChange={(e) => updateRec('users', id, { role: e.target.value })} className="rounded border border-zinc-700 bg-[#09090B] px-2 py-1 text-xs">
                      <option value="employee">employee</option><option value="manager">manager</option><option value="hr">hr</option><option value="finance">finance</option><option value="cofounder">cofounder</option>
                    </select>
                    <button onClick={() => { const p = prompt('New password:'); if (p) updateRec('users', id, { newPassword: p }); }} className="rounded border border-zinc-700 px-2 py-1">Reset Pwd</button>
                  </>
                )}
                {tab === 'inquiries' && (
                  <select value={String(item.status || 'New')} onChange={(e) => updateRec('inquiries', id, { status: e.target.value })} className="rounded border border-zinc-700 bg-[#09090B] px-2 py-1 text-xs">
                    <option>New</option><option>In Review</option><option>Proposal Sent</option><option>Closed</option>
                  </select>
                )}
                {tab === 'invoices' && (
                  <select value={String(item.status || 'Pending')} onChange={(e) => updateRec('invoices', id, { status: e.target.value })} className="rounded border border-zinc-700 bg-[#09090B] px-2 py-1 text-xs">
                    <option>Pending</option><option>Paid</option><option>Overdue</option>
                  </select>
                )}
                <button onClick={() => deleteRec(tab, id)} className="rounded-lg border border-red-600/40 bg-red-600/10 p-2 text-red-400 hover:bg-red-600 hover:text-white">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

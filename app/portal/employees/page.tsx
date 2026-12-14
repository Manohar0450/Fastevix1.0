'use client';
import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

interface Emp { _id: string; name: string; email: string; role: string; department: string; designation: string; monthlyBasePay: number; }

export default function EmployeesPage() {
  const { user } = useAuth();
  const [staff, setStaff] = useState<Emp[]>([]);
  const [msg, setMsg] = useState('');
  const [newEmp, setNewEmp] = useState({ name: '', email: '', password: '', role: 'employee', department: 'Engineering', designation: 'Software Engineer', monthlyBasePay: 60000 });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Emp>>({});

  const isExec = user?.role === 'cofounder' || user?.role === 'ceo';
  const canViewAll = ['cofounder', 'ceo', 'hr', 'manager', 'finance'].includes(user?.role || '');

  const load = useCallback(async () => {
    if (!user) return;
    const res = await fetch('/api/users', { headers: { 'x-user-role': user.role, 'x-user-email': user.email } });
    const d = await res.json();
    if (res.ok) setStaff(d.users || []);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  async function addEmployee(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/users', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-user-role': user!.role }, body: JSON.stringify(newEmp) });
    const d = await res.json();
    if (!res.ok) return setMsg(d.error || 'Error adding employee');
    setNewEmp({ name: '', email: '', password: '', role: 'employee', department: 'Engineering', designation: 'Software Engineer', monthlyBasePay: 60000 });
    setMsg('Employee added to MongoDB.');
    load();
  }

  async function saveEdit(id: string) {
    await fetch('/api/users', { method: 'PATCH', headers: { 'Content-Type': 'application/json', 'x-user-role': user!.role }, body: JSON.stringify({ id, updates: editForm }) });
    setEditingId(null);
    setMsg('Employee profile & base pay updated in MongoDB.');
    load();
  }

  async function deleteEmployee(id: string) {
    await fetch(`/api/users?id=${id}`, { method: 'DELETE', headers: { 'x-user-role': user!.role } });
    setMsg('Employee removed from MongoDB.');
    load();
  }

  if (!canViewAll) {
    const me = staff[0];
    return (
      <div className="max-w-xl rounded-2xl border border-zinc-800 bg-[#111115] p-6 space-y-2 text-sm">
        <h1 className="text-xl font-black">Employee Self-Service Profile</h1>
        <p><strong>Name:</strong> {user?.name}</p><p><strong>Email:</strong> {user?.email}</p>
        <p><strong>Role:</strong> <span className="uppercase text-red-400">{user?.role}</span></p>
        <p><strong>Designation:</strong> {me?.designation || user?.designation || 'Software Engineer'}</p>
        <p><strong>Assigned Monthly Base Pay:</strong> ₹{(me?.monthlyBasePay || 60000).toLocaleString('en-IN')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black">Employee Directory & Payroll Assignment</h1>
        <p className="text-xs text-zinc-400">Co-Founder / CEO can add, edit roles/base pay, and delete personnel</p>
      </div>
      {msg && <div className="rounded-lg border border-red-600/40 bg-red-600/15 px-4 py-2 text-xs text-red-200">{msg}</div>}
      {isExec && (
        <form onSubmit={addEmployee} className="grid gap-3 rounded-2xl border border-zinc-800 bg-[#111115] p-5 sm:grid-cols-7">
          <input required placeholder="Full Name" value={newEmp.name} onChange={(e) => setNewEmp({ ...newEmp, name: e.target.value })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs" />
          <input required type="email" placeholder="Email" value={newEmp.email} onChange={(e) => setNewEmp({ ...newEmp, email: e.target.value })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs" />
          <input required type="password" placeholder="Password" value={newEmp.password} onChange={(e) => setNewEmp({ ...newEmp, password: e.target.value })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs" />
          <select value={newEmp.role} onChange={(e) => setNewEmp({ ...newEmp, role: e.target.value })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs">
            <option value="employee">employee</option><option value="hr">hr</option><option value="manager">manager</option><option value="finance">finance</option><option value="ceo">ceo</option><option value="cofounder">cofounder</option>
          </select>
          <input placeholder="Designation" value={newEmp.designation} onChange={(e) => setNewEmp({ ...newEmp, designation: e.target.value })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs" />
          <input required type="number" placeholder="Base Pay (INR)" value={newEmp.monthlyBasePay} onChange={(e) => setNewEmp({ ...newEmp, monthlyBasePay: Number(e.target.value) })} className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs" />
          <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white"><Plus className="h-3.5 w-3.5" /> Add Staff</button>
        </form>
      )}
      <div className="grid gap-4 sm:grid-cols-1 sm:grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 sm:grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {staff.map((m) => (
          <div key={m._id} className="rounded-xl border border-zinc-800 bg-[#111115] p-5 text-xs space-y-3">
            {editingId === m._id ? (
              <div className="space-y-2">
                <input value={editForm.name || ''} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="w-full rounded border border-zinc-700 bg-[#09090B] px-2.5 py-1.5" placeholder="Name" />
                <input value={editForm.designation || ''} onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })} className="w-full rounded border border-zinc-700 bg-[#09090B] px-2.5 py-1.5" placeholder="Designation" />
                <select value={editForm.role || 'employee'} onChange={(e) => setEditForm({ ...editForm, role: e.target.value })} className="w-full rounded border border-zinc-700 bg-[#09090B] px-2.5 py-1.5">
                  <option value="employee">employee</option><option value="hr">hr</option><option value="manager">manager</option><option value="finance">finance</option><option value="ceo">ceo</option><option value="cofounder">cofounder</option>
                </select>
                <input type="number" value={editForm.monthlyBasePay ?? 60000} onChange={(e) => setEditForm({ ...editForm, monthlyBasePay: Number(e.target.value) })} className="w-full rounded border border-zinc-700 bg-[#09090B] px-2.5 py-1.5" placeholder="Monthly Base Pay" />
                <div className="flex gap-2">
                  <button onClick={() => saveEdit(m._id)} className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1 font-bold text-white"><Save className="h-3 w-3" /> Save</button>
                  <button onClick={() => setEditingId(null)} className="rounded border border-zinc-700 px-3 py-1">Cancel</button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white">{m.name}</span>
                  <span className="rounded bg-red-600/20 px-2 py-0.5 text-[10px] font-bold uppercase text-red-400">{m.role}</span>
                </div>
                <div className="text-zinc-400">{m.email}</div>
                <div className="text-zinc-300">{m.designation} • {m.department}</div>
                <div className="rounded bg-[#09090B] p-2 font-semibold text-emerald-400">Monthly Base Pay: ₹{(m.monthlyBasePay || 60000).toLocaleString('en-IN')}</div>
                {isExec && (
                  <div className="flex gap-2 pt-1">
                    <button onClick={() => { setEditingId(m._id); setEditForm(m); }} className="rounded border border-zinc-700 px-3 py-1 hover:border-red-600">Edit & Pay</button>
                    <button onClick={() => deleteEmployee(m._id)} className="inline-flex items-center gap-1 rounded border border-red-600/40 bg-red-600/10 px-2.5 py-1 text-red-400 hover:bg-red-600 hover:text-white"><Trash2 className="h-3 w-3" /> Delete</button>
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

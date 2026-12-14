'use client';
import React, { useCallback, useEffect, useState } from 'react';
import { Printer, Save } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

interface EmpPay { _id: string; name: string; email: string; role: string; designation: string; monthlyBasePay: number; hraPercent: number; specialPercent: number; pfPercent: number; bonusINR: number; }

export default function PayrollPage() {
  const { user } = useAuth();
  const [employees, setEmployees] = useState<EmpPay[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [msg, setMsg] = useState('');
  const isExec = user?.role === 'cofounder' || user?.role === 'ceo';

  const load = useCallback(async () => {
    if (!user) return;
    const res = await fetch('/api/users', { headers: { 'x-user-role': user.role, 'x-user-email': user.email } });
    const d = await res.json();
    const list: EmpPay[] = d.users || [];
    setEmployees(list);
    if (list.length > 0 && !selectedId) setSelectedId(list[0]._id);
  }, [user, selectedId]);

  useEffect(() => { load(); }, [load]);

  const current = employees.find((e) => e._id === selectedId) || { _id: 'self', name: user?.name || 'Employee', email: user?.email || '', role: user?.role || 'employee', designation: user?.designation || 'Staff', monthlyBasePay: 60000, hraPercent: 25, specialPercent: 25, pfPercent: 12, bonusINR: 0 };
  const basic = current.monthlyBasePay || 60000;
  const hra = Math.round(basic * ((current.hraPercent ?? 25) / 100));
  const special = Math.round(basic * ((current.specialPercent ?? 25) / 100));
  const bonus = current.bonusINR || 0;
  const pf = Math.round(basic * ((current.pfPercent ?? 12) / 100));
  const netPay = basic + hra + special + bonus - pf;

  function updateField(field: keyof EmpPay, val: number) {
    setEmployees((prev) => prev.map((emp) => (emp._id === current._id ? { ...emp, [field]: val } : emp)));
  }

  async function savePayroll() {
    if (!isExec || current._id === 'self') return;
    const res = await fetch('/api/users', { method: 'PATCH', headers: { 'Content-Type': 'application/json', 'x-user-role': user!.role }, body: JSON.stringify({ id: current._id, updates: { monthlyBasePay: current.monthlyBasePay, bonusINR: current.bonusINR } }) });
    if (res.ok) setMsg(`Saved ${current.name}'s individual payroll in MongoDB.`);
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-black">Individual Employee Payroll & Payslips</h1>
          <p className="text-xs text-zinc-400">Separate salary records per employee • Co-Founder / CEO editable</p>
        </div>
        <div className="flex gap-2">
          {isExec && current._id !== 'self' && (
            <button onClick={savePayroll} className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-bold"><Save className="h-4 w-4" /> Save Employee Pay</button>
          )}
          <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-[#111115] px-4 py-2 text-xs font-bold"><Printer className="h-4 w-4" /> Print Payslip</button>
        </div>
      </div>
      {msg && <div className="rounded-lg border border-red-600/40 bg-red-600/15 p-3 text-xs text-red-200 print:hidden">{msg}</div>}
      {employees.length > 1 && (
        <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} className="w-full rounded-lg border border-zinc-800 bg-[#111115] px-4 py-2.5 text-sm print:hidden">
          {employees.map((e) => <option key={e._id} value={e._id}>{e.name} ({e.email}) — {e.role.toUpperCase()}</option>)}
        </select>
      )}
      <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-6 space-y-4 text-sm">
        <div className="flex justify-between border-b border-zinc-800 pb-4">
          <div><div className="text-lg font-black text-white">{current.name}</div><div className="text-xs text-zinc-400">{current.email} • {current.designation}</div></div>
          <div className="text-right text-xs text-red-400 font-bold">FASTEVIX SOLUTIONS PRIVATE LIMITED PAYSLIP</div>
        </div>
        <div className="flex items-center justify-between">
          <span>Monthly Base Pay (INR)</span>
          {isExec && current._id !== 'self' ? <input type="number" value={basic} onChange={(e) => updateField('monthlyBasePay', Number(e.target.value))} className="w-36 rounded border border-zinc-700 bg-[#09090B] px-2.5 py-1 text-right font-bold" /> : <span className="font-bold">₹{basic.toLocaleString('en-IN')}</span>}
        </div>
        <div className="flex items-center justify-between"><span>HRA (25% of Base)</span><span>₹{hra.toLocaleString('en-IN')}</span></div>
        <div className="flex items-center justify-between"><span>Special Allowance (25% of Base)</span><span>₹{special.toLocaleString('en-IN')}</span></div>
        <div className="flex items-center justify-between">
          <span>Performance Bonus (INR)</span>
          {isExec && current._id !== 'self' ? <input type="number" value={bonus} onChange={(e) => updateField('bonusINR', Number(e.target.value))} className="w-36 rounded border border-zinc-700 bg-[#09090B] px-2.5 py-1 text-right" /> : <span>₹{bonus.toLocaleString('en-IN')}</span>}
        </div>
        <div className="flex items-center justify-between text-red-400"><span>Provident Fund Deduction (12%)</span><span>- ₹{pf.toLocaleString('en-IN')}</span></div>
        <div className="flex justify-between border-t border-zinc-800 pt-4 text-base font-black text-white"><span>Net Take-Home Salary</span><span>₹{netPay.toLocaleString('en-IN')}</span></div>
      </div>
    </div>
  );
}

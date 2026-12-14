'use client';
import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, Users, Lock, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

function LoginFormContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { login } = useAuth();
  const [mode, setMode] = useState<'staff' | 'cofounder'>('staff');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMode(searchParams.get('mode') === 'cofounder' ? 'cofounder' : 'staff');
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, portalMode: mode }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');
      login(data.user);
      router.push(data.user.role === 'cofounder' ? '/portal/cofounder-admin' : '/portal');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-4 text-white">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>
        <div className="animate-fade-up rounded-2xl border border-zinc-800 bg-[#111115] transition-all duration-300 p-5 sm:p-8 shadow-2xl">
          <div className="mb-6 grid grid-cols-2 rounded-xl border border-zinc-800 bg-[#09090B] p-1">
            <button type="button" onClick={() => { setMode('staff'); setError(''); }} className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold ${mode === 'staff' ? 'bg-zinc-800 text-white' : 'text-zinc-400'}`}>
              <Users className="h-4 w-4" /> Staff / Manager
            </button>
            <button type="button" onClick={() => { setMode('cofounder'); setError(''); }} className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold ${mode === 'cofounder' ? 'bg-red-600 text-white' : 'text-zinc-400'}`}>
              <ShieldCheck className="h-4 w-4" /> Co-Founder Portal
            </button>
          </div>
          <h1 className="text-2xl font-black">{mode === 'cofounder' ? 'Co-Founder Master Access' : 'Fastevix Solutions Private Limited Staff Login'}</h1>
          <p className="mb-6 mt-1 text-xs text-zinc-400">{mode === 'cofounder' ? 'Restricted executive authentication.' : 'Sign in with Co-Founder provisioned credentials.'}</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={mode === 'cofounder' ? 'founder@fastevix' : 'name@fastevix'} className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-4 py-2.5 text-sm text-white focus:border-red-600 focus:outline-none" />
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••••" className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-4 py-2.5 text-sm text-white focus:border-red-600 focus:outline-none" />
            {error && <div className="rounded-lg border border-red-600/50 bg-red-600/15 p-3 text-xs text-red-300">{error}</div>}
            <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 py-3 text-sm font-bold text-white hover:bg-red-500 disabled:opacity-50">
              <Lock className="h-4 w-4" /> {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense fallback={<div className="min-h-screen bg-[#09090B]" />}><LoginFormContent /></Suspense>;
}

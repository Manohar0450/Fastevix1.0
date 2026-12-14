'use client';
import React, { useCallback, useEffect, useState } from 'react';
import { Bell, Shield, Activity, Globe, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

export default function PortalOverviewPage() {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState<{ _id: string; title: string; content: string; priority: string; postedBy: string }[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState('High');
  const isExec = user?.role === 'cofounder' || user?.role === 'ceo';

  const load = useCallback(() => {
    fetch('/api/announcements').then((r) => r.json()).then((d) => setAnnouncements(d.announcements || [])).catch(() => {});
  }, []);

  useEffect(() => { load(); }, [load]);

  async function publish(e: React.FormEvent) {
    e.preventDefault();
    if (!title || !content) return;
    await fetch('/api/announcements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': user!.role },
      body: JSON.stringify({ title, content, priority, postedBy: user?.name }),
    });
    setTitle(''); setContent('');
    load();
  }

  async function removeAnn(id: string) {
    await fetch(`/api/admin/crud?collection=announcements&id=${id}`, { method: 'DELETE', headers: { 'x-user-role': 'cofounder' } });
    load();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl sm:text-3xl font-black">Welcome, {user?.name}</h1>
        <p className="mt-1 text-sm text-zinc-400">Fastevix Solutions Private Limited Command Center • Role: <span className="font-bold uppercase text-red-500">{user?.role}</span></p>
      </div>
      <div className="grid gap-5 sm:grid-cols-1 sm:grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <div className="animate-fade-up rounded-xl border border-zinc-800 bg-[#111115] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-red-600/60 hover:shadow-lg hover:shadow-red-600/10">
          <div className="flex justify-between text-xs text-zinc-400"><span>Domain</span><Globe className="h-4 w-4 text-red-500" /></div>
          
        </div>
        <div className="animate-fade-up rounded-xl border border-zinc-800 bg-[#111115] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-red-600/60 hover:shadow-lg hover:shadow-red-600/10">
          <div className="flex justify-between text-xs text-zinc-400"><span>Clearance</span><Shield className="h-4 w-4 text-red-500" /></div>
          <div className="mt-2 text-xl font-extrabold uppercase">{user?.role}</div>
        </div>
        <div className="animate-fade-up rounded-xl border border-zinc-800 bg-[#111115] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-red-600/60 hover:shadow-lg hover:shadow-red-600/10">
          <div className="flex justify-between text-xs text-zinc-400"><span>Bulletins</span><Activity className="h-4 w-4 text-red-500" /></div>
          <div className="mt-2 text-xl font-extrabold">{announcements.length}</div>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-6 space-y-5">
        <div className="flex items-center gap-2"><Bell className="h-5 w-5 text-red-500" /><h2 className="text-lg font-bold">Company Announcements</h2></div>
        {isExec && (
          <form onSubmit={publish} className="grid gap-3 rounded-xl border border-zinc-800 bg-[#09090B] p-4 sm:grid-cols-1 sm:grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            <input required placeholder="Announcement Headline" value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-lg border border-zinc-800 bg-[#111115] px-3 py-2 text-xs" />
            <input required placeholder="Message Details" value={content} onChange={(e) => setContent(e.target.value)} className="rounded-lg border border-zinc-800 bg-[#111115] px-3 py-2 text-xs" />
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="rounded-lg border border-zinc-800 bg-[#111115] px-3 py-2 text-xs">
              <option>Normal</option><option>High</option><option>Critical</option>
            </select>
            <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-500">
              <Plus className="h-3.5 w-3.5" /> Post Announcement
            </button>
          </form>
        )}
        {announcements.length === 0 ? <p className="text-sm text-zinc-500">No announcements posted yet.</p> : (
          <div className="space-y-3">
            {announcements.map((a) => (
              <div key={a._id} className="flex items-start justify-between gap-4 rounded-xl border border-zinc-800 bg-[#09090B] p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold">{a.title}</h3>
                    <span className="rounded bg-red-600/20 px-2 py-0.5 text-[10px] font-bold uppercase text-red-400">{a.priority}</span>
                  </div>
                  <p className="mt-2 text-sm text-zinc-300">{a.content}</p>
                  <p className="mt-1 text-[11px] text-zinc-500">Posted by {a.postedBy}</p>
                </div>
                {isExec && (
                  <button onClick={() => removeAnn(a._id)} className="rounded border border-red-600/40 p-1.5 text-red-400 hover:bg-red-600 hover:text-white">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

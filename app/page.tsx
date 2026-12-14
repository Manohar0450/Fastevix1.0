'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, Terminal, ArrowRight, CheckCircle2, Cpu, Send, Layers } from 'lucide-react';

interface ServiceItem { _id?: string; title: string; category: string; description: string; deliverables: string[]; startingPriceINR: string; }

export default function HomePage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [form, setForm] = useState({ clientName: '', clientEmail: '', company: '', serviceInterest: 'Custom Web & Full-Stack Platforms', budget: 'INR 1L - 3L', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    fetch('/api/services').then((r) => r.json()).then((d) => { if (Array.isArray(d.services)) setServices(d.services); }).catch(() => {});
  }, []);

  async function handleInquirySubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg('');
    try {
      const res = await fetch('/api/inquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      setStatusMsg('Project proposal request received. A Co-Founder will review shortly.');
      setForm({ clientName: '', clientEmail: '', company: '', serviceInterest: 'Custom Web & Full-Stack Platforms', budget: 'INR 1L - 3L', message: '' });
    } catch (err: unknown) {
      setStatusMsg(err instanceof Error ? err.message : 'Failed to send request');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-white">
      <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-[#09090B]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-4 sm:px-6 sm:py-4">
          <Link href="/" className="order-2 flex items-center gap-2 sm:gap-3 md:order-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-600 font-black text-white shadow-lg shadow-red-600/30">FS</div>
            <div>
              <span className="text-lg font-extrabold tracking-tight">Fastevix Solutions Private Limited</span>
              
            </div>
          </Link>
          <nav className="hidden items-center gap-8 text-sm font-medium text-zinc-300 md:flex">
            <a href="#services" className="transition hover:text-red-500">Software Services</a>
            <a href="#proposal" className="transition hover:text-red-500">Request Proposal</a>
            <Link href="/about" className="transition hover:text-red-500">About Us</Link>
            <Link href="/careers" className="transition hover:text-red-500">Careers</Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login?mode=staff" className="rounded-lg border border-zinc-700 bg-[#111115] px-4 py-2 text-sm font-semibold text-zinc-100 transition hover:border-red-600">Staff Sign In</Link>
            <Link href="/login?mode=cofounder" title="Co-Founder Login" aria-label="Co-Founder Login" className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-600 text-white shadow-md shadow-red-600/25 transition hover:bg-red-500">
              <ShieldCheck className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </header>

      <section className="bg-cyber-grid relative overflow-hidden border-b border-zinc-900 py-14 sm:py-20 md:py-24">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-80 w-[38rem] -translate-x-1/2 rounded-full bg-red-600/20 blur-3xl animate-glow" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="relative z-10 max-w-3xl animate-fade-up">
            <div className="animate-float mb-6 inline-flex items-center gap-2 rounded-full border border-red-600/40 bg-red-600/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-red-400 shadow-sm shadow-red-600/20">
              <Terminal className="h-3.5 w-3.5" /> Enterprise Software & Applied AI Studio
            </div>
            <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-5xl md:text-6xl">
              Precision-Engineered Software for <span className="text-red-600">High-Velocity</span> Enterprises.
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-zinc-400">
              Fastevix Solutions Private Limited architects full-stack web platforms, cross-platform mobile apps, cloud infrastructure, and applied AI integrations.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a href="#proposal" className="btn-shimmer inline-flex w-full justify-center items-center gap-2 rounded-lg bg-red-600 px-6 py-3.5 sm:w-auto text-sm font-bold text-white shadow-lg shadow-red-600/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-red-500 active:scale-95">
                Start a Project <ArrowRight className="h-4 w-4" />
              </a>
              <Link href="/login?mode=staff" className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-[#111115] px-6 py-3.5 text-sm font-semibold text-zinc-200 transition hover:border-zinc-700">
                Employee & Ops Portal
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="border-b border-zinc-900 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-red-500">Core Capabilities</p>
              <h2 className="mt-2 text-3xl font-extrabold">Software Engineering Services</h2>
            </div>
            <p className="text-sm text-zinc-400">Live service catalog synchronized with Fastevix Solutions Private Limited MongoDB Core</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((svc, idx) => (
              <div key={svc._id || idx} style={{ animationDelay: `${idx * 75}ms` }} className="animate-fade-up group flex flex-col justify-between rounded-2xl border border-zinc-800/90 bg-[#111115] p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-red-600/70 hover:shadow-xl hover:shadow-red-600/10">
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <span className="rounded bg-red-600/15 px-2.5 py-1 text-xs font-bold text-red-400">{svc.category}</span>
                    <Cpu className="h-5 w-5 text-zinc-500 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110 group-hover:text-red-500" />
                  </div>
                  <h3 className="text-xl font-bold text-white">{svc.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-400">{svc.description}</p>
                  <ul className="mt-5 space-y-2">
                    {(svc.deliverables || []).map((item, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs text-zinc-300">
                        <CheckCircle2 className="h-4 w-4 text-red-500" /> {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-zinc-800 pt-4">
                  <span className="text-xs text-zinc-500">Engagement</span>
                  <span className="text-sm font-bold text-white">{svc.startingPriceINR}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="proposal" className="py-20">
        <div className="mx-auto max-w-4xl px-6">
          <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-8 sm:p-10">
            <div className="mb-8 flex items-center gap-3">
              <div className="rounded-lg bg-red-600/15 p-2.5 text-red-500"><Layers className="h-6 w-6" /></div>
              <div>
                <h2 className="text-2xl font-extrabold">Request a Project Proposal</h2>
                <p className="text-sm text-zinc-400">Direct submission to Fastevix Solutions Private Limited Co-Founder Leadership</p>
              </div>
            </div>
            <form onSubmit={handleInquirySubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <input required value={form.clientName} onChange={(e) => setForm({ ...form, clientName: e.target.value })} placeholder="Your Full Name *" className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-4 py-2.5 text-sm text-white focus:border-red-600 focus:outline-none" />
                <input required type="email" value={form.clientEmail} onChange={(e) => setForm({ ...form, clientEmail: e.target.value })} placeholder="Work Email *" className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-4 py-2.5 text-sm text-white focus:border-red-600 focus:outline-none" />
              </div>
              <div className="grid gap-5 sm:grid-cols-3">
                <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Company / Org" className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-4 py-2.5 text-sm text-white focus:border-red-600 focus:outline-none" />
                <select value={form.serviceInterest} onChange={(e) => setForm({ ...form, serviceInterest: e.target.value })} className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-4 py-2.5 text-sm text-white focus:border-red-600 focus:outline-none">
                  {services.map((s, i) => <option key={i} value={s.title}>{s.title}</option>)}
                </select>
                <select value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-4 py-2.5 text-sm text-white focus:border-red-600 focus:outline-none">
                  <option>Under INR 1L</option>
                  <option>INR 1L - 3L</option>
                  <option>INR 3L - 10L</option>
                  <option>INR 10L+ Enterprise</option>
                </select>
              </div>
              <textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Describe your target architecture, timeline, and deliverables... *" className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-4 py-2.5 text-sm text-white focus:border-red-600 focus:outline-none" />
              {statusMsg && <div className="rounded-lg border border-red-600/40 bg-red-600/10 p-3 text-sm text-red-200">{statusMsg}</div>}
              <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-500 disabled:opacity-50">
                <Send className="h-4 w-4" /> {submitting ? 'Submitting...' : 'Submit Project Inquiry'}
              </button>
            </form>
          </div>
        </div>
      </section>

            <section className="border-t border-zinc-900 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-red-500">Leadership</p>
          <h2 className="mt-2 text-2xl font-extrabold">Co-Founders — Fastevix Solutions Private Limited</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-red-600/60 hover:shadow-lg hover:shadow-red-600/10">
              <div className="text-lg font-bold text-white">Nallamsetty Sri Krishna Manohar</div>
              <div className="mt-1 text-xs font-semibold uppercase tracking-wider text-red-400">Co-Founder • Fastevix Solutions Private Limited</div>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-6">
              <div className="text-lg font-bold text-white">Palepu Stephen</div>
              <div className="mt-1 text-xs font-semibold uppercase tracking-wider text-red-400">Co-Founder • Fastevix Solutions Private Limited</div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-zinc-900 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
          <p className="text-xs text-zinc-500">
            © {new Date().getFullYear()} Fastevix Solutions Private Limited. All Rights Reserved.
          </p>
          <div className="flex items-center gap-3">
            <a
              href="#"
              aria-label="Facebook"
              title="Facebook (Coming Soon)"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-[#111115] text-zinc-400 transition hover:border-red-600 hover:text-white"
            >
              <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
              </svg>
            </a>
            <a
              href="#"
              aria-label="LinkedIn"
              title="LinkedIn (Coming Soon)"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-[#111115] text-zinc-400 transition hover:border-red-600 hover:text-white"
            >
              <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
              </svg>
            </a>
            <a
              href="#"
              aria-label="X"
              title="X (Coming Soon)"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-[#111115] text-zinc-400 transition hover:border-red-600 hover:text-white"
            >
              <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a
              href="#"
              aria-label="YouTube"
              title="YouTube (Coming Soon)"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-[#111115] text-zinc-400 transition hover:border-red-600 hover:text-white"
            >
              <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

import Link from 'next/link';
import { ShieldCheck, ArrowLeft } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#09090B] text-white">
      <header className="border-b border-zinc-800/80 bg-[#09090B]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-600 font-black text-white">
              FS
            </div>
            <span className="text-lg font-extrabold tracking-tight">
              Fastevix Solutions Private Limited
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/login?mode=staff"
              className="rounded-lg border border-zinc-700 bg-[#111115] px-4 py-2 text-sm font-semibold text-zinc-100 hover:border-red-600"
            >
              Staff Sign In
            </Link>
            <Link
              href="/login?mode=cofounder"
              title="Co-Founder Login"
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-600 text-white hover:bg-red-500"
            >
              <ShieldCheck className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-20 space-y-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>

        <div className="animate-fade-up rounded-2xl border border-zinc-800 bg-[#111115] transition-all duration-300 p-5 sm:p-8 sm:p-10 space-y-6">
          <p className="text-xs font-bold uppercase tracking-widest text-red-500">About Us</p>
          <h1 className="text-3xl font-black tracking-tight sm:text-2xl sm:text-4xl">
            Fastevix Solutions Private Limited
          </h1>
          <p className="text-base leading-relaxed text-zinc-300">
            Fastevix Solutions Private Limited is a technology and software engineering company
            focused on building reliable, scalable digital products for modern businesses. We
            specialize in custom full-stack web applications, cross-platform mobile apps, cloud
            infrastructure, enterprise ERP systems, and applied AI solutions engineered for speed,
            security, and real-world impact.
          </p>

          <div className="border-t border-zinc-800 pt-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Co-Founders
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-zinc-800 bg-[#09090B] p-4">
                <div className="font-bold text-white">Nallamsetty Sri Krishna Manohar</div>
                <div className="mt-1 text-xs text-red-400">Co-Founder</div>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-[#09090B] p-4">
                <div className="font-bold text-white">Palepu Stephen</div>
                <div className="mt-1 text-xs text-red-400">Co-Founder</div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

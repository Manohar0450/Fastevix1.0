import Link from 'next/link';

export default function CareersPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-4 sm:px-6 text-center text-white">
      <div className="w-full max-w-md animate-fade-up rounded-2xl border border-zinc-800 bg-[#111115] transition-all duration-300 p-5 sm:p-8">
        <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-red-600 text-xs font-black">
          FS
        </div>
        <h1 className="text-2xl font-black tracking-tight">Careers</h1>
        <p className="mt-2 text-sm text-zinc-400">No jobs available</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg border border-zinc-700 bg-[#09090B] px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:border-red-600 hover:text-white"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
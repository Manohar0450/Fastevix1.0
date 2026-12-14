'use client';
import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, ShieldAlert, FileSignature, ReceiptIndianRupee, Users, CalendarClock, Wallet, Briefcase, LogOut, Menu, X, Bell, Check } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

interface Notif { _id: string; title: string; message: string; link: string; read: boolean; createdAt: string; }

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [notifs, setNotifs] = useState<Notif[]>([]);
  const [openBell, setOpenBell] = useState(false);

  useEffect(() => { if (!loading && !user) router.push('/login'); }, [user, loading, router]);

  const loadNotifs = useCallback(async () => {
    if (user?.role !== 'cofounder') return;
    try {
      const res = await fetch('/api/notifications', { headers: { 'x-user-role': 'cofounder' } });
      const d = await res.json();
      setNotifs(d.notifications || []);
    } catch {}
  }, [user]);

  useEffect(() => {
    loadNotifs();
    const timer = setInterval(loadNotifs, 15000);
    return () => clearInterval(timer);
  }, [loadNotifs]);

  async function markAllRead() {
    await fetch('/api/notifications', { method: 'PATCH', headers: { 'Content-Type': 'application/json', 'x-user-role': 'cofounder' }, body: JSON.stringify({ markAll: true }) });
    loadNotifs();
  }

  if (loading || !user) return <div className="relative flex min-h-screen w-full overflow-x-hidden bg-[#09090b] text-zinc-100">Verifying Session...</div>;

  const isCoFounder = user.role === 'cofounder';
  const unreadCount = notifs.filter((n) => !n.read).length;

  const nav = [
    { href: '/portal', label: 'Dashboard Overview', icon: LayoutDashboard, show: true },
    { href: '/portal/cofounder-admin', label: 'Co-Founder Master DB', icon: ShieldAlert, show: isCoFounder },
    { href: '/portal/offer-letter', label: 'Offer Letters & Approval', icon: FileSignature, show: user.role === 'hr' || user.role === 'manager' || isCoFounder },
    { href: '/portal/billing', label: 'Billing & GST (QS9400)', icon: ReceiptIndianRupee, show: isCoFounder || user.role === 'ceo' || user.role === 'finance' },
    { href: '/portal/employees', label: 'Employees & Profile', icon: Users, show: true },
    { href: '/portal/attendance', label: 'Attendance & Leaves', icon: CalendarClock, show: true },
    { href: '/portal/payroll', label: 'Payroll & Payslips', icon: Wallet, show: true },
    { href: '/portal/operations', label: 'Operations & Vault', icon: Briefcase, show: true },
  ];

  return (
    <div className="flex min-h-screen bg-[#09090B] text-white">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs md:hidden"
        />
      )}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-xs md:hidden"
        />
      )}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-zinc-800/90 bg-[#0d0d11] transition-transform duration-300 md:static md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-4 py-3.5 md:hidden">
          <span className="text-xs font-bold uppercase tracking-wider text-red-500">Fastevix Menu</span>
          <button
            type="button"
            aria-label="Close Sidebar"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div>
          <Link href="/" className="mb-6 flex items-center gap-2.5 px-2 pt-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600 text-xs font-black">FS</div>
            <div>
              <div className="text-sm font-extrabold">Fastevix Solutions Private Limited</div>
              
            </div>
          </Link>
          <nav className="space-y-1">
            {nav.filter((i) => i.show).map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-semibold ${pathname === item.href ? 'bg-red-600 text-white' : 'text-zinc-400 transition-all duration-200 hover:translate-x-1 hover:bg-zinc-800/70 hover:text-white'}`} onClick={() => { if (window.innerWidth < 768) setSidebarOpen(false); }}>
                  <Icon className="h-4 w-4" /> {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="border-t border-zinc-800 pt-4">
          <div className="mb-3 rounded-lg bg-[#09090B] p-3">
            <div className="truncate text-xs font-bold">{user.name}</div>
            <div className="truncate text-[11px] text-zinc-400">{user.email}</div>
            <span className="mt-1.5 inline-block rounded bg-red-600/20 px-2 py-0.5 text-[10px] font-bold uppercase text-red-400">{user.role}</span>
          </div>
          <button onClick={logout} className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-800 py-2 text-xs font-semibold text-zinc-300 hover:border-red-600 hover:text-red-400">
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-y-auto">
        {isCoFounder && (
          <div className="relative flex items-center justify-end border-b border-zinc-800 bg-[#111115]/80 px-8 py-3 print:hidden">
            <button onClick={() => setOpenBell(!openBell)} className="relative inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-[#09090B] px-3.5 py-2 text-xs font-bold hover:border-red-600">
              <Bell className="h-4 w-4 text-red-500" />
              <span>Co-Founder Alerts</span>
              {unreadCount > 0 && <span className="animate-pulse rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-black text-white shadow-sm shadow-red-500">{unreadCount}</span>}
            </button>

            {openBell && (
              <div className="animate-fade-up absolute right-8 top-14 z-50 right-4 w-[calc(100vw-2rem)] sm:right-8 sm:w-96 rounded-2xl border border-zinc-800 bg-[#111115] p-4 shadow-2xl">
                <div className="mb-3 flex items-center justify-between border-b border-zinc-800 pb-2">
                  <span className="text-xs font-black uppercase text-red-400">Approval Notifications</span>
                  {unreadCount > 0 && (
                    <button onClick={markAllRead} className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white">
                      <Check className="h-3 w-3" /> Mark all read
                    </button>
                  )}
                </div>
                {notifs.length === 0 ? (
                  <p className="py-4 text-center text-xs text-zinc-500">No notifications yet.</p>
                ) : (
                  <div className="max-h-72 space-y-2 overflow-y-auto">
                    {notifs.map((n) => (
                      <Link key={n._id} href={n.link} onClick={() => setOpenBell(false)} className={`block rounded-xl border p-3 text-xs transition ${n.read ? 'border-zinc-800 bg-[#09090B]/60 text-zinc-400' : 'border-red-600/40 bg-red-600/10 text-white'}`}>
                        <div className="font-bold">{n.title}</div>
                        <div className="mt-1 text-[11px] text-zinc-300">{n.message}</div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        <main className="min-w-0 flex-1 overflow-x-hidden p-4 sm:p-6 md:p-8 animate-fade-up">{children}</main>
      </div>
    </div>
  );
}

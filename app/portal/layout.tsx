'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  CalendarCheck,
  Database,
  FileText,
  FolderLock,
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
  Users,
  X,
} from 'lucide-react';

interface PortalUser {
  id?: string;
  name: string;
  email: string;
  role: string;
}

interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  read?: boolean;
}

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<PortalUser | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    const forceExitToMain = () => {
      try {
        (window as any).__FASTEVIX_TAB_AUTH__ = false;
        sessionStorage.removeItem('fastevix_user');
        localStorage.removeItem('fastevix_user');
        window.history.replaceState(null, '', '/');
      } catch {}
      setUser(null);
      router.replace('/');
    };

    // If page was reloaded (in-memory tab flag is false/missing), redirect immediately to main page
    const isTabAuthenticated = Boolean((window as any).__FASTEVIX_TAB_AUTH__);
    const raw = sessionStorage.getItem('fastevix_user') || localStorage.getItem('fastevix_user');

    if (!isTabAuthenticated || !raw) {
      forceExitToMain();
      return;
    }

    try {
      const parsed = JSON.parse(raw);
      setUser(parsed);

      if (parsed?.role === 'cofounder' || parsed?.role === 'ceo') {
        fetch('/api/notifications?role=cofounder')
          .then((res) => (res.ok ? res.json() : []))
          .then((data) => {
            if (Array.isArray(data)) setNotifications(data);
          })
          .catch(() => {});
      }
    } catch {
      forceExitToMain();
      return;
    }

    // Prevent browser Back button or bfcache from restoring logged-in portal screens
    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted || !(window as any).__FASTEVIX_TAB_AUTH__) {
        forceExitToMain();
      }
    };

    const handlePopState = () => {
      if (!window.location.pathname.startsWith('/portal')) {
        forceExitToMain();
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [router]);

  const handleLogout = () => {
    try {
      (window as any).__FASTEVIX_TAB_AUTH__ = false;
      sessionStorage.removeItem('fastevix_user');
      localStorage.removeItem('fastevix_user');
      window.history.replaceState(null, '', '/');
    } catch {}
    setUser(null);
    router.replace('/');
  };

  if (!user) {
    return null;
  }

  const isCoFounder = user.role === 'cofounder' || user.role === 'ceo';
  const canBilling = ['cofounder', 'ceo', 'finance', 'manager'].includes(user.role);
  const canOffers = ['cofounder', 'ceo', 'hr', 'manager'].includes(user.role);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const navItems = [
    { label: 'Command Center', href: '/portal', icon: LayoutDashboard, show: true },
    { label: 'Co-Founder Master DB', href: '/portal/cofounder-admin', icon: Database, show: isCoFounder },
    { label: 'Offer Letters & Approval', href: '/portal/offer-letter', icon: FileText, show: canOffers },
    { label: 'Leaves & Approvals', href: '/portal/leaves', icon: CalendarCheck, show: true },
    { label: 'Billing & GST (QS9400)', href: '/portal/billing', icon: Receipt, show: canBilling },
    { label: 'Employees & Profile', href: '/portal/employees', icon: Users, show: true },
    { label: 'Operations & Vault', href: '/portal/operations', icon: FolderLock, show: true },
  ].filter((item) => item.show);

  return (
    <div className="relative flex min-h-screen w-full overflow-x-hidden bg-[#09090b] text-zinc-100">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-xs md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-zinc-800/90 bg-[#0d0d11] transition-transform duration-300 ease-in-out md:static md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-zinc-800/90 px-5 py-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600 text-xs font-black text-white">
              FS
            </span>
            <div>
              <div className="text-sm font-black tracking-tight text-white">Fastevix ERP</div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-red-500">
                {user.role} Portal
              </div>
            </div>
          </button>
          <button
            type="button"
            aria-label="Close Sidebar"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-400 hover:text-white md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                  active
                    ? 'bg-red-600 text-white shadow-lg shadow-red-600/20'
                    : 'text-zinc-400 hover:bg-zinc-800/70 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-zinc-800/90 p-4">
          <div className="mb-3 rounded-xl border border-zinc-800 bg-zinc-900/70 p-3">
            <div className="truncate text-xs font-bold text-white">{user.name}</div>
            <div className="truncate text-[11px] text-zinc-400">{user.email}</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/80 px-3 py-2 text-xs font-bold text-zinc-300 transition hover:border-red-600/60 hover:text-red-400"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-zinc-800/90 bg-[#0d0d11]/95 px-4 backdrop-blur md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open Menu"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 p-2 text-zinc-200 transition hover:border-red-600/60 hover:text-white md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="truncate text-xs text-zinc-400">
              <span className="hidden sm:inline">Fastevix Solutions Private Limited • </span>
              <span className="font-bold uppercase text-red-500">{user.role}</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {isCoFounder && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-bold text-zinc-200 transition hover:border-red-600/60"
                >
                  <Bell className="h-4 w-4 text-red-500" />
                  <span className="hidden sm:inline">Alerts</span>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] font-black text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="fixed right-4 top-16 z-50 w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-zinc-800 bg-[#111115] p-4 shadow-2xl sm:absolute sm:right-0 sm:top-12 sm:w-96">
                    <div className="mb-3 flex items-center justify-between border-b border-zinc-800 pb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-white">
                        Co-Founder Alerts
                      </span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-zinc-400 hover:text-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-zinc-500">No pending alerts.</p>
                    ) : (
                      <div className="max-h-64 space-y-2 overflow-y-auto">
                        {notifications.map((n) => (
                          <div
                            key={n._id}
                            className="rounded-xl border border-zinc-800/80 bg-zinc-900/70 p-2.5 text-xs"
                          >
                            <div className="font-bold text-white">{n.title}</div>
                            <div className="mt-0.5 text-zinc-400">{n.message}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-300 transition hover:border-red-600/60 hover:text-white"
            >
              Exit to Main
            </button>
          </div>
        </header>

        <main className="min-w-0 flex-1 overflow-x-hidden p-4 sm:p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}

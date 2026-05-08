"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X, Zap, MessageSquare } from "lucide-react";
import { createClient } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";
import NotificationBell from "@/components/NotificationBell";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      if (data.user) fetchUnread(data.user.id);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchUnread(session.user.id);
      else setUnreadCount(0);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  async function fetchUnread(userId: string) {
    const { count } = await supabase
      .from("notifications")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId)
      .is("read_at", null);
    setUnreadCount(count ?? 0);
  }

  const isActive = (href: string) => pathname.startsWith(href);

  const navLinks = [
    { href: "/projects", label: "Projects" },
    { href: "/builders", label: "Builders" },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-slate-900">Build</span>
            <span className="text-indigo-600">Match</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  isActive(link.href) ? "text-indigo-600" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop auth */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <NotificationBell count={unreadCount} />
                <Link
                  href="/messages"
                  className={`text-sm font-medium transition-colors ${
                    isActive("/messages") ? "text-indigo-600" : "text-slate-600 hover:text-slate-900"
                  }`}
                  aria-label="Messages"
                >
                  <MessageSquare size={18} />
                </Link>
                <Link href="/dashboard" className="text-sm font-medium text-slate-600 hover:text-slate-900">
                  Dashboard
                </Link>
                <button
                  onClick={() => supabase.auth.signOut()}
                  className="text-sm font-medium text-slate-500 hover:text-slate-700"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="text-sm font-medium text-slate-600 hover:text-slate-900">
                  Log in
                </Link>
                <Link href="/auth/signup" className="bg-indigo-600 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
                  Get started free
                </Link>
              </>
            )}
          </div>

          {/* Mobile: bell + toggle */}
          <div className="flex items-center gap-1 md:hidden">
            {user && <NotificationBell count={unreadCount} />}
            <button
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block text-sm font-medium text-slate-700 hover:text-indigo-600"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            {user ? (
              <>
                <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="block text-sm font-medium text-slate-700">
                  Dashboard
                </Link>
                <Link href="/messages" onClick={() => setMobileOpen(false)} className="block text-sm font-medium text-slate-700">
                  Messages
                </Link>
                <Link href="/notifications" onClick={() => setMobileOpen(false)} className="block text-sm font-medium text-slate-700">
                  Notifications {unreadCount > 0 && <span className="ml-1 text-xs bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded-full font-semibold">{unreadCount}</span>}
                </Link>
                <button
                  onClick={() => { supabase.auth.signOut(); setMobileOpen(false); }}
                  className="block text-sm text-slate-500"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link href="/auth/login" onClick={() => setMobileOpen(false)} className="block text-sm font-medium text-slate-700">
                  Log in
                </Link>
                <Link href="/auth/signup" onClick={() => setMobileOpen(false)} className="block bg-indigo-600 text-white text-sm font-semibold px-4 py-2 rounded-lg text-center">
                  Get started free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

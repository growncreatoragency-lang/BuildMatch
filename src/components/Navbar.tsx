"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X, Zap, Search, LayoutDashboard } from "lucide-react";
import { createClient } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const isActive = (href: string) => pathname === href;

  const navLinks = [
    { href: "/search", label: "Find Contracts", icon: Search },
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-slate-900">GovWin</span>
              <span className="text-blue-600">AI</span>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2 text-sm font-bold transition-colors ${
                  isActive(link.href) ? "text-blue-600" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <link.icon size={18} />
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop auth */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <button
                  onClick={() => supabase.auth.signOut()}
                  className="text-sm font-bold text-slate-500 hover:text-slate-700 px-4 py-2"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="text-sm font-bold text-slate-600 hover:text-slate-900 px-4 py-2">
                  Log in
                </Link>
                <Link href="/auth/signup" className="bg-blue-600 text-white text-sm font-bold px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-colors shadow-sm">
                  Start Free
                </Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <div className="flex items-center md:hidden">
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
              className="flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-blue-600 p-2"
            >
              <link.icon size={18} />
              {link.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            {user ? (
              <button
                onClick={() => { supabase.auth.signOut(); setMobileOpen(false); }}
                className="w-full text-left text-sm font-bold text-slate-500 p-2"
              >
                Sign out
              </button>
            ) : (
              <>
                <Link href="/auth/login" onClick={() => setMobileOpen(false)} className="block text-sm font-bold text-slate-700 p-2">
                  Log in
                </Link>
                <Link href="/auth/signup" onClick={() => setMobileOpen(false)} className="block bg-blue-600 text-white text-sm font-bold px-4 py-3 rounded-xl text-center">
                  Start Free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

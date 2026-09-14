'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  ShieldCheck, 
  Database, 
  Sliders, 
  Table, 
  FileText, 
  Activity, 
  Search, 
  CheckSquare,
  Server,
  Menu, 
  X,
  LogOut,
  UserCheck
} from 'lucide-react';
import FxTicker from './FxTicker';

export default function HeaderNav() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  // Load and monitor user role state from local storage on route changes
  useEffect(() => {
    const role = localStorage.getItem('user_role');
    setUserRole(role);
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_role');
    setUserRole(null);
    router.push('/login');
  };

  const navLinks = [
    { href: '/', label: 'Data Lineage', icon: Database },
    { href: '/rules', label: 'Rules Engine', icon: Sliders },
    { href: '/blotter', label: 'Blotter & Audit', icon: Table },
    { href: '/liquidity', label: 'Liquidity Stress', icon: Activity },
    { href: '/drilldown', label: 'COREP Drill', icon: Search },
    { href: '/reports', label: 'XBRL Export', icon: FileText },
    { href: '/diagnostics', label: 'UI Diagnostics', icon: CheckSquare },
    { href: '/crud-monitor', label: 'CRUD Monitor', icon: Server },
  ];

  // Hide entire header on standalone auth page
  if (pathname === '/login') return null;

  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-[98%] mx-auto px-2 sm:px-4 h-16 flex items-center justify-between gap-2">
        
        {/* Brand Header */}
        <div className="flex items-center space-x-2 shrink-0">
          <div className="bg-indigo-600 p-1.5 rounded-xl shadow-lg shadow-indigo-500/30">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-xs sm:text-sm md:text-base text-white leading-tight">RegCore</h1>
            <p className="text-[8px] font-mono text-indigo-400 uppercase tracking-widest hidden sm:block">
              AxiomSL Architecture
            </p>
          </div>
        </div>

        {/* Global FX Ticker */}
        <div className="hidden 2xl:block flex-1 max-w-xs">
          <FxTicker />
        </div>

        {/* Desktop Navigation Bar */}
        <nav className="hidden xl:flex items-center space-x-1 shrink-0">
          {navLinks.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-semibold transition ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                }`}
              >
                <Icon className="w-3 h-3 text-indigo-400" /> {label}
              </Link>
            );
          })}
        </nav>

        {/* User Auth Profile & RBAC Role Controller */}
        <div className="flex items-center gap-2 shrink-0">
          {userRole ? (
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl">
              <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[10px] font-mono font-bold text-indigo-300 uppercase tracking-wider">
                {userRole.replace(/_/g, ' ')}
              </span>
              <button
                onClick={handleLogout}
                title="Sign Out of Session"
                className="text-slate-400 hover:text-rose-400 transition ml-1 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold shadow-md transition"
            >
              Sign In
            </Link>
          )}

          {/* Mobile / Laptop Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-1.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700 hover:text-white"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Medium Screen Overlay Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-slate-900 border-b border-slate-800 px-4 pt-2 pb-4 space-y-2">
          <div className="py-2 border-b border-slate-800">
            <FxTicker />
          </div>
          {navLinks.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-xs font-medium transition ${
                  isActive
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 text-indigo-400" /> {label}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
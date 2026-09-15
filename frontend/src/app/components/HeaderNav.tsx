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
  UserCheck,
  Users
} from 'lucide-react';
import FxTicker from './FxTicker';

export default function HeaderNav() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userRole, setUserRole] = useState<string>('SUPER_ADMIN');
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const role = localStorage.getItem('user_role') || 'SUPER_ADMIN';
    setUserRole(role);
  }, [pathname]);

  const handleLogout = () => {
    localStorage.clear();
    setUserRole('COMPLIANCE_OFFICER');
    router.push('/login');
  };

  const isSuperAdmin = userRole === 'SUPER_ADMIN' || userRole === 'System_Admin';

  const navLinks = [
    { href: '/', label: 'Overview', icon: ShieldCheck },
    { href: '/lineage', label: 'Data Lineage', icon: Database },
    { href: '/rules', label: 'Rules Engine', icon: Sliders },
    { href: '/blotter', label: 'Blotter & Audit', icon: Table },
    { href: '/liquidity', label: 'Liquidity Stress', icon: Activity },
    { href: '/drilldown', label: 'COREP Drill', icon: Search },
    { href: '/reports', label: 'XBRL Export', icon: FileText },
    ...(isSuperAdmin
      ? [
          { href: '/diagnostics', label: 'UI Diagnostics', icon: CheckSquare },
          { href: '/crud-monitor', label: 'CRUD Monitor', icon: Server },
          { href: '/users', label: 'Users & RBAC', icon: Users },
        ]
      : []),
  ];

  if (pathname === '/login') return null;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50 w-full shadow-xs">
      <div className="w-full px-4 h-14 flex items-center justify-between gap-3">
        
        {/* Brand Header */}
        <div className="flex items-center space-x-2.5 shrink-0">
          <div className="bg-blue-600 p-1.5 rounded shadow-xs">
            <ShieldCheck className="w-4 h-4 text-white" />
          </div>
          <div className="shrink-0">
            <h1 className="font-bold text-sm text-slate-900 leading-tight">RegCore</h1>
            <p className="text-[9px] font-mono text-blue-600 uppercase tracking-widest hidden sm:block">
              AxiomSL Enterprise Platform
            </p>
          </div>
        </div>

        {/* Global FX Ticker */}
        <div className="hidden 2xl:block max-w-xs">
          <FxTicker />
        </div>

        {/* Mac-Optimized Desktop Navigation (Auto-Scrolling, No Clipped Items) */}
        <nav className="hidden xl:flex items-center space-x-1 overflow-x-auto no-scrollbar py-1 flex-1 max-w-full">
          {navLinks.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-blue-600'}`} /> {label}
              </Link>
            );
          })}
        </nav>

        {/* Auth Badge */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-2 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded text-xs font-mono">
            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span className="text-slate-800 font-bold uppercase tracking-wider text-[10px] hidden sm:inline">
              {userRole.replace(/_/g, ' ')}
            </span>
            <button
              onClick={handleLogout}
              title="Sign Out"
              className="text-slate-500 hover:text-rose-600 transition ml-0.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-1.5 rounded bg-slate-100 text-slate-700 border border-slate-200 hover:text-black"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-4 space-y-2">
          {navLinks.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 w-full px-3.5 py-2 rounded text-xs font-medium transition ${
                  isActive
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                }`}
              >
                <Icon className="w-4 h-4 text-blue-600" /> {label}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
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
  const [userRole, setUserRole] = useState<string>('COMPLIANCE_OFFICER');
  const pathname = usePathname();
  const router = useRouter();

  // Load user role state safely on route changes
  useEffect(() => {
    const role = localStorage.getItem('user_role') || 'COMPLIANCE_OFFICER';
    setUserRole(role);
  }, [pathname]);

  const handleLogout = () => {
    localStorage.clear();
    setUserRole('COMPLIANCE_OFFICER');
    router.push('/login');
  };

  const isSuperAdmin = userRole === 'SUPER_ADMIN' || userRole === 'System_Admin';

  // Base navigation links visible to all authenticated roles
  const navLinks = [
    { href: '/', label: 'Overview', icon: ShieldCheck },
    { href: '/lineage', label: 'Data Lineage', icon: Database },
    { href: '/rules', label: 'Rules Engine', icon: Sliders },
    { href: '/blotter', label: 'Blotter & Audit', icon: Table },
    { href: '/liquidity', label: 'Liquidity Stress', icon: Activity },
    { href: '/drilldown', label: 'COREP Drill', icon: Search },
    { href: '/reports', label: 'XBRL Export', icon: FileText },
    // Restrict Admin & System Diagnostics Tools strictly to SUPER_ADMIN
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
    <header className="bg-[#121722] border-b border-[#242d40] sticky top-0 z-50">
      <div className="max-w-[98%] mx-auto px-3 sm:px-4 h-14 flex items-center justify-between gap-3">
        
        {/* Enterprise Brand Header */}
        <div className="flex items-center space-x-2 shrink-0">
          <div className="bg-indigo-600 p-1.5 rounded shadow-sm">
            <ShieldCheck className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-xs sm:text-sm text-white leading-tight font-sans">RegCore</h1>
            <p className="text-[9px] font-mono text-indigo-400 uppercase tracking-wider hidden sm:block">
              AxiomSL Architecture
            </p>
          </div>
        </div>

        {/* Global FX Ticker */}
        <div className="hidden 2xl:block max-w-xs">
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
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-semibold transition whitespace-nowrap ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-[#0b0e14] hover:bg-[#182030] text-slate-300 border border-[#242d40]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-indigo-400" /> {label}
              </Link>
            );
          })}
        </nav>

        {/* Authenticated RBAC Badge & Sign Out */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-2 bg-[#0b0e14] border border-[#242d40] px-3 py-1 rounded text-xs font-mono">
            <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-indigo-300 font-bold uppercase tracking-wider text-[11px]">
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

          {/* Mobile Screen Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-1.5 rounded bg-[#0b0e14] text-slate-300 border border-[#242d40] hover:text-white"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>
    
      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-[#121722] border-b border-[#242d40] px-4 pt-2 pb-4 space-y-2">
          <div className="py-2 border-b border-[#242d40]">
            <FxTicker />
          </div>
          {navLinks.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 w-full px-3.5 py-2 rounded text-xs font-medium transition ${
                  isActive
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'bg-[#0b0e14] text-slate-300 hover:bg-[#182030] border border-[#242d40]'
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
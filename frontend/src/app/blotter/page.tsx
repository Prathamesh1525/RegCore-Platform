'use client';

import React, { useEffect, useState } from 'react';
import { ShieldCheck, Database, Sliders, Table, FileText, CheckCircle2, Lock, PlusCircle, Menu, X } from 'lucide-react';
import Link from 'next/link';
import FxTicker from '../components/FxTicker';
import PersonaSwitcher, { Role } from '../components/PersonaSwitcher';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://regcore-platform.onrender.com';

export default function BlotterPage() {
  const [trades, setTrades] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [role, setRole] = useState<Role>('Compliance_Officer');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Modal & Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    counterparty: '',
    assetClass: 'Equities',
    notionalAmount: '',
    currency: 'USD',
  });

  useEffect(() => {
    const savedRole = (localStorage.getItem('user_role') as Role) || 'Compliance_Officer';
    setRole(savedRole);

    const handlePersonaChange = (e: any) => {
      if (e.detail) setRole(e.detail);
    };

    window.addEventListener('personaChanged', handlePersonaChange);
    return () => window.removeEventListener('personaChanged', handlePersonaChange);
  }, []);

  const fetchData = async () => {
    setErrorMsg(null);
    try {
      const [tradesRes, logsRes] = await Promise.all([
        fetch(`${API_BASE}/api/v1/blotter`, { headers: { 'x-user-role': role } }),
        fetch(`${API_BASE}/api/v1/blotter/audit-logs`, { headers: { 'x-user-role': role } }),
      ]);

      const tradesJson = await tradesRes.json();
      const logsJson = await logsRes.json();

      if (tradesJson.success && Array.isArray(tradesJson.data)) setTrades(tradesJson.data);
      if (logsJson.success && Array.isArray(logsJson.data)) setAuditLogs(logsJson.data);
    } catch (err) {
      console.error('Error fetching blotter:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [role]);

  const handleAuditSignoff = async (tradeId: string) => {
    setErrorMsg(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/blotter/audit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': role,
        },
        body: JSON.stringify({ tradeId, auditor: `${role}_Session` }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json.error || 'Permission denied: Compliance_Officer role required.');
        return;
      }

      fetchData();
    } catch (err) {
      console.error('Audit failed:', err);
    }
  };

  const handleBookTrade = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/api/v1/blotter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          traderId: `${role}_Desk`,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setIsModalOpen(false);
        setFormData({ counterparty: '', assetClass: 'Equities', notionalAmount: '', currency: 'USD' });
        fetchData();
      }
    } catch (err) {
      console.error('Trade booking failed:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col w-full overflow-x-hidden">
      {/* Universal Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-4 sm:px-6 sticky top-0 z-40">
        <div className="h-16 flex items-center justify-between gap-4 max-w-7xl mx-auto w-full">
          <div className="flex items-center space-x-3 shrink-0">
            <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-500/30">
              <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-sm sm:text-lg text-white leading-tight">RegCore Platform</h1>
              <p className="text-[9px] sm:text-[10px] font-mono text-indigo-400 uppercase tracking-widest hidden sm:block">
                AxiomSL & Nasdaq CV11 Architecture
              </p>
            </div>
          </div>

          <div className="hidden xl:flex items-center space-x-4">
            <FxTicker />
            <PersonaSwitcher />
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-2 shrink-0">
            <Link href="/" className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-700 transition">
              <Database className="w-3.5 h-3.5" /> Data Lineage
            </Link>
            <Link href="/rules" className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-700 transition">
              <Sliders className="w-3.5 h-3.5" /> Rules Engine
            </Link>
            <Link href="/blotter" className="flex items-center gap-1.5 bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow transition">
              <Table className="w-3.5 h-3.5" /> Blotter & Audit
            </Link>
            <Link href="/reports" className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-700 transition">
              <FileText className="w-3.5 h-3.5" /> XBRL Export
            </Link>
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg bg-slate-800 text-slate-300 border border-slate-700 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-800 py-3 space-y-3">
            <div className="pb-2 border-b border-slate-800">
              <PersonaSwitcher />
            </div>
            <Link href="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-700">
              <Database className="w-4 h-4 text-indigo-400" /> Data Lineage
            </Link>
            <Link href="/rules" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-700">
              <Sliders className="w-4 h-4 text-indigo-400" /> Rules Engine
            </Link>
            <Link href="/blotter" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold">
              <Table className="w-4 h-4" /> Blotter & Audit
            </Link>
            <Link href="/reports" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-700">
              <FileText className="w-4 h-4 text-indigo-400" /> XBRL Export
            </Link>
          </div>
        )}
      </header>

      {/* Permission Security Banner */}
      {errorMsg && (
        <div className="bg-rose-950/90 border-b border-rose-800 px-4 sm:px-6 py-2.5 flex items-center gap-2 text-xs text-rose-200 font-mono">
          <Lock className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <main className="flex-1 p-4 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 max-w-7xl mx-auto w-full">
        {/* Trade Ledger Panel */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 overflow-hidden">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
            <div>
              <h2 className="text-base font-semibold text-white">Financial Trade Blotter</h2>
              <p className="text-xs text-slate-400">Live Trade Positions with Central Bank Valuation</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setIsModalOpen(true)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow flex items-center gap-1.5 transition cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" /> Book Trade
              </button>
              <span className="text-xs font-mono bg-slate-800 text-slate-300 px-3 py-1 rounded-full border border-slate-700">
                Persona: {role}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full text-left text-xs min-w-[550px]">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-mono">
                  <th className="pb-3">TRADE ID</th>
                  <th className="pb-3">COUNTERPARTY</th>
                  <th className="pb-3">ASSET CLASS</th>
                  <th className="pb-3">NOTIONAL VALUE</th>
                  <th className="pb-3">STATUS</th>
                  <th className="pb-3 text-right">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {Array.isArray(trades) && trades.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-950/50 transition">
                    <td className="py-3 font-mono font-bold text-indigo-400">{t.id}</td>
                    <td className="py-3 font-medium text-slate-200">{t.counterparty}</td>
                    <td className="py-3 text-slate-400">{t.assetClass}</td>
                    <td className="py-3 font-mono font-bold text-white">
                      {t.currency} ${(t.notionalAmount || 0).toLocaleString()}
                    </td>
                    <td className="py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        t.status === 'Audited' ? 'bg-sky-950 text-sky-400 border border-sky-800' :
                        t.status === 'Flagged' ? 'bg-rose-950 text-rose-400 border border-rose-800' :
                        'bg-emerald-950 text-emerald-400 border border-emerald-800'
                      }`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      {t.status !== 'Audited' ? (
                        <button
                          onClick={() => handleAuditSignoff(t.id)}
                          className={`px-3 py-1 rounded text-[11px] font-semibold transition border ${
                            role === 'Compliance_Officer'
                              ? 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-500 shadow cursor-pointer'
                              : 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
                          }`}
                        >
                          Sign-off Audit
                        </button>
                      ) : (
                        <span className="text-slate-500 font-mono text-[11px] flex items-center justify-end gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" /> Signed Off
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Compliance Audit Trail Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6">
          <h2 className="text-base font-semibold text-white mb-4">Compliance Audit Trail</h2>
          <div className="space-y-3">
            {Array.isArray(auditLogs) && auditLogs.map((log) => (
              <div key={log.id} className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-xs space-y-1">
                <div className="flex justify-between font-mono text-indigo-400 font-bold">
                  <span>{log.tradeId}</span>
                  <span className="text-slate-500 text-[10px]">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <div className="text-slate-300 font-semibold">{log.action}</div>
                <div className="text-[11px] text-slate-500 font-mono">Auditor: {log.performedBy}</div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Book New Trade Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 w-full max-w-md space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Book New Institutional Position</h3>
            <form onSubmit={handleBookTrade} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Counterparty</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Barclays Capital"
                  value={formData.counterparty}
                  onChange={(e) => setFormData({ ...formData, counterparty: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Asset Class</label>
                  <select
                    value={formData.assetClass}
                    onChange={(e) => setFormData({ ...formData, assetClass: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono"
                  >
                    <option>Equities</option>
                    <option>Fixed Income</option>
                    <option>FX Derivatives</option>
                    <option>Commodities</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Currency</label>
                  <select
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono"
                  >
                    <option>USD</option>
                    <option>EUR</option>
                    <option>GBP</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Notional Amount</label>
                <input
                  type="number"
                  required
                  placeholder="2500000"
                  value={formData.notionalAmount}
                  onChange={(e) => setFormData({ ...formData, notionalAmount: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded font-semibold hover:bg-slate-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 text-white rounded font-semibold hover:bg-indigo-500 shadow transition"
                >
                  Ingest Position
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
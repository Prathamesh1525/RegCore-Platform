'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Lock, PlusCircle, RefreshCw, FileText } from 'lucide-react';
import PersonaSwitcher, { Role } from '../components/PersonaSwitcher';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://regcore-platform.onrender.com';

export default function BlotterPage() {
  const [trades, setTrades] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [role, setRole] = useState<Role>('Compliance_Officer');
  const [loading, setLoading] = useState<boolean>(false);
  const [booking, setBooking] = useState<boolean>(false);
  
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
    setLoading(true);
    try {
      const normalizedRole = role.toUpperCase().replace(/\s+/g, '_');
      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') || '' : '';

      const headers = {
        'Content-Type': 'application/json',
        'x-user-role': normalizedRole,
        'X-User-Role': normalizedRole,
        'x-user-identity': normalizedRole,
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      };

      const [tradesRes, logsRes] = await Promise.all([
        fetch(`${API_BASE}/api/v1/blotter`, { headers }),
        fetch(`${API_BASE}/api/v1/blotter/audit-logs`, { headers }),
      ]);

      const tradesJson = await tradesRes.json();
      const logsJson = await logsRes.json();

      if (tradesJson.success && Array.isArray(tradesJson.data)) setTrades(tradesJson.data);
      if (logsJson.success && Array.isArray(logsJson.data)) setAuditLogs(logsJson.data);
    } catch (err) {
      console.error('Error fetching blotter:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [role]);

  const handleAuditSignoff = async (tradeId: string) => {
    setErrorMsg(null);
    try {
      const normalizedRole = role.toUpperCase().replace(/\s+/g, '_');
      const res = await fetch(`${API_BASE}/api/v1/blotter/audit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': normalizedRole,
          'X-User-Role': normalizedRole,
          'x-user-identity': normalizedRole,
        },
        body: JSON.stringify({ tradeId, auditor: `${normalizedRole}_Session` }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json.error || 'Permission denied: Compliance sign-off authorization required.');
        return;
      }

      fetchData();
    } catch (err) {
      console.error('Audit failed:', err);
    }
  };

  const handleBookTrade = async (e: React.FormEvent) => {
    e.preventDefault();
    setBooking(true);
    setErrorMsg(null);
    try {
      const normalizedRole = role.toUpperCase().replace(/\s+/g, '_');
      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') || '' : '';

      const res = await fetch(`${API_BASE}/api/v1/blotter`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-user-role': normalizedRole,
          'X-User-Role': normalizedRole,
          'x-user-identity': normalizedRole,
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          ...formData,
          notionalAmount: parseFloat(formData.notionalAmount),
          traderId: `${normalizedRole}_Desk`,
        }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setIsModalOpen(false);
        setFormData({ counterparty: '', assetClass: 'Equities', notionalAmount: '', currency: 'USD' });
        fetchData();
      } else {
        setErrorMsg(json.error || 'Trade booking failed due to permission or header restrictions.');
      }
    } catch (err) {
      console.error('Trade booking failed:', err);
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6 space-y-6 max-w-7xl mx-auto w-full">
      {/* Role Controller Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white border border-slate-200 p-4 rounded-lg shadow-xs">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-blue-600" />
          <span className="text-xs font-mono text-slate-500 font-bold uppercase">Security Persona Context:</span>
        </div>
        <PersonaSwitcher />
      </div>

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 rounded-lg px-4 py-3 flex items-center gap-2 text-xs text-rose-700 font-mono">
          <Lock className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Blotter Table */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg p-5 space-y-4 shadow-xs">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Financial Trade Blotter</h2>
              <p className="text-xs text-slate-500 font-mono mt-0.5">Live Trade Positions with Central Bank Valuation</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setIsModalOpen(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-xs font-semibold shadow-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" /> Book Trade
              </button>
              <button
                onClick={fetchData}
                className="text-slate-400 hover:text-slate-600 transition cursor-pointer p-1"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full text-left text-xs font-mono min-w-[550px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-[10px] uppercase bg-slate-50">
                  <th className="p-2.5">TRADE ID</th>
                  <th className="p-2.5">COUNTERPARTY</th>
                  <th className="p-2.5">ASSET CLASS</th>
                  <th className="p-2.5">NOTIONAL VALUE</th>
                  <th className="p-2.5">STATUS</th>
                  <th className="p-2.5 text-right">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {Array.isArray(trades) && trades.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 transition">
                    <td className="p-2.5 font-bold text-blue-700">{t.id}</td>
                    <td className="p-2.5 font-semibold text-slate-900 font-sans">{t.counterparty}</td>
                    <td className="p-2.5 text-slate-600">{t.assetClass}</td>
                    <td className="p-2.5 font-bold text-slate-900 font-mono-nums">
                      {t.currency} ${(t.notionalAmount || 0).toLocaleString()}
                    </td>
                    <td className="p-2.5">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        t.status === 'Audited' ? 'bg-sky-50 text-sky-700 border border-sky-200' :
                        t.status === 'Flagged' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                        'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="p-2.5 text-right">
                      {t.status !== 'Audited' ? (
                        <button
                          onClick={() => handleAuditSignoff(t.id)}
                          className="px-3 py-1 rounded text-[11px] font-semibold transition bg-blue-600 hover:bg-blue-700 text-white shadow-xs cursor-pointer"
                        >
                          Sign-off Audit
                        </button>
                      ) : (
                        <span className="text-sky-700 font-mono text-[11px] flex items-center justify-end gap-1 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" /> Signed Off
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Trail Panel */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4 shadow-xs">
          <h2 className="text-xs font-bold text-slate-900 uppercase font-mono tracking-wider border-b border-slate-100 pb-3">
            Compliance Audit Trail
          </h2>
          <div className="space-y-3 font-mono">
            {Array.isArray(auditLogs) && auditLogs.map((log) => (
              <div key={log.id || Math.random()} className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
                <div className="flex justify-between text-blue-700 font-bold">
                  <span>{log.tradeId}</span>
                  <span className="text-slate-400 text-[10px]">
                    {log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : 'LIVE'}
                  </span>
                </div>
                <div className="text-slate-800 font-sans font-semibold text-xs">{log.action}</div>
                <div className="text-[10px] text-slate-500 uppercase">Auditor: {log.performedBy}</div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Book Trade Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-lg p-6 w-full max-w-md space-y-4 shadow-xl">
            <h3 className="text-xs font-bold text-slate-900 uppercase font-mono tracking-wider border-b border-slate-100 pb-2">
              Book New Institutional Position
            </h3>
            <form onSubmit={handleBookTrade} className="space-y-3 text-xs font-mono">
              <div>
                <label className="text-slate-600 block mb-1">Counterparty</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Barclays Capital"
                  value={formData.counterparty}
                  onChange={(e) => setFormData({ ...formData, counterparty: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-900 outline-none focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-600 block mb-1">Asset Class</label>
                  <select
                    value={formData.assetClass}
                    onChange={(e) => setFormData({ ...formData, assetClass: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-900 outline-none focus:border-blue-500"
                  >
                    <option>Equities</option>
                    <option>Fixed Income</option>
                    <option>FX Derivatives</option>
                    <option>Commodities</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-600 block mb-1">Currency</label>
                  <select
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-900 outline-none focus:border-blue-500"
                  >
                    <option>USD</option>
                    <option>EUR</option>
                    <option>GBP</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-slate-600 block mb-1">Notional Amount</label>
                <input
                  type="number"
                  required
                  placeholder="2500000"
                  value={formData.notionalAmount}
                  onChange={(e) => setFormData({ ...formData, notionalAmount: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-900 outline-none focus:border-blue-500"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded font-semibold hover:bg-slate-200 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={booking}
                  className="px-4 py-1.5 bg-blue-600 text-white rounded font-semibold hover:bg-blue-700 shadow-xs transition cursor-pointer disabled:opacity-50"
                >
                  {booking ? 'Ingesting...' : 'Ingest Position'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
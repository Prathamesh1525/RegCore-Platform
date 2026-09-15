'use client';

import React, { useState, useEffect } from 'react';
import { Server, Activity, Plus, RefreshCw, Send, CheckCircle2 } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://regcore-platform.onrender.com';

export default function CrudMonitorPage() {
  const [counterparty, setCounterparty] = useState('Goldman Sachs');
  const [assetClass, setAssetClass] = useState('Equities');
  const [notional, setNotional] = useState(5000000);
  const [currency, setCurrency] = useState('USD');

  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<any[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const fetchAuditLogs = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/blotter/audit-logs`, { cache: 'no-store' });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setLogs(data.data);
      }
    } catch (err) {
      console.error('Audit log fetch error:', err);
    }
  };

  const [userRole, setUserRole] = useState<string>('SUPER_ADMIN');

useEffect(() => {
  const role = localStorage.getItem('user_role') || 'COMPLIANCE_OFFICER';
  setUserRole(role);
}, []);

const isSuperAdmin = userRole === 'SUPER_ADMIN' || userRole === 'System_Admin';

if (!isSuperAdmin) {
  return (
    <div className="p-8 max-w-4xl mx-auto my-12 text-center space-y-4">
      <div className="bg-rose-950/40 border border-rose-800 p-8 rounded-2xl text-rose-300 font-mono text-sm space-y-3 shadow-2xl">
        <h2 className="text-xl font-bold text-white uppercase tracking-wider">🚫 403 Forbidden: Access Restricted</h2>
        <p className="text-xs text-rose-300 max-w-md mx-auto">
          The <strong>CRUD Monitor Panel</strong> is restricted to <strong>SUPER_ADMIN</strong> identities only.
        </p>
      </div>
    </div>
  );
}

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const handleCreateTrade = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);

    try {
      const res = await fetch(`${API_BASE}/api/v1/blotter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          counterparty,
          assetClass,
          notionalAmount: Number(notional),
          currency,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setStatusMsg(`Trade ${data.data?.id || 'TRD-NEW'} inserted into PostgreSQL successfully.`);
        fetchAuditLogs();
      }
    } catch (err: any) {
      setStatusMsg(`Mutation Failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto w-full">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Server className="w-5 h-5 text-indigo-400" /> PostgreSQL CRUD & Webhook Telemetry Monitor
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-Time Database Mutation Stream & Audit Webhook Dispatcher
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Inject Trade Mutation Form */}
        <form onSubmit={handleCreateTrade} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white uppercase font-mono flex items-center gap-2">
            <Plus className="w-4 h-4 text-indigo-400" /> Inject Portfolio Trade
          </h3>

          {statusMsg && (
            <div className="p-3 bg-indigo-950/80 border border-indigo-800 rounded-xl text-xs font-mono text-indigo-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> {statusMsg}
            </div>
          )}

          <div>
            <label className="text-xs font-mono text-slate-400 block mb-1">Counterparty</label>
            <input
              type="text"
              value={counterparty}
              onChange={(e) => setCounterparty(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-mono text-slate-400 block mb-1">Asset Class</label>
              <select
                value={assetClass}
                onChange={(e) => setAssetClass(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
              >
                <option value="Equities">Equities</option>
                <option value="FX Derivatives">FX Derivatives</option>
                <option value="Fixed Income">Fixed Income</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-mono text-slate-400 block mb-1">Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-mono text-slate-400 block mb-1">Notional Amount</label>
            <input
              type="number"
              value={notional}
              onChange={(e) => setNotional(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg transition cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            {loading ? 'Executing Mutation...' : 'Execute Mutation & Dispatch Webhook'}
          </button>
        </form>

        {/* Audit Log Stream */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <div className="flex justify-between items-center border-b border-slate-800 pb-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-400" /> PostgreSQL Mutation Stream
            </h3>
            <button
              onClick={fetchAuditLogs}
              className="text-xs font-mono text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh Stream
            </button>
          </div>

          <div className="space-y-3 font-mono text-xs">
            {logs.length > 0 ? (
              logs.map((log) => (
                <div key={log.id} className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex justify-between items-center">
                  <div>
                    <span className="text-indigo-400 font-bold">{log.id}</span>
                    <span className="text-slate-400 ml-2">Action: {log.action}</span>
                  </div>
                  <span className="text-slate-500 text-[11px]">
                    {new Date(log.timestamp || log.createdAt || Date.now()).toLocaleTimeString()}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-slate-500 italic text-center py-8">No live mutation logs recorded yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
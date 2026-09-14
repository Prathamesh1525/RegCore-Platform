'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Database, RefreshCw, CheckCircle2, XCircle, Loader2, Server, Terminal } from 'lucide-react';

interface CRUDLog {
  id: string;
  module: 'BLOTTER' | 'RULES_ENGINE' | 'AUDIT_TRAIL';
  operation: 'CREATE' | 'READ' | 'UPDATE' | 'DELETE';
  status: 'PASSED' | 'FAILED';
  targetId: string;
  latencyMs: number;
  timestamp: string;
  error?: string;
}

export default function CRUDMonitorPage() {
  const [logs, setLogs] = useState<CRUDLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchCrudLogs = useCallback(async () => {
    setLoading(true);
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://regcore-platform.onrender.com';
    try {
      const res = await fetch(`${backendUrl}/api/v1/diagnostics/crud-bot-logs`, { cache: 'no-store' });
      const data = await res.json();
      if (data.success && Array.isArray(data.logs)) {
        setLogs(data.logs.reverse());
      }
    } catch (err) {
      console.error('Failed to fetch CRUD telemetry:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCrudLogs();
    const interval = setInterval(fetchCrudLogs, 15000);
    return () => clearInterval(interval);
  }, [fetchCrudLogs]);

  const passedCount = logs.filter((l) => l.status === 'PASSED').length;
  const failedCount = logs.filter((l) => l.status === 'FAILED').length;

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto w-full space-y-8 text-white font-sans">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex justify-between items-center shadow-2xl">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 font-mono text-xs uppercase tracking-widest mb-1">
            <Database className="w-4 h-4" /> Autonomous Database Verification Engine
          </div>
          <h1 className="text-2xl font-bold text-white">PostgreSQL E2E CRUD Telemetry Monitor</h1>
          <p className="text-xs text-slate-400 mt-1">
            Tracks live Create, Read, Update, and Delete database mutations across Trade Blotter and Rules Engine tables.
          </p>
        </div>

        <button
          onClick={fetchCrudLogs}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-lg transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Sync Database Logs
        </button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
          <span className="text-xs text-slate-400 uppercase font-mono">Total DB Operations</span>
          <p className="text-2xl font-bold text-slate-200 mt-1">{logs.length}</p>
        </div>
        <div className="bg-slate-900 border border-emerald-900/50 rounded-xl p-4 text-center">
          <span className="text-xs text-emerald-400 uppercase font-mono">Successful Mutations</span>
          <p className="text-2xl font-bold text-emerald-400 mt-1">{passedCount}</p>
        </div>
        <div className="bg-slate-900 border border-rose-900/50 rounded-xl p-4 text-center">
          <span className="text-xs text-rose-400 uppercase font-mono">Mutation Failures</span>
          <p className="text-2xl font-bold text-rose-400 mt-1">{failedCount}</p>
        </div>
      </div>

      {/* CRUD Logs Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono flex items-center gap-2">
            <Terminal className="w-4 h-4 text-indigo-400" /> PostgreSQL Live Mutation Stream
          </h2>
          <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Active 45s Polling
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300 font-mono">
            <thead className="bg-slate-950 text-slate-400 text-[10px] uppercase border-b border-slate-800">
              <tr>
                <th className="p-3">Timestamp</th>
                <th className="p-3">Module</th>
                <th className="p-3">Operation</th>
                <th className="p-3">Target Primary Key</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Execution Latency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/50 transition">
                  <td className="p-3 text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</td>
                  <td className="p-3 font-bold text-slate-200">{log.module}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      log.operation === 'CREATE' ? 'bg-indigo-950 text-indigo-400 border border-indigo-800' :
                      log.operation === 'READ' ? 'bg-sky-950 text-sky-400 border border-sky-800' :
                      log.operation === 'UPDATE' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                      'bg-rose-950 text-rose-400 border border-rose-800'
                    }`}>
                      {log.operation}
                    </span>
                  </td>
                  <td className="p-3 text-indigo-300 font-bold">{log.targetId}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 w-max ${
                      log.status === 'PASSED' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-rose-950 text-rose-400 border border-rose-800'
                    }`}>
                      {log.status === 'PASSED' ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      {log.status}
                    </span>
                  </td>
                  <td className="p-3 text-right text-slate-400">{log.latencyMs} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
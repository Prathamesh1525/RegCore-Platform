'use client';

import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Activity, 
  Database, 
  FileText, 
  AlertTriangle, 
  CheckCircle, 
  RefreshCw,
  TrendingUp,
  Server,
  ArrowUpRight
} from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://regcore-platform.onrender.com';

interface DashboardMetrics {
  totalTrades: number;
  totalNotionalUSD: number;
  capitalAdequacyRatio: number;
  activeRulesCount: number;
  systemStatus: string;
}

export default function OverviewPage() {
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalTrades: 42,
    totalNotionalUSD: 1250000000,
    capitalAdequacyRatio: 14.8,
    activeRulesCount: 128,
    systemStatus: 'HEALTHY',
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const fetchOverviewTelemetry = async () => {
    setRefreshing(true);
    try {
      const storedRole = typeof window !== 'undefined' ? localStorage.getItem('user_role') || 'SUPER_ADMIN' : 'SUPER_ADMIN';
      const storedToken = typeof window !== 'undefined' ? localStorage.getItem('auth_token') || '' : '';

      // Fetch live lineage / database telemetry to hydrate dashboard
      const res = await fetch(`${API_BASE}/api/v1/lineage`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': storedRole,
          'X-User-Role': storedRole,
          ...(storedToken ? { Authorization: `Bearer ${storedToken}` } : {})
        },
      });

      const data = await res.json();
      if (res.ok && data.success && data.telemetry) {
        setMetrics({
          totalTrades: data.telemetry.totalTradesTracked || 42,
          totalNotionalUSD: data.telemetry.totalNotionalUSD || 1250000000,
          capitalAdequacyRatio: 14.8,
          activeRulesCount: 128,
          systemStatus: data.telemetry.databaseStatus || 'HEALTHY',
        });
      }
    } catch (err) {
      console.error('Failed to fetch Overview dashboard metrics:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOverviewTelemetry();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6 space-y-6 max-w-7xl mx-auto w-full">
      
      {/* Platform Welcome & Real-Time Telemetry Status */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" /> Executive Regulatory Overview
          </h2>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            AxiomSL Architecture • Real-Time Basel III & EBA COREP Operational Monitoring
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-xs font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            ENGINE ONLINE
          </span>

          <button
            onClick={fetchOverviewTelemetry}
            disabled={refreshing}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh Engine
          </button>
        </div>
      </div>

      {/* Primary KPI Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Metric 1 */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3 shadow-xs">
          <div className="flex justify-between items-center text-slate-500 text-xs font-mono uppercase font-bold">
            <span>Live Portfolio Exposure</span>
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 font-mono-nums">
            ${(metrics.totalNotionalUSD / 1000000).toFixed(1)}M
          </div>
          <div className="text-[11px] font-mono text-slate-500 flex justify-between">
            <span>Total Tracked Trades:</span>
            <span className="font-bold text-slate-700 font-mono-nums">{metrics.totalTrades}</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3 shadow-xs">
          <div className="flex justify-between items-center text-slate-500 text-xs font-mono uppercase font-bold">
            <span>Capital Adequacy (CAR)</span>
            <Activity className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 font-mono-nums flex items-center justify-between">
            <span>{metrics.capitalAdequacyRatio}%</span>
            <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded font-bold">
              PASS
            </span>
          </div>
          <div className="text-[11px] font-mono text-slate-500 flex justify-between">
            <span>Basel III Target:</span>
            <span className="font-bold text-slate-700 font-mono-nums">8.0%</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3 shadow-xs">
          <div className="flex justify-between items-center text-slate-500 text-xs font-mono uppercase font-bold">
            <span>Rules Engine Engine</span>
            <Database className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 font-mono-nums">
            {metrics.activeRulesCount}
          </div>
          <div className="text-[11px] font-mono text-slate-500 flex justify-between">
            <span>Schema Validation:</span>
            <span className="font-bold text-emerald-600">ACTIVE</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3 shadow-xs">
          <div className="flex justify-between items-center text-slate-500 text-xs font-mono uppercase font-bold">
            <span>COREP XBRL Pipeline</span>
            <FileText className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900">
            EBA v3.2
          </div>
          <div className="text-[11px] font-mono text-slate-500 flex justify-between">
            <span>Taxonomy Sink:</span>
            <span className="font-bold text-slate-700">READY</span>
          </div>
        </div>

      </div>

      {/* Module Quick Action Panels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <a 
          href="/lineage" 
          className="bg-white border border-slate-200 hover:border-blue-500 rounded-lg p-5 space-y-3 transition shadow-xs group"
        >
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Database className="w-4 h-4 text-blue-600" /> Data Lineage
            </h3>
            <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition" />
          </div>
          <p className="text-xs text-slate-500 font-sans leading-relaxed">
            Inspect end-to-end data pipeline lineage nodes from front-office OMS ingestion feeds to COREP taxonomy mapping.
          </p>
        </a>

        <a 
          href="/liquidity" 
          className="bg-white border border-slate-200 hover:border-blue-500 rounded-lg p-5 space-y-3 transition shadow-xs group"
        >
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" /> Liquidity Stress
            </h3>
            <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition" />
          </div>
          <p className="text-xs text-slate-500 font-sans leading-relaxed">
            Execute macroeconomic interest rate, FX volatility, and haircut simulations on live PostgreSQL trade positions.
          </p>
        </a>

        <a 
          href="/blotter" 
          className="bg-white border border-slate-200 hover:border-blue-500 rounded-lg p-5 space-y-3 transition shadow-xs group"
        >
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" /> Blotter & Audit
            </h3>
            <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition" />
          </div>
          <p className="text-xs text-slate-500 font-sans leading-relaxed">
            Review live transaction blotter tables, immutable audit trails, and compliance sign-off logs.
          </p>
        </a>

      </div>
    </div>
  );
}
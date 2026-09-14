'use client';

import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Sliders, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp, 
  ShieldAlert, 
  RefreshCw 
} from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://regcore-platform.onrender.com';

interface ScenarioSummary {
  totalPortfolioCount: number;
  totalBaseNotionalUSD: number;
  stressedRWA: number;
  capitalRequirementUSD: number;
  tier1CapitalUSD: number;
  capitalAdequacyRatio: number;
  status: 'PASS' | 'BREACH';
}

export default function LiquidityStressPage() {
  const [irShock, setIrShock] = useState<number>(150); // Bps
  const [fxVol, setFxVol] = useState<number>(10);       // %
  const [haircut, setHaircut] = useState<number>(5);     // %

  const [loading, setLoading] = useState<boolean>(false);
  const [summary, setSummary] = useState<ScenarioSummary | null>(null);
  const [breakdown, setBreakdown] = useState<any[]>([]);

  const runSimulation = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/liquidity/stress-test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interestRateShockBps: irShock,
          fxVolSpikePercent: fxVol,
          counterpartyHaircut: haircut,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSummary(data.summary);
        setBreakdown(data.breakdown || []);
      }
    } catch (err) {
      console.error('Stress test simulation failed:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSimulation();
  }, [irShock, fxVol, haircut]);

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-400" /> Macroeconomic Scenario Stress Suite
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Basel III & FRTB Real-Time Capital Adequacy Simulation Against Live PostgreSQL Positions
          </p>
        </div>
        <button
          onClick={runSimulation}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-lg shadow-indigo-500/20 transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Recalculate Risk
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Interactive Shock Sliders Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
            <Sliders className="w-4 h-4 text-indigo-400" /> Shock Parameters
          </h3>

          {/* Slider 1: IR Shock */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Interest Rate Shift</span>
              <span className="text-indigo-400 font-bold">+{irShock} bps</span>
            </div>
            <input
              type="range"
              min="0"
              max="500"
              step="25"
              value={irShock}
              onChange={(e) => setIrShock(Number(e.target.value))}
              className="w-full accent-indigo-500 bg-slate-950 rounded-lg cursor-pointer h-2"
            />
          </div>

          {/* Slider 2: FX Volatility */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">FX Volatility Spike</span>
              <span className="text-indigo-400 font-bold">+{fxVol}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              step="5"
              value={fxVol}
              onChange={(e) => setFxVol(Number(e.target.value))}
              className="w-full accent-indigo-500 bg-slate-950 rounded-lg cursor-pointer h-2"
            />
          </div>

          {/* Slider 3: Counterparty Haircut */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Counterparty Haircut</span>
              <span className="text-indigo-400 font-bold">+{haircut}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="30"
              step="2"
              value={haircut}
              onChange={(e) => setHaircut(Number(e.target.value))}
              className="w-full accent-indigo-500 bg-slate-950 rounded-lg cursor-pointer h-2"
            />
          </div>
        </div>

        {/* Real-Time Impact Summary Metrics */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-4 shadow-xl">
            <span className="text-xs font-mono text-slate-400 uppercase">Capital Adequacy Ratio (CAR)</span>
            <div className="text-4xl font-bold font-mono text-white flex items-center justify-between">
              <span>{summary ? `${summary.capitalAdequacyRatio}%` : '---'}</span>
              {summary && (
                <span className={`text-xs px-2.5 py-1 rounded-xl font-bold flex items-center gap-1 ${
                  summary.status === 'PASS' 
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' 
                    : 'bg-rose-950 text-rose-400 border border-rose-800'
                }`}>
                  {summary.status === 'PASS' ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                  {summary.status}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 font-mono">Basel III Minimum Standard Target: 8.0%</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-4 shadow-xl">
            <span className="text-xs font-mono text-slate-400 uppercase">Stressed Risk-Weighted Assets (RWA)</span>
            <div className="text-3xl font-bold font-mono text-indigo-400">
              {summary ? `$${summary.stressedRWA.toLocaleString()}` : '---'}
            </div>
            <p className="text-[11px] text-slate-500 font-mono">
              Capital Req: {summary ? `$${summary.capitalRequirementUSD.toLocaleString()}` : '---'}
            </p>
          </div>
        </div>
      </div>

      {/* Position Breakdown Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
          Post-Shock Portfolio Impact Breakdown
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 text-[10px] uppercase font-mono border-b border-slate-800">
              <tr>
                <th className="p-3">Trade ID</th>
                <th className="p-3">Counterparty</th>
                <th className="p-3">Asset Class</th>
                <th className="p-3">Base Notional</th>
                <th className="p-3">Stressed USD Notional</th>
                <th className="p-3 text-right">Stressed RWA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {breakdown.map((row) => (
                <tr key={row.id} className="hover:bg-slate-800/50 transition font-mono">
                  <td className="p-3 text-indigo-400 font-medium">{row.id}</td>
                  <td className="p-3 text-slate-200">{row.counterparty}</td>
                  <td className="p-3">{row.assetClass}</td>
                  <td className="p-3 text-slate-400">{row.currency} ${row.originalNotional.toLocaleString()}</td>
                  <td className="p-3 text-slate-200">${row.stressedNotionalUSD.toLocaleString()}</td>
                  <td className="p-3 text-right text-emerald-400 font-bold">${row.stressedRWA.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
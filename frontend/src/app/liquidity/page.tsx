'use client';

import React, { useState } from 'react';
import { Activity, Play, ShieldAlert, CheckCircle2, RefreshCw } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://regcore-platform.onrender.com';

export default function LiquidityStressPage() {
  const [shock, setShock] = useState<number>(15);
  const [scenarioName, setScenarioName] = useState<string>('30-Day Liquidity Crunch');
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);

  const runStressTest = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/liquidity/stress-test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenarioName, marketShockPercentage: shock }),
      });
      const data = await res.json();
      if (data.success) {
        setResult(data.scenario);
      }
    } catch (err) {
      console.error('Liquidity Stress Test failed:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto w-full space-y-8">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex justify-between items-center shadow-xl">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-400" /> Basel III Liquidity Coverage Ratio (LCR) Engine
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Simulates market shocks against dynamic PostgreSQL portfolio HQLA buffers.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Parameter Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
          <h2 className="text-sm font-bold uppercase tracking-wider font-mono text-slate-200">
            Stress Test Parameters
          </h2>

          <div className="space-y-4">
            <div>
              <label className="text-xs text-slate-400 font-mono block mb-1">Scenario Identifier</label>
              <input
                type="text"
                value={scenarioName}
                onChange={(e) => setScenarioName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono text-slate-300 mb-2">
                <span>Market Shock Percentage</span>
                <span className="text-indigo-400 font-bold">{shock}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="50"
                value={shock}
                onChange={(e) => setShock(Number(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
            </div>

            <button
              onClick={runStressTest}
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 transition cursor-pointer"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-white" />}
              {loading ? 'Executing Calculation...' : 'Execute Liquidity Stress Engine'}
            </button>
          </div>
        </div>

        {/* Results Metrics */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
          <h2 className="text-sm font-bold uppercase tracking-wider font-mono text-slate-200">
            Regulatory Output Metrics
          </h2>

          {result ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-xs font-mono text-slate-400">Compliance Status</span>
                <span className={`text-xs font-bold px-3 py-1 rounded-lg flex items-center gap-1.5 ${
                  result.status === 'PASS_COMPLIANT'
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                    : 'bg-rose-950 text-rose-400 border border-rose-800'
                }`}>
                  {result.status === 'PASS_COMPLIANT' ? <CheckCircle2 className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
                  {result.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
                  <span className="text-[10px] font-mono uppercase text-slate-500">Stressed HQLA Buffer</span>
                  <p className="text-lg font-bold font-mono text-indigo-400 mt-1">${result.stressedHQLAUSD?.toLocaleString()}</p>
                </div>
                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
                  <span className="text-[10px] font-mono uppercase text-slate-500">30-Day Projected Outflow</span>
                  <p className="text-lg font-bold font-mono text-slate-200 mt-1">${result.projected30DayOutflowUSD?.toLocaleString()}</p>
                </div>
              </div>

              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center">
                <span className="text-xs font-mono text-slate-400">Calculated LCR Ratio</span>
                <span className="text-xl font-bold font-mono text-emerald-400">{result.lcrPercentage}%</span>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-xs font-mono text-slate-500 border border-dashed border-slate-800 rounded-xl">
              Click execute to run live portfolio liquidity stress simulation.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
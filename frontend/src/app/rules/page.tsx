'use client';

import React, { useEffect, useState } from 'react';
import { ShieldCheck, Play, RefreshCw, Cpu, Database, Sliders, Table, FileText, Globe } from 'lucide-react';
import Link from 'next/link';
import FxTicker from '../components/FxTicker';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://regcore-platform.onrender.com';

export default function RulesStudioPage() {
  const [rules, setRules] = useState<any[]>([]);
  const [executionResults, setExecutionResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState('EUR');

  const [name, setName] = useState('');
  const [framework, setFramework] = useState('Basel III');
  const [jurisdiction, setJurisdiction] = useState('SEC');
  const [formula, setFormula] = useState('Exposure * RiskWeight');
  const [riskWeight, setRiskWeight] = useState('0.50');

  const fetchRules = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/rules`);
      const json = await res.json();
      if (json.success) setRules(json.data || []);
    } catch (err) {
      console.error('Error fetching rules:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRules();
  }, []);

  const handleExecute = async () => {
    setExecuting(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/rules/evaluate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notionalAmount: 5000000, currency: selectedCurrency, assetClass: 'FX' }),
      });
      const json = await res.json();
      if (json.success) setExecutionResults(json);
    } catch (err) {
      console.error('Error executing run:', err);
    } finally {
      setExecuting(false);
    }
  };

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/api/v1/rules`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, framework, jurisdiction, formula, riskWeight: parseFloat(riskWeight) }),
      });
      const json = await res.json();
      if (json.success) {
        setName('');
        fetchRules();
      }
    } catch (err) {
      console.error('Error adding rule:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Universal Platform Header */}
      <header className="h-16 bg-slate-900 border-b border-slate-800 px-6 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-500/30">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-white">RegCore Platform</h1>
            <p className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest">AxiomSL & Nasdaq CV11 Architecture</p>
          </div>
        </div>

        {/* Global Live Ticker */}
        <FxTicker />

        {/* Global Navigation Controls */}
        <div className="flex items-center space-x-3">
          <Link 
            href="/" 
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-700 transition"
          >
            <Database className="w-3.5 h-3.5" /> Data Lineage
          </Link>
          <Link 
            href="/rules" 
            className="flex items-center gap-1.5 bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow transition"
          >
            <Sliders className="w-3.5 h-3.5" /> Rules Engine
          </Link>
          <Link 
            href="/blotter" 
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-700 transition"
          >
            <Table className="w-3.5 h-3.5" /> Blotter & Audit
          </Link>
          <Link 
            href="/reports" 
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-700 transition"
          >
            <FileText className="w-3.5 h-3.5" /> XBRL Export
          </Link>
        </div>
      </header>

      <main className="flex-1 p-8 grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto w-full">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-base font-semibold text-white">Configured Rules</h2>
                <p className="text-xs text-slate-400">Rules loaded in Express Engine</p>
              </div>
              <button onClick={fetchRules} className="text-slate-400 hover:text-white transition">
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="space-y-3">
              {rules.map((rule) => (
                <div key={rule.id} className="p-4 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs text-indigo-400 font-semibold">{rule.id}</span>
                      <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-medium">{rule.framework}</span>
                    </div>
                    <div className="font-semibold text-white text-sm">{rule.name}</div>
                    <div className="font-mono text-xs text-slate-400 mt-1">Formula: {rule.formula}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500 uppercase">Weight</div>
                    <div className="text-lg font-bold font-mono text-emerald-400">{(rule.riskWeight * 100).toFixed(0)}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h2 className="text-base font-semibold text-white mb-4">Add Custom Rule</h2>
            <form onSubmit={handleCreateRule} className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Rule Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sovereign Debt Weighting"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Framework</label>
                <select
                  value={framework}
                  onChange={(e) => setFramework(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option>Basel III</option>
                  <option>Basel IV</option>
                  <option>COREP</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Formula</label>
                <input
                  type="text"
                  required
                  value={formula}
                  onChange={(e) => setFormula(e.target.value)}
                  placeholder="Exposure * Multiplier"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Risk Weight (0.00 - 1.00)</label>
                <input
                  type="number"
                  step="0.05"
                  required
                  value={riskWeight}
                  onChange={(e) => setRiskWeight(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="col-span-2 pt-2">
                <button
                  type="submit"
                  className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 py-2.5 rounded-lg text-xs font-semibold transition"
                >
                  + Deploy Rule to Backend
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Calculation Execution Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-white">Live Calculation Test</h2>
              <Cpu className="w-5 h-5 text-indigo-400" />
            </div>

            <div className="space-y-3 mb-6 bg-slate-950 p-4 rounded-xl border border-slate-800">
              <label className="text-xs font-semibold text-slate-300 block">Select Base Exposure Currency</label>
              <div className="flex items-center gap-2">
                {['EUR', 'GBP', 'USD'].map((curr) => (
                  <button
                    key={curr}
                    onClick={() => setSelectedCurrency(curr)}
                    className={`flex-1 py-1.5 rounded text-xs font-mono font-bold transition border ${
                      selectedCurrency === curr
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {curr}
                  </button>
                ))}
              </div>

              <button
                onClick={handleExecute}
                disabled={executing}
                className="w-full mt-2 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded-lg text-xs font-semibold shadow-lg transition disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {executing ? 'Calculating SA-CCR Risk...' : `Evaluate 5M ${selectedCurrency} Exposure`}
              </button>
            </div>

            {executionResults?.summary && (
              <div className="space-y-4">
                <div className="p-3 bg-indigo-950/40 border border-indigo-800/50 rounded-lg">
                  <div className="flex justify-between text-[11px] text-indigo-300 font-mono mb-1">
                    <span>Evaluated Base Exposure</span>
                    <span className="flex items-center gap-1 text-emerald-400">
                      <Globe className="w-3 h-3" /> Live SA-CCR
                    </span>
                  </div>
                  <div className="text-lg font-bold font-mono text-white">5,000,000 {selectedCurrency}</div>
                  <div className="text-[11px] font-mono text-slate-400 mt-1">
                    Total Portfolio EAD: ${executionResults.summary.totalEADUSD?.toLocaleString()}
                  </div>
                </div>

                <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-xs space-y-2">
                  <div className="flex justify-between font-semibold text-slate-200">
                    <span>Calculated Portfolio RWA</span>
                    <span className="font-mono text-emerald-400">${executionResults.summary.totalRWA?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Min Capital Req (8%):</span>
                    <span className="font-mono font-semibold text-indigo-400">${executionResults.summary.totalCapitalRequirementUSD?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Status:</span>
                    <span className="font-semibold text-emerald-400">{executionResults.summary.status}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
'use client';

import React, { useEffect, useState } from 'react';
import { Play, RefreshCw, Cpu, Globe, Sliders, PlusCircle, CheckCircle } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://regcore-platform.onrender.com';

export default function RulesStudioPage() {
  const [rules, setRules] = useState<any[]>([]);
  const [executionResults, setExecutionResults] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [executing, setExecuting] = useState<boolean>(false);
  const [creating, setCreating] = useState<boolean>(false);
  const [selectedCurrency, setSelectedCurrency] = useState('EUR');

  const [name, setName] = useState('');
  const [framework, setFramework] = useState('Basel III');
  const [jurisdiction, setJurisdiction] = useState('SEC');
  const [formula, setFormula] = useState('Exposure * RiskWeight');
  const [riskWeight, setRiskWeight] = useState('0.50');

  const fetchRules = async () => {
    setLoading(true);
    try {
      const role = typeof window !== 'undefined' ? localStorage.getItem('user_role') || 'SUPER_ADMIN' : 'SUPER_ADMIN';
      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') || '' : '';

      const res = await fetch(`${API_BASE}/api/v1/rules`, {
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': role,
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });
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
      const role = typeof window !== 'undefined' ? localStorage.getItem('user_role') || 'SUPER_ADMIN' : 'SUPER_ADMIN';
      const res = await fetch(`${API_BASE}/api/v1/rules/evaluate`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-user-role': role
        },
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
    setCreating(true);
    try {
      const role = typeof window !== 'undefined' ? localStorage.getItem('user_role') || 'SUPER_ADMIN' : 'SUPER_ADMIN';
      const res = await fetch(`${API_BASE}/api/v1/rules`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-user-role': role
        },
        body: JSON.stringify({ name, framework, jurisdiction, formula, riskWeight: parseFloat(riskWeight) }),
      });
      const json = await res.json();
      if (json.success) {
        setName('');
        fetchRules();
      }
    } catch (err) {
      console.error('Error adding rule:', err);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Module Header Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-blue-600" /> Basel III & EBA Rules Configuration Studio
          </h2>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Dynamic SA-CCR Risk-Weighting Rules & Capital Matrix Manager
          </p>
        </div>
        <button 
          onClick={fetchRules} 
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded text-xs font-semibold shadow-xs transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Sync Rules Registry
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Rules List & Creation Form */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Active Rules Registry */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4 shadow-xs">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3 font-mono">
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase">Configured Calculation Rules</h3>
                <p className="text-[11px] text-slate-500 font-sans">Active in Express & Prisma Engine</p>
              </div>
              <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded font-bold font-mono-nums">
                {rules.length} Rules Loaded
              </span>
            </div>

            <div className="space-y-3 font-mono">
              {rules.map((rule) => (
                <div key={rule.id} className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-blue-700 font-bold">{rule.id}</span>
                      <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-semibold">{rule.framework}</span>
                    </div>
                    <div className="font-semibold text-slate-900 text-xs font-sans">{rule.name}</div>
                    <div className="text-[11px] text-slate-500 mt-1">Formula: <span className="text-slate-700">{rule.formula}</span></div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">Risk Weight</div>
                    <div className="text-lg font-bold text-emerald-700 font-mono-nums">{(rule.riskWeight * 100).toFixed(0)}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Add Custom Rule Form */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4 shadow-xs">
            <h3 className="text-xs font-bold text-slate-900 uppercase font-mono tracking-wider border-b border-slate-100 pb-3 flex items-center gap-1.5">
              <PlusCircle className="w-4 h-4 text-blue-600" /> Deploy Custom Calculation Rule
            </h3>

            <form onSubmit={handleCreateRule} className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] text-slate-600 font-mono block mb-1">Rule Description</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sovereign Debt Weighting"
                  className="w-full bg-slate-50 border border-slate-200 rounded p-2 text-xs text-slate-800 outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-600 font-mono block mb-1">Regulatory Framework</label>
                <select
                  value={framework}
                  onChange={(e) => setFramework(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded p-2 text-xs text-slate-800 outline-none focus:border-blue-500 font-mono"
                >
                  <option>Basel III</option>
                  <option>Basel IV</option>
                  <option>COREP</option>
                  <option>SA-CCR</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-slate-600 font-mono block mb-1">Formula</label>
                <input
                  type="text"
                  required
                  value={formula}
                  onChange={(e) => setFormula(e.target.value)}
                  placeholder="Exposure * Multiplier"
                  className="w-full bg-slate-50 border border-slate-200 rounded p-2 text-xs text-slate-800 outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-600 font-mono block mb-1">Risk Weight (0.00 - 1.00)</label>
                <input
                  type="number"
                  step="0.05"
                  required
                  value={riskWeight}
                  onChange={(e) => setRiskWeight(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded p-2 text-xs text-slate-800 outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div className="col-span-2 pt-2">
                <button
                  type="submit"
                  disabled={creating}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded text-xs font-semibold shadow-xs transition cursor-pointer disabled:opacity-50"
                >
                  {creating ? 'Deploying...' : '+ Deploy Rule to Express Engine'}
                </button>
              </div>
            </form>
          </div>

        </div>

        {/* Right Column: Live SA-CCR Calculation Tester */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between space-y-6 shadow-xs">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-xs font-bold text-slate-900 uppercase font-mono tracking-wider flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-blue-600" /> Interactive Execution Tester
              </h3>
            </div>

            <div className="space-y-3 mb-6 bg-slate-50 p-4 rounded-lg border border-slate-200">
              <label className="text-xs font-bold text-slate-700 block font-mono">Select Base Exposure Currency</label>
              <div className="flex items-center gap-2">
                {['EUR', 'GBP', 'USD'].map((curr) => (
                  <button
                    key={curr}
                    onClick={() => setSelectedCurrency(curr)}
                    className={`flex-1 py-1.5 rounded text-xs font-mono font-bold transition border cursor-pointer ${
                      selectedCurrency === curr
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {curr}
                  </button>
                ))}
              </div>

              <button
                onClick={handleExecute}
                disabled={executing}
                className="w-full mt-2 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded text-xs font-semibold shadow-xs transition disabled:opacity-50 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {executing ? 'Evaluating SA-CCR Risk...' : `Evaluate 5M ${selectedCurrency} Exposure`}
              </button>
            </div>

            {executionResults?.summary && (
              <div className="space-y-3 font-mono">
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex justify-between text-[11px] text-blue-700 mb-1 font-semibold">
                    <span>Evaluated Exposure</span>
                    <span className="flex items-center gap-1 text-emerald-700">
                      <Globe className="w-3 h-3" /> Live SA-CCR
                    </span>
                  </div>
                  <div className="text-base font-bold text-slate-900 font-mono-nums">5,000,000 {selectedCurrency}</div>
                  <div className="text-[11px] text-slate-500 mt-1 font-mono-nums">
                    Total Portfolio EAD: ${executionResults.summary.totalEADUSD?.toLocaleString()}
                  </div>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-2">
                  <div className="flex justify-between font-semibold text-slate-800">
                    <span>Calculated Portfolio RWA</span>
                    <span className="font-mono-nums text-blue-700 font-bold">${executionResults.summary.totalRWA?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Min Capital Req (8%):</span>
                    <span className="font-mono-nums font-bold text-emerald-700">${executionResults.summary.totalCapitalRequirementUSD?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Status:</span>
                    <span className="font-bold text-emerald-700">{executionResults.summary.status}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
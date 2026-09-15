'use client';

import React, { useState, useEffect } from 'react';
import { RefreshCw, ArrowRight, FileSpreadsheet } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://regcore-platform.onrender.com';

export default function CorepDrilldownPage() {
  const [selectedCell, setSelectedCell] = useState('C07.00.a_010');
  const [cellData, setCellData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchCellDetails = async (cellId: string) => {
    setLoading(true);
    setSelectedCell(cellId);
    try {
      const role = typeof window !== 'undefined' ? localStorage.getItem('user_role') || 'SUPER_ADMIN' : 'SUPER_ADMIN';
      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') || '' : '';

      const res = await fetch(`${API_BASE}/api/v1/drilldown/cell?cellId=${cellId}`, {
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': role,
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCellData(data);
      }
    } catch (err) {
      console.error('COREP Cell query exception:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCellDetails('C07.00.a_010');
  }, []);

  const corepGridCells = [
    { id: 'C07.00.a_010', code: '010', label: 'Central Governments & Central Banks' },
    { id: 'C07.00.a_020', code: '020', label: 'Regional Governments & Local Authorities' },
    { id: 'C07.00.a_030', code: '030', label: 'Public Sector Entities' },
    { id: 'C07.00.a_040', code: '040', label: 'Multilateral Development Banks' },
    { id: 'C07.00.a_070', code: '070', label: 'Institutions & Corporates' },
    { id: 'C07.00.a_080', code: '080', label: 'Retail Exposures & SME' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6 space-y-6 max-w-7xl mx-auto w-full">
      {/* Module Header */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-blue-600" /> EBA COREP Interactive Cell Audit Drilldown
          </h2>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Template C 07.00 SA-CCR • Direct Traceability to PostgreSQL Position Rows
          </p>
        </div>
        <button
          onClick={() => fetchCellDetails(selectedCell)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded text-xs font-semibold shadow-xs transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Sync Cell Lineage
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* COREP Cell Selector Grid */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4 shadow-xs">
          <h3 className="text-xs font-bold text-slate-900 uppercase font-mono tracking-wider border-b border-slate-100 pb-3">
            Template C 07.00 Exposure Classes
          </h3>
          <div className="space-y-2 font-mono text-xs">
            {corepGridCells.map((cell) => {
              const isActive = selectedCell === cell.id;
              return (
                <div
                  key={cell.id}
                  onClick={() => fetchCellDetails(cell.id)}
                  className={`p-3 rounded-lg border cursor-pointer transition flex justify-between items-center ${
                    isActive
                      ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500/20 text-blue-900 font-bold'
                      : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block">ROW {cell.code}</span>
                    <span className="text-xs">{cell.label}</span>
                  </div>
                  <ArrowRight className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-300'}`} />
                </div>
              );
            })}
          </div>
        </div>

        {/* Trade Level Inspection Panel */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg p-5 space-y-5 shadow-xs">
          <div className="border-b border-slate-100 pb-3 flex justify-between items-center font-mono">
            <div>
              <span className="text-[10px] text-blue-600 font-bold uppercase">{selectedCell}</span>
              <h3 className="text-sm font-bold text-slate-900 font-sans">
                {cellData?.cellDescription || 'Exposures to Institutions & Corporates'}
              </h3>
            </div>
            <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded font-bold">
              AUDITED
            </span>
          </div>

          {/* Metric Summary */}
          <div className="grid grid-cols-3 gap-4 font-mono">
            <div className="bg-slate-50 border border-slate-200 p-3 rounded">
              <span className="text-[10px] text-slate-400 uppercase">Original Exposure</span>
              <p className="text-sm font-bold text-slate-900 mt-0.5 font-mono-nums">
                ${cellData?.metrics?.totalOriginalExposure?.toLocaleString() || '---'}
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 p-3 rounded">
              <span className="text-[10px] text-slate-400 uppercase">Stressed RWA</span>
              <p className="text-sm font-bold text-blue-700 mt-0.5 font-mono-nums">
                ${cellData?.metrics?.totalRWA?.toLocaleString() || '---'}
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 p-3 rounded">
              <span className="text-[10px] text-slate-400 uppercase">Capital Req (8%)</span>
              <p className="text-sm font-bold text-emerald-700 mt-0.5 font-mono-nums">
                ${cellData?.metrics?.capitalRequirement?.toLocaleString() || '---'}
              </p>
            </div>
          </div>

          {/* Underlying Trade Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono text-slate-700">
              <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase border-b border-slate-200">
                <tr>
                  <th className="p-2.5">Trade ID</th>
                  <th className="p-2.5">Counterparty</th>
                  <th className="p-2.5">Notional</th>
                  <th className="p-2.5">Risk Wt</th>
                  <th className="p-2.5 text-right">RWA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cellData?.underlyingTrades?.map((t: any) => (
                  <tr key={t.tradeId} className="hover:bg-slate-50 transition">
                    <td className="p-2.5 text-blue-700 font-bold">{t.tradeId}</td>
                    <td className="p-2.5 text-slate-900 font-sans font-semibold">{t.counterparty}</td>
                    <td className="p-2.5 text-slate-500 font-mono-nums">${t.originalExposureUSD.toLocaleString()}</td>
                    <td className="p-2.5 text-slate-600">{t.riskWeight}</td>
                    <td className="p-2.5 text-right text-emerald-700 font-bold font-mono-nums">${t.rwaUSD.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
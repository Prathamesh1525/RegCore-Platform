'use client';

import React, { useEffect, useState } from 'react';
import { Search, Database, ArrowRight } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://regcore-platform.onrender.com';

export default function CorepDrilldownPage() {
  const [cellData, setCellData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchDrilldown = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/v1/drilldown/C_07_00_RWA`);
        const data = await res.json();
        if (data.success) {
          setCellData(data);
        }
      } catch (err) {
        console.error('Failed to fetch drill-down metrics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDrilldown();
  }, []);

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto w-full space-y-8">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex justify-between items-center shadow-xl">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Search className="w-5 h-5 text-indigo-400" /> EBA COREP Interactive Cell Lineage Drawer
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Drills down from top-level aggregated regulatory cells to granular contributing PostgreSQL trades.
          </p>
        </div>
      </div>

      {cellData?.cellMetadata && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-4 shadow-xl font-mono">
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase text-slate-500">Regulatory Cell</span>
            <p className="text-sm font-bold text-indigo-400 mt-1">{cellData.cellMetadata.cellId}</p>
          </div>
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase text-slate-500">Taxonomy Standard</span>
            <p className="text-sm font-bold text-slate-200 mt-1">{cellData.cellMetadata.taxonomyVersion}</p>
          </div>
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase text-slate-500">Aggregated Total RWA</span>
            <p className="text-sm font-bold text-emerald-400 mt-1">${cellData.cellMetadata.aggregatedTotalRWAUSD?.toLocaleString()}</p>
          </div>
        </div>
      )}

      {/* Contributing Trades Breakdown Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <h2 className="text-sm font-bold uppercase tracking-wider font-mono text-slate-200 flex items-center gap-2">
          <Database className="w-4 h-4 text-indigo-400" /> Contributing Portfolio Trades ({cellData?.data?.length || 0})
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 text-[10px] uppercase font-mono border-b border-slate-800">
              <tr>
                <th className="p-3">Trade ID</th>
                <th className="p-3">Counterparty</th>
                <th className="p-3">Asset Class</th>
                <th className="p-3">Notional</th>
                <th className="p-3">Risk Weight</th>
                <th className="p-3 text-right">Contributed RWA (USD)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-mono">
              {cellData?.data?.map((trade: any) => (
                <tr key={trade.tradeId} className="hover:bg-slate-800/50 transition">
                  <td className="p-3 text-indigo-400 font-bold">{trade.tradeId}</td>
                  <td className="p-3 text-slate-200">{trade.counterparty}</td>
                  <td className="p-3 text-slate-400">{trade.assetClass}</td>
                  <td className="p-3">${trade.notionalAmount?.toLocaleString()}</td>
                  <td className="p-3"><span className="bg-slate-800 px-2 py-0.5 rounded">{trade.appliedRiskWeight}</span></td>
                  <td className="p-3 text-right text-emerald-400 font-bold">${trade.contributedRWAUSD?.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
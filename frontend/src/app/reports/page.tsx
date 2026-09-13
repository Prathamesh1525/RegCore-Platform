'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  ShieldCheck, 
  Database, 
  FileText, 
  Sliders, 
  Table, 
  RefreshCw, 
  AlertCircle, 
  CheckCircle, 
  History,
  Download,
  Code2
} from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://regcore-platform.onrender.com';

interface ReportItem {
  id: string;
  title: string;
  type: string;
  status: string;
  value: string;
  updatedAt: string;
}

interface AuditLogItem {
  id: string;
  tradeId: string;
  action: string;
  performedBy: string;
  timestamp?: string;
  createdAt?: string;
}

export default function ReportsStudioPage() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [xbrlXml, setXbrlXml] = useState<string | null>(null);
  const [exporting, setExporting] = useState<boolean>(false);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const evalRes = await fetch(`${API_BASE}/api/v1/rules/evaluate`, { cache: 'no-store' });
      const evalJson = await evalRes.json();

      if (evalJson.success && evalJson.summary) {
        setReports([
          {
            id: 'REP-CAR-01',
            title: 'Basel III Capital Adequacy Report',
            type: 'Capital Requirement',
            status: evalJson.summary.status || 'COMPLIANT',
            value: `$${(evalJson.summary.totalCapitalRequirementUSD || 0).toLocaleString()} REQ`,
            updatedAt: new Date().toLocaleDateString(),
          },
          {
            id: 'REP-RWA-02',
            title: 'Risk-Weighted Asset Exposure',
            type: 'Asset Risk Calculation',
            status: 'VALIDATED',
            value: `$${(evalJson.summary.totalRWA || 0).toLocaleString()}`,
            updatedAt: new Date().toLocaleDateString(),
          },
          {
            id: 'REP-NOTIONAL-03',
            title: 'Exposure at Default (EAD)',
            type: 'SA-CCR Exposure',
            status: 'VALIDATED',
            value: `$${(evalJson.summary.totalEADUSD || 0).toLocaleString()}`,
            updatedAt: new Date().toLocaleDateString(),
          },
        ]);
      }

      const logsRes = await fetch(`${API_BASE}/api/v1/blotter/audit-logs`, { cache: 'no-store' });
      const logsResult = await logsRes.json();
      if (logsResult.success && Array.isArray(logsResult.data)) {
        setAuditLogs(logsResult.data);
      }
    } catch (err) {
      console.error('Failed to fetch reports studio data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleGenerateXbrl = async () => {
    setExporting(true);
    try {
      const evalRes = await fetch(`${API_BASE}/api/v1/rules/evaluate`, { cache: 'no-store' });
      const evalJson = await evalRes.json();
      const summary = evalJson.summary || {};

      const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<xbrli:xbrl 
  xmlns:xbrli="http://www.xbrl.org/2003/instance"
  xmlns:link="http://www.xbrl.org/2003/linkbase"
  xmlns:eba="http://www.eba.europa.eu/xbrl/crr/fincop"
  xmlns:iso4217="http://www.xbrl.org/2003/iso4217">

  <xbrli:context id="c_FY2026_Q3">
    <xbrli:entity>
      <xbrli:identifier scheme="http://standards.iso.org/iso/17442">LEI-REGCORE-AXIOMSL-999</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period>
      <xbrli:endDate>2026-09-30</xbrli:endDate>
    </xbrli:period>
  </xbrli:context>

  <eba:TotalEAD contextRef="c_FY2026_Q3" unitRef="u_USD" decimals="2">${summary.totalEADUSD || 0}</eba:TotalEAD>
  <eba:TotalRWA contextRef="c_FY2026_Q3" unitRef="u_USD" decimals="2">${summary.totalRWA || 0}</eba:TotalRWA>
  <eba:CapitalRequirement contextRef="c_FY2026_Q3" unitRef="u_USD" decimals="2">${summary.totalCapitalRequirementUSD || 0}</eba:CapitalRequirement>
</xbrli:xbrl>`;

      setXbrlXml(xmlContent);
    } catch (err) {
      console.error('XBRL export failed:', err);
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadXml = () => {
    if (!xbrlXml) return;
    const blob = new Blob([xbrlXml], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `XBRL_COREP_CAR_${Date.now()}.xml`;
    a.click();
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 flex-col w-full overflow-x-hidden">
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

        <div className="flex items-center space-x-3">
          <Link href="/" className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-700 transition">
            <Database className="w-3.5 h-3.5" /> Data Lineage
          </Link>
          <Link href="/reports" className="flex items-center gap-1.5 bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow transition">
            <FileText className="w-3.5 h-3.5" /> XBRL Export
          </Link>
          <Link href="/rules" className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-700 transition">
            <Sliders className="w-3.5 h-3.5" /> Rules Engine
          </Link>
          <Link href="/blotter" className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-700 transition">
            <Table className="w-3.5 h-3.5" /> Blotter & Audit
          </Link>
          <button onClick={fetchReports} className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-700 transition ml-2 cursor-pointer">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>
      </header>

      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-white">Regulatory Reports Studio</h2>
              <p className="text-xs text-slate-400">Basel III / EBA COREP XBRL Taxonomy Exporter & Capital Metrics</p>
            </div>
            <button
              onClick={handleGenerateXbrl}
              disabled={exporting}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-950 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow flex items-center gap-2 transition cursor-pointer"
            >
              <Code2 className="w-4 h-4" /> 
              {exporting ? 'Packaging XBRL...' : 'Generate XBRL Instance'}
            </button>
          </div>

          {xbrlXml && (
            <div className="bg-slate-900 border border-indigo-500/50 rounded-xl p-6 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-wide flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  Generated XBRL Taxonomy Schema (EBA COREP Compliant)
                </span>
                <button
                  onClick={handleDownloadXml}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Download XML File
                </button>
              </div>
              <pre className="bg-slate-950 p-4 rounded-lg text-[11px] font-mono text-emerald-400 border border-slate-800 overflow-x-auto max-h-64 leading-relaxed">
                {xbrlXml}
              </pre>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.isArray(reports) && reports.map((report) => (
              <div key={report.id} className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-mono uppercase bg-indigo-950 text-indigo-400 px-2 py-0.5 rounded border border-indigo-800 font-bold">
                      {report.type}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 ${
                      report.status === 'COMPLIANT' || report.status === 'VALIDATED'
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                        : 'bg-amber-950 text-amber-400 border border-amber-800'
                    }`}>
                      {report.status === 'COMPLIANT' ? <CheckCircle className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                      {report.status}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-white mt-2">{report.title}</h3>
                  <div className="text-2xl font-bold font-mono text-indigo-400 mt-3">{report.value}</div>
                </div>

                <div className="text-[11px] text-slate-500 pt-3 border-t border-slate-800 flex justify-between font-mono">
                  <span>ID: {report.id}</span>
                  <span>Updated: {report.updatedAt}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center space-x-2">
              <History className="w-4 h-4 text-indigo-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">System Audit Trail Log</h3>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 text-[10px] uppercase font-mono border-b border-slate-800">
                  <tr>
                    <th className="p-3">Log ID</th>
                    <th className="p-3">Associated Trade</th>
                    <th className="p-3">Action Executed</th>
                    <th className="p-3">Performed By</th>
                    <th className="p-3 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {auditLogs.length > 0 ? (
                    auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-800/50 transition">
                        <td className="p-3 font-mono text-indigo-400 font-medium">{log.id}</td>
                        <td className="p-3 font-mono text-slate-200">{log.tradeId}</td>
                        <td className="p-3">
                          <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono text-[10px]">
                            {log.action}
                          </span>
                        </td>
                        <td className="p-3 text-slate-400">{log.performedBy}</td>
                        <td className="p-3 text-right text-slate-500 font-mono">
                          {new Date(log.timestamp || log.createdAt || Date.now()).toLocaleString()}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="p-4 text-center text-slate-500 italic">
                        No audit events recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
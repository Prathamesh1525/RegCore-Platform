'use client';

import React, { useState } from 'react';
import { 
  Database, 
  GitCommit, 
  Cpu, 
  Calculator, 
  Vault, 
  RefreshCw, 
  Search, 
  CheckCircle2, 
  ArrowRight,
  Sliders,
  Info,
  Server,
  Layers
} from 'lucide-react';

interface NodeMetadata {
  id: string;
  name: string;
  type: string;
  format: string;
  protocol: string;
  latency: string;
  recordsProcessed: string;
  status: 'ONLINE' | 'PROCESSING' | 'SYNCED';
  details: string;
}

const LINEAGE_NODES: NodeMetadata[] = [
  {
    id: 'node-1',
    name: 'Trade Ingestion Feed',
    type: 'DATA_SOURCE',
    format: 'FPML / FIX 5.0',
    protocol: 'Kafka (Topic: trade-exec-v1)',
    latency: '1.2ms',
    recordsProcessed: '1,420,950',
    status: 'ONLINE',
    details: 'Real-time trade stream ingestion from front-office OMS execution systems.'
  },
  {
    id: 'node-2',
    name: 'Extract & Validate',
    type: 'ETL_PROCESSOR',
    format: 'JSON Schema v4',
    protocol: 'gRPC Internal Pipeline',
    latency: '4.8ms',
    recordsProcessed: '1,420,912',
    status: 'PROCESSING',
    details: 'Schema validation, counterparty LEI verification, and mapping checks.'
  },
  {
    id: 'node-3',
    name: 'RWA Rules Processor',
    type: 'RISK_ENGINE',
    format: 'Basel III SA-CCR',
    protocol: 'Prisma / PostgreSQL Pool',
    latency: '14.2ms',
    recordsProcessed: '1,420,912',
    status: 'SYNCED',
    details: 'Calculates Add-on factors, Netting sets, and Exposure at Default (EAD).'
  },
  {
    id: 'node-4',
    name: 'Calculate Capital Ratio',
    type: 'CALC_ENGINE',
    format: 'COREP C 07.00 Logic',
    protocol: 'In-Memory Matrix Calc',
    latency: '8.1ms',
    recordsProcessed: '4,850 Cells',
    status: 'SYNCED',
    details: 'Applies risk weight percentages per counterparty rating bucket.'
  },
  {
    id: 'node-5',
    name: 'EBA COREP Reporting Vault',
    type: 'OUTPUT_VAULT',
    format: 'XBRL / XML Taxonomy v3.2',
    protocol: 'Encrypted S3 Audit Sink',
    latency: '2.4ms',
    recordsProcessed: 'Finalized Package',
    status: 'ONLINE',
    details: 'Regulatory submission package sealed with cryptographic SHA-256 hash.'
  }
];

export default function DataLineagePage() {
  const [selectedNode, setSelectedNode] = useState<NodeMetadata>(LINEAGE_NODES[0]);
  const [syncing, setSyncing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => setSyncing(false), 800);
  };

  const filteredNodes = LINEAGE_NODES.filter(node => 
    node.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    node.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6 space-y-6">
      
      {/* Module Header Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white border border-slate-200 rounded-lg p-5 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Database className="w-4 h-4 text-blue-600" /> Interactive Enterprise Data Lineage Graph
          </h2>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            End-to-End Auditability • OMS Feed to EBA COREP Cell Mapping • Real-time Telemetry
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Filter lineage nodes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-xs rounded-md pl-8 pr-3 py-1.5 outline-none focus:border-blue-500 w-48 font-mono"
            />
          </div>

          <button
            onClick={handleSync}
            disabled={syncing}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing...' : 'Sync Lineage'}
          </button>
        </div>
      </div>

      {/* Main Workspace Layout (Graph + Inspector) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Interactive Data Lineage Pipeline Canvas */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-lg p-6 min-h-[540px] flex flex-col justify-between relative shadow-xs">
          
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" />
              <span className="text-xs font-bold text-slate-900 font-mono uppercase tracking-wider">
                Execution DAG Pipeline View
              </span>
            </div>
            <span className="text-[10px] font-mono text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-semibold">
              LIVE PIPELINE ACTIVE
            </span>
          </div>

          {/* Interactive Flow Graph Diagram */}
          <div className="my-auto py-8">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-4 relative">
              
              {filteredNodes.map((node, index) => {
                const isSelected = selectedNode.id === node.id;
                return (
                  <React.Fragment key={node.id}>
                    {/* Node Component */}
                    <div
                      onClick={() => setSelectedNode(node)}
                      className={`cursor-pointer transition-all duration-200 p-4 rounded-lg border w-full lg:w-48 text-left space-y-2 relative bg-white ${
                        isSelected
                          ? 'border-blue-600 ring-2 ring-blue-500/20 shadow-md transform -translate-y-1'
                          : 'border-slate-200 hover:border-slate-300 shadow-xs'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 uppercase border border-slate-200">
                          {node.type.replace('_', ' ')}
                        </span>
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      </div>

                      <h3 className="text-xs font-bold text-slate-900 leading-tight">
                        {node.name}
                      </h3>

                      <div className="text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-100 flex justify-between">
                        <span>Latency</span>
                        <span className="text-blue-600 font-bold font-mono-nums">{node.latency}</span>
                      </div>
                    </div>

                    {/* Connecting Directed Arrow */}
                    {index < filteredNodes.length - 1 && (
                      <div className="hidden lg:flex items-center text-slate-300">
                        <ArrowRight className="w-5 h-5 text-blue-500" />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}

            </div>
          </div>

          {/* Canvas Footer Bar */}
          <div className="border-t border-slate-100 pt-3 flex justify-between items-center text-[10px] font-mono text-slate-500">
            <span>Graph Renderer: AxiomSL DAG Engine</span>
            <span>Active Nodes: {LINEAGE_NODES.length} Total</span>
          </div>
        </div>

        {/* Node Inspector Panel */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4 shadow-xs">
          <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-900 font-mono uppercase tracking-wider flex items-center gap-1.5">
              <Info className="w-4 h-4 text-blue-600" /> Node Inspector
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-blue-50 text-blue-700 font-bold rounded border border-blue-200">
              {selectedNode.status}
            </span>
          </div>

          <div className="space-y-4 font-mono text-xs">
            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">Node Name</span>
              <p className="font-bold text-slate-900 text-sm font-sans mt-0.5">{selectedNode.name}</p>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">Node Category</span>
              <p className="text-slate-700 mt-0.5">{selectedNode.type}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-200 p-3 rounded">
              <div>
                <span className="text-[9px] text-slate-400 uppercase">Data Format</span>
                <p className="text-xs font-bold text-blue-600 mt-0.5">{selectedNode.format}</p>
              </div>
              <div>
                <span className="text-[9px] text-slate-400 uppercase">Latency</span>
                <p className="text-xs font-bold text-emerald-600 mt-0.5 font-mono-nums">{selectedNode.latency}</p>
              </div>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">Protocol / Transport</span>
              <p className="text-slate-700 text-[11px] mt-0.5 bg-slate-100 border border-slate-200 p-2 rounded">
                {selectedNode.protocol}
              </p>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">Volume / Throughput</span>
              <p className="text-slate-900 font-bold font-mono-nums mt-0.5">{selectedNode.recordsProcessed}</p>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">Audit Description</span>
              <p className="text-slate-600 font-sans text-xs mt-1 leading-relaxed bg-slate-50 p-2.5 rounded border border-slate-200">
                {selectedNode.details}
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
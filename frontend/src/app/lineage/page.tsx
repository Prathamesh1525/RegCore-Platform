'use client';

import React, { useState, useEffect } from 'react';
import { 
  Database, 
  RefreshCw, 
  Search, 
  ArrowRight,
  Info,
  Layers
} from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://regcore-platform.onrender.com';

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

export default function DataLineagePage() {
  const [nodes, setNodes] = useState<NodeMetadata[]>([]);
  const [selectedNode, setSelectedNode] = useState<NodeMetadata | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchLiveLineage = async () => {
    setSyncing(true);
    try {
      const storedRole = typeof window !== 'undefined' ? localStorage.getItem('user_role') || 'SUPER_ADMIN' : 'SUPER_ADMIN';
      const storedToken = typeof window !== 'undefined' ? localStorage.getItem('auth_token') || '' : '';

      const res = await fetch(`${API_BASE}/api/v1/lineage`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': storedRole,
          'X-User-Role': storedRole,
          'x-user-identity': storedRole,
          ...(storedToken ? { Authorization: `Bearer ${storedToken}` } : {})
        },
      });

      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.nodes)) {
        setNodes(data.nodes);
        if (!selectedNode) {
          setSelectedNode(data.nodes[0]);
        } else {
          const updated = data.nodes.find((n: NodeMetadata) => n.id === selectedNode.id);
          if (updated) setSelectedNode(updated);
        }
      }
    } catch (err) {
      console.error('Failed to fetch live lineage data:', err);
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  };

  useEffect(() => {
    fetchLiveLineage();
  }, []);

  const filteredNodes = nodes.filter(node => 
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
            onClick={fetchLiveLineage}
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
              LIVE POSTGRESQL AGGREGATION ACTIVE
            </span>
          </div>

          {/* Interactive Flow Graph Diagram */}
          <div className="my-auto py-8">
            {loading ? (
              <div className="flex justify-center items-center py-20 font-mono text-xs text-slate-500">
                <RefreshCw className="w-5 h-5 animate-spin text-blue-600 mr-2" />
                Aggregating PostgreSQL Telemetry DAG...
              </div>
            ) : (
              <div className="flex flex-col lg:flex-row items-center justify-between gap-4 relative">
                {filteredNodes.map((node, index) => {
                  const isSelected = selectedNode?.id === node.id;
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
            )}
          </div>

          {/* Canvas Footer Bar */}
          <div className="border-t border-slate-100 pt-3 flex justify-between items-center text-[10px] font-mono text-slate-500">
            <span>Graph Renderer: AxiomSL Live DAG Engine</span>
            <span>Active Nodes: {nodes.length} Total</span>
          </div>
        </div>

        {/* Node Inspector Panel */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4 shadow-xs">
          <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-900 font-mono uppercase tracking-wider flex items-center gap-1.5">
              <Info className="w-4 h-4 text-blue-600" /> Node Inspector
            </h3>
            {selectedNode && (
              <span className="text-[10px] font-mono px-2 py-0.5 bg-blue-50 text-blue-700 font-bold rounded border border-blue-200">
                {selectedNode.status}
              </span>
            )}
          </div>

          {selectedNode ? (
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
          ) : (
            <div className="text-xs text-slate-400 font-mono py-12 text-center">
              Select a node to inspect telemetry details.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
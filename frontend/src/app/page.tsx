'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  MarkerType
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { ShieldCheck, RefreshCw, Database, Cpu, Table, Sliders, FileText } from 'lucide-react';
import Link from 'next/link';

export default function LineageDashboard() {
  const [nodes, setNodes, onNodesChange] = useNodesState<any>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<any>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState<any>(null);

  const fetchLineage = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5001/api/v1/lineage');
      const json = await res.json();

      if (json.success) {
        const formattedNodes = json.data.nodes.map((n: any, idx: number) => ({
          id: n.id,
          position: { x: (idx % 3) * 320 + 50, y: Math.floor(idx / 3) * 180 + 100 },
          data: { label: n.label, details: n.details, type: n.type },
          style: {
            background: n.type === 'source' ? '#1e293b' : n.type === 'transformation' ? '#312e81' : '#064e3b',
            color: '#ffffff',
            border: '1px solid #475569',
            borderRadius: '12px',
            padding: '12px',
            width: 240,
            fontSize: '12px',
            fontWeight: 600,
          }
        }));

        const formattedEdges = json.data.edges.map((e: any) => ({
          id: e.id,
          source: e.source,
          target: e.target,
          label: e.ruleApplied,
          type: 'smoothstep',
          animated: true,
          style: { stroke: '#6366f1', strokeWidth: 2 },
          labelStyle: { fill: '#94a3b8', fontSize: 10, fontWeight: 500 },
          markerEnd: { type: MarkerType.ArrowClosed, color: '#6366f1' }
        }));

        setNodes(formattedNodes);
        setEdges(formattedEdges);
      }
    } catch (err) {
      console.error('Failed to connect to lineage endpoint:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLineage();
  }, []);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const onNodeClick = (_: any, node: any) => {
    setSelectedNode(node);
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 flex-col">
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

        {/* Global Navigation Controls */}
        <div className="flex items-center space-x-3">
          <Link 
            href="/" 
            className="flex items-center gap-1.5 bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow transition"
          >
            <Database className="w-3.5 h-3.5" /> Data Lineage
          </Link>
          <Link 
            href="/reports" 
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-700 transition"
          >
            <FileText className="w-3.5 h-3.5" /> XBRL Export
          </Link>
          <Link 
            href="/rules" 
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-700 transition"
          >
            <Sliders className="w-3.5 h-3.5" /> Rules Engine
          </Link>
          <Link 
            href="/blotter" 
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-700 transition"
          >
            <Table className="w-3.5 h-3.5" /> Blotter & Audit
          </Link>
          <button 
            onClick={fetchLineage} 
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-700 transition ml-2 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Sync
          </button>
        </div>
      </header>

      {/* Main Graph Canvas */}
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 bg-slate-950 relative">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            fitView
          >
            <Background color="#334155" gap={20} size={1} />
            <Controls className="bg-slate-900 border-slate-800 text-slate-200 fill-slate-200" />
          </ReactFlow>
        </div>

        {/* Node Inspector Sidebar */}
        <aside className="w-80 bg-slate-900 border-l border-slate-800 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Database className="w-4 h-4 text-indigo-400" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Node Inspector
              </h2>
            </div>

            {selectedNode ? (
              <div className="space-y-4">
                <div className="p-3.5 bg-slate-800/60 rounded-xl border border-slate-700/60">
                  <div className="text-[10px] text-indigo-400 font-mono uppercase mb-1 font-bold">
                    {selectedNode.data.type}
                  </div>
                  <div className="font-semibold text-white text-sm">
                    {selectedNode.data.label}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-medium text-slate-400">Metadata Properties</h3>
                  {Object.entries(selectedNode.data.details || {}).map(([key, value]: any) => (
                    <div key={key} className="flex justify-between items-center text-xs py-2 border-b border-slate-800">
                      <span className="text-slate-500 capitalize">{key}:</span>
                      <span className="text-slate-200 font-mono font-medium">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-500 space-y-2">
                <p>Click any node on the graph canvas to inspect regulatory lineage metadata.</p>
              </div>
            )}
          </div>

          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs flex items-center justify-between">
            <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5" /> API Connected
            </span>
            <span className="text-slate-500 font-mono text-[11px]">:5001</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
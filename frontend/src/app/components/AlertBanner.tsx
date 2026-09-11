'use client';

import React, { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { AlertOctagon, X } from 'lucide-react';

interface RiskAlert {
  id: string;
  type: string;
  asset: string;
  exposure: string;
  severity: string;
  counterparty: string;
  timestamp: string;
}

export default function AlertBanner() {
  const [activeAlert, setActiveAlert] = useState<RiskAlert | null>(null);

  useEffect(() => {
    const socket: Socket = io('http://localhost:5001');

    socket.on('riskAlert', (newAlert: RiskAlert) => {
      setActiveAlert(newAlert);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  if (!activeAlert) return null;

  return (
    <div className="bg-rose-950/90 border-b border-rose-800/80 px-6 py-2.5 flex items-center justify-between text-xs text-rose-200 backdrop-blur-md">
      <div className="flex items-center space-x-3">
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
        </span>
        <div className="flex items-center gap-2">
          <AlertOctagon className="w-4 h-4 text-rose-400" />
          <span className="font-mono font-bold text-rose-300">{activeAlert.id}</span>
          <span className="bg-rose-900/80 px-2 py-0.5 rounded font-mono font-bold text-[10px] text-rose-100 uppercase">
            {activeAlert.severity}
          </span>
          <span className="font-semibold text-white">{activeAlert.type}</span>
          <span className="text-rose-300">({activeAlert.counterparty} - {activeAlert.exposure})</span>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <span className="text-[11px] font-mono text-rose-400">{activeAlert.timestamp}</span>
        <button
          onClick={() => setActiveAlert(null)}
          className="text-rose-400 hover:text-white transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
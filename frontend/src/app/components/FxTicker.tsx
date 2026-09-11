'use client';

import React, { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { TrendingUp, Globe } from 'lucide-react';

interface FxRates {
  base: string;
  rates: Record<string, number>;
  lastUpdated: string;
}

export default function FxTicker() {
  const [fx, setFx] = useState<FxRates | null>(null);

  useEffect(() => {
    const socket: Socket = io('http://localhost:5001');

    socket.on('liveFxStream', (data: FxRates) => {
      setFx(data);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  if (!fx || !fx.rates) return null;

  return (
    <div className="hidden xl:flex items-center space-x-3 bg-slate-950/80 border border-slate-800/80 px-3 py-1 rounded-lg text-[11px] font-mono">
      <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
        <Globe className="w-3.5 h-3.5 animate-spin-slow" />
        <span>ECB Live Rates:</span>
      </div>
      <div className="flex items-center space-x-3 text-slate-300">
        <span>EUR/USD: <strong className="text-white">{(1 / fx.rates.EUR).toFixed(4)}</strong></span>
        <span className="text-slate-600">|</span>
        <span>GBP/USD: <strong className="text-white">{(1 / fx.rates.GBP).toFixed(4)}</strong></span>
        <span className="text-slate-600">|</span>
        <span>USD/JPY: <strong className="text-white">{fx.rates.JPY.toFixed(2)}</strong></span>
      </div>
      <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
    </div>
  );
}
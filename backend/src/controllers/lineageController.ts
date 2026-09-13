import { Request, Response } from 'express';
import { getLiveInstitutionalTrades } from '../services/liveDataIngestion.js';

export const getLineageGraph = async (req: Request, res: Response): Promise<void> => {
  try {
    const trades = await getLiveInstitutionalTrades();
    const totalVolume = trades.reduce((acc: number, t: { notionalAmount?: number; notional?: number }) => {
      return acc + (t.notionalAmount || t.notional || 0);
    }, 0);

    const dynamicLineage = {
      nodes: [
        {
          id: 'node-1',
          label: 'Core Trade Capture (FIX Feed)',
          type: 'source',
          details: { Protocol: 'FIX 4.4 Engine', LiveTradeCount: trades.length, Status: 'Connected' },
        },
        {
          id: 'node-2',
          label: 'Basel III Calculator',
          type: 'transformation',
          details: { Engine: 'RegCore Risk Core', TotalGrossVolumeUSD: `$${totalVolume.toLocaleString()}` },
        },
        {
          id: 'node-3',
          label: 'EBA COREP Report',
          type: 'destination',
          details: { Format: 'XBRL 2.1', Target: 'EBA Regulator', LastCalculated: new Date().toLocaleTimeString() },
        },
      ],
      edges: [
        { id: 'edge-1-2', source: 'node-1', target: 'node-2', ruleApplied: 'Cleanse & Normalize' },
        { id: 'edge-2-3', source: 'node-2', target: 'node-3', ruleApplied: 'Calculate RWA & LCR' },
      ],
    };

    res.json({ success: true, data: dynamicLineage });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to extract dynamic lineage graph' });
  }
};

export const fetchLineage = getLineageGraph;
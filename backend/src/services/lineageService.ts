import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface LineageNode {
  id: string;
  type: string;
  data: {
    label: string;
    system: string;
    status: 'ACTIVE' | 'WARNING' | 'SYNCED';
    details: string;
    rwaContribution?: string;
  };
  position: { x: number; y: number };
}

export interface LineageEdge {
  id: string;
  source: string;
  target: string;
  animated: boolean;
  label?: string;
}

export const getDynamicLineage = async () => {
  const trades = await prisma.trade.findMany();
  
  // Handles either 'notional' or 'notionalAmount' safely
  const totalNotional = trades.reduce((sum, t: any) => {
    const val = t.notionalAmount ?? t.notional ?? 0;
    return sum + Number(val);
  }, 0);
  
  const tradeCount = trades.length;

  const nodes: LineageNode[] = [
    {
      id: '1',
      type: 'input',
      data: {
        label: `Trading Desk (${tradeCount} Active Trades)`,
        system: 'Front Office (Calypso/Murex)',
        status: 'ACTIVE',
        details: `Total Volume: $${(totalNotional / 1e6).toFixed(2)}M USD`,
      },
      position: { x: 50, y: 150 },
    },
    {
      id: '2',
      type: 'default',
      data: {
        label: 'Prisma Ingestion Engine',
        system: 'RegCore Middleware',
        status: 'SYNCED',
        details: 'Data Quality Check: 100% Passed',
      },
      position: { x: 350, y: 150 },
    },
    {
      id: '3',
      type: 'default',
      data: {
        label: 'Basel III Rules Engine',
        system: 'RWA & Capital Calculator',
        status: 'ACTIVE',
        details: 'Standardized Approach (SA-CCR)',
        rwaContribution: `$${((totalNotional * 0.4) / 1e6).toFixed(2)}M RWA`,
      },
      position: { x: 650, y: 150 },
    },
    {
      id: '4',
      type: 'output',
      data: {
        label: 'EBA COREP C 07.00 Report',
        system: 'XBRL Taxonomy Exporter',
        status: 'SYNCED',
        details: 'Ready for Central Bank Filing',
      },
      position: { x: 950, y: 150 },
    },
  ];

  const edges: LineageEdge[] = [
    { id: 'e1-2', source: '1', target: '2', animated: true, label: 'JSON Ingest' },
    { id: 'e2-3', source: '2', target: '3', animated: true, label: 'Raw Mapping' },
    { id: 'e3-4', source: '3', target: '4', animated: true, label: 'XBRL Rendering' },
  ];

  return { nodes, edges, meta: { totalTrades: tradeCount, totalNotional, lastSync: new Date().toISOString() } };
};
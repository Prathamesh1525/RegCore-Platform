export interface TradeRecord {
  id: string;
  traderId: string;
  counterparty: string;
  assetClass: 'Equities' | 'Fixed Income' | 'FX Derivatives' | 'Commodities';
  notionalAmount: number;
  currency: string;
  status: 'Validated' | 'Flagged' | 'Audited';
  tradeDate: string;
}

export interface AuditLog {
  id: string;
  tradeId: string;
  action: string;
  performedBy: string;
  timestamp: string;
}

export const initialTrades: TradeRecord[] = [
  { id: 'TRD-9001', traderId: 'TR-440', counterparty: 'Goldman Sachs', assetClass: 'FX Derivatives', notionalAmount: 12500000, currency: 'USD', status: 'Validated', tradeDate: '2026-09-10 14:22:01' },
  { id: 'TRD-9002', traderId: 'TR-102', counterparty: 'JPMorgan Chase', assetClass: 'Fixed Income', notionalAmount: 45000000, currency: 'EUR', status: 'Flagged', tradeDate: '2026-09-10 15:10:44' },
  { id: 'TRD-9003', traderId: 'TR-881', counterparty: 'Barclays Capital', assetClass: 'Equities', notionalAmount: 8200000, currency: 'GBP', status: 'Audited', tradeDate: '2026-09-10 16:05:12' },
  { id: 'TRD-9004', traderId: 'TR-440', counterparty: 'Morgan Stanley', assetClass: 'Commodities', notionalAmount: 19400000, currency: 'USD', status: 'Validated', tradeDate: '2026-09-10 16:30:00' },
];

export const auditTrailLogs: AuditLog[] = [
  { id: 'AUD-01', tradeId: 'TRD-9002', action: 'Flagged for LCR Threshold Breach', performedBy: 'System Auto-Engine', timestamp: '2026-09-10 15:11:00' },
  { id: 'AUD-02', tradeId: 'TRD-9003', action: 'Manual Compliance Sign-off', performedBy: 'Compliance_Officer_A', timestamp: '2026-09-10 16:10:22' },
];
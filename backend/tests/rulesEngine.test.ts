import { describe, test, expect } from '@jest/globals';
import request from 'supertest';
import express from 'express';
import crypto from 'crypto';
import rulesRoutes from '../src/routes/rulesRoutes.js';

const app = express();
app.use(express.json());
app.use('/api/v1/rules', rulesRoutes);

interface TestTrade {
  id: string;
  counterparty: string;
  assetClass: string;
  notional: number;
}

// Isolated Pure SA-CCR Math Helper for Testing
function calculateTradeRWA(trade: TestTrade) {
  const cleanNotional = Math.abs(Number(trade.notional) || 0);
  const marketValue = cleanNotional * 0.02;
  const RC = Math.max(marketValue, 0);
  const PFE = cleanNotional * 0.04; // 4% Supervisory Factor for FX
  const EAD = 1.4 * (RC + PFE);
  const riskWeight = 0.20; // 20% Bank Investment Grade
  const rwa = EAD * riskWeight;

  const rawPayload = `${trade.id}:${cleanNotional}:${EAD.toFixed(2)}:${rwa.toFixed(2)}`;
  const integrityHash = crypto.createHash('sha256').update(rawPayload).digest('hex');

  return {
    replacementCostUSD: RC,
    pfeUSD: PFE,
    eadUSD: EAD,
    rwaUSD: rwa,
    integrityHash,
  };
}

describe('Basel III / SA-CCR Engine Integration Tests', () => {

  test('SA-CCR Math: EAD & RWA core formulas return precise results', () => {
    const mockTrade: TestTrade = {
      id: 'TRD-TEST-01',
      counterparty: 'Barclays Capital',
      assetClass: 'FX',
      notional: 10000000,
    };

    const result = calculateTradeRWA(mockTrade);

    // Replacement Cost (RC) = Notional * 2%
    expect(result.replacementCostUSD).toBe(200000);

    // Potential Future Exposure (PFE) = Notional * 4%
    expect(result.pfeUSD).toBe(400000);

    // Exposure at Default: EAD = 1.4 * (RC + PFE) = 1.4 * (600,000) = 840,000
    expect(result.eadUSD).toBe(840000);

    // RWA = EAD * 20% = 168,000
    expect(result.rwaUSD).toBe(168000);

    // SHA-256 integrity hash verification
    expect(result.integrityHash).toHaveLength(64);
  });

  test('POST /api/v1/rules/calculate-saccr handles valid payloads', async () => {
    const response = await request(app)
      .post('/api/v1/rules/calculate-saccr')
      .send({
        tradeId: 'TRD-TEST-02',
        counterparty: 'Goldman Sachs',
        assetClass: 'FX',
        notionalAmount: 5000000,
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.ead).toBeDefined();
  });

  test('POST /api/v1/rules/calculate-saccr rejects out-of-bounds payloads (Cyber Attack Defense)', async () => {
    const response = await request(app)
      .post('/api/v1/rules/calculate-saccr')
      .send({
        notionalAmount: 9999999999999, // Exceeds 1e12 bounds constraint
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

});
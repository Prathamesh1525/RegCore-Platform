import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Supervisory Haircuts for HQLA Assets (Basel III Standards)
const HQLA_HAIRCUTS: Record<string, number> = {
  LEVEL_1_CASH: 0.0,       // 0% haircut (Cash, Central Bank Reserves)
  LEVEL_1_SOVEREIGN: 0.0,  // 0% haircut (Government Bonds)
  LEVEL_2A_CORPORATE: 0.15, // 15% haircut (AA- Corporate Bonds)
  LEVEL_2B_EQUITIES: 0.50,  // 50% haircut (Major Equities)
};

export async function runStressTest(req: Request, res: Response): Promise<void> {
  try {
    const { scenarioName, marketShockPercentage } = req.body;
    const shockFactor = 1 + (Number(marketShockPercentage || 15) / 100);

    const trades = await prisma.trade.findMany({ where: { status: 'Validated' } });

    // Calculate total portfolio notional and liquidity outflows
    const totalNotional = trades.reduce((sum, t: any) => sum + Number(t.notionalAmount || 0), 0);
    
    // Base HQLA buffer ($25M default baseline)
    const baseHQLA = 25000000;
    const stressedHQLA = baseHQLA / shockFactor;

    // 30-Day Net Cash Outflow under shock
    const netCashOutflows = (totalNotional * 0.12) * shockFactor;
    
    // Calculate LCR %
    const lcrRatio = netCashOutflows > 0 ? (stressedHQLA / netCashOutflows) * 100 : 100;
    const isCompliant = lcrRatio >= 100;

    // Log Stress Test to Audit Logs
    if (trades.length > 0) {
      await prisma.auditLog.create({
        data: {
          tradeId: trades[0].id,
          action: `STRESS_TEST_RUN_${scenarioName || 'MARKET_SHOCK'}`,
          performedBy: 'RISK_ENGINE',
        },
      });
    }

    res.json({
      success: true,
      scenario: {
        name: scenarioName || '30-Day Liquidity Crunch',
        marketShockApplied: `${marketShockPercentage || 15}%`,
        baseHQLAUSD: baseHQLA,
        stressedHQLAUSD: Number(stressedHQLA.toFixed(2)),
        projected30DayOutflowUSD: Number(netCashOutflows.toFixed(2)),
        lcrPercentage: Number(lcrRatio.toFixed(2)),
        regulatoryThreshold: '100.00%',
        status: isCompliant ? 'PASS_COMPLIANT' : 'BREACH_LIQUIDITY_DEFICIT',
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Stress test failed' });
  }
}
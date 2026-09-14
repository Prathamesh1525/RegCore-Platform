import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const HQLA_HAIRCUTS: Record<string, number> = {
  LEVEL_1_CASH: 0.0,
  LEVEL_1_SOVEREIGN: 0.0,
  LEVEL_2A_CORPORATE: 0.15,
  LEVEL_2B_EQUITIES: 0.50,
};

export async function runStressTest(req: Request, res: Response): Promise<void> {
  try {
    const scenarioName = req.body?.scenarioName || (req.query?.scenarioName as string) || '30-Day Liquidity Crunch';
    const marketShockPercentage = req.body?.marketShockPercentage || (req.query?.marketShockPercentage as string) || 15;

    const shockFactor = 1 + (Number(marketShockPercentage) / 100);

    const trades = await prisma.trade.findMany({ where: { status: 'Validated' } });

    const totalNotional = trades.reduce((sum, t: any) => sum + Number(t.notionalAmount || 0), 0);
    
    const baseHQLA = 25000000;
    const stressedHQLA = baseHQLA / shockFactor;

    const netCashOutflows = (totalNotional * 0.12) * shockFactor;
    
    const lcrRatio = netCashOutflows > 0 ? (stressedHQLA / netCashOutflows) * 100 : 100;
    const isCompliant = lcrRatio >= 100;

    if (trades.length > 0) {
      await prisma.auditLog.create({
        data: {
          tradeId: trades[0].id,
          action: `STRESS_TEST_RUN_${scenarioName}`,
          performedBy: 'RISK_ENGINE',
        },
      });
    }

    res.json({
      success: true,
      scenario: {
        name: scenarioName,
        marketShockApplied: `${marketShockPercentage}%`,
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
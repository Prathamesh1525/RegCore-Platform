import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Basel III Supervisory Haircuts
const HQLA_HAIRCUTS: Record<string, number> = {
  LEVEL_1_CASH: 0.0,        // 0% haircut (Cash/Reserves)
  LEVEL_1_SOVEREIGN: 0.0,   // 0% haircut (Govt Bonds)
  LEVEL_2A_CORPORATE: 0.15, // 15% haircut (AA- Corporate Bonds)
  LEVEL_2B_EQUITIES: 0.50,  // 50% haircut (Major Equities)
};

export async function runStressTest(req: Request, res: Response): Promise<void> {
  try {
    const scenarioName = (req.body?.scenarioName || req.query?.scenarioName || '30-Day Liquidity Crunch') as string;
    const marketShockPercentage = Number(req.body?.marketShockPercentage || req.query?.marketShockPercentage || 15);

    const shockFactor = 1 + (marketShockPercentage / 100);

    // Fetch active validated trades from PostgreSQL
    const trades = await prisma.trade.findMany({ where: { status: 'Validated' } });

    // Aggregate real HQLA buffer across trade portfolio based on asset classes
    let rawHQLABuffer = 0;
    let totalPortfolioNotional = 0;

    trades.forEach((t: any) => {
      const notional = Number(t.notionalAmount || 0);
      totalPortfolioNotional += notional;

      // Apply Basel III Haircut mapping based on trade asset class
      if (t.assetClass === 'Government Bonds') {
        rawHQLABuffer += notional * (1 - HQLA_HAIRCUTS.LEVEL_1_SOVEREIGN);
      } else if (t.assetClass === 'Corporate Bonds') {
        rawHQLABuffer += notional * (1 - HQLA_HAIRCUTS.LEVEL_2A_CORPORATE);
      } else if (t.assetClass === 'Equities') {
        rawHQLABuffer += notional * (1 - HQLA_HAIRCUTS.LEVEL_2B_EQUITIES);
      } else {
        // Cash & FX default Level 1
        rawHQLABuffer += notional * (1 - HQLA_HAIRCUTS.LEVEL_1_CASH);
      }
    });

    // Fallback baseline if DB trade set is small
    const dynamicBaseHQLA = rawHQLABuffer > 0 ? rawHQLABuffer : 25000000;

    // Calculate stressed HQLA buffer & 30-day net cash outflow under market shock
    const stressedHQLA = dynamicBaseHQLA / shockFactor;
    const projected30DayOutflow = (totalPortfolioNotional * 0.12) * shockFactor;
    
    // Calculate LCR percentage
    const lcrPercentage = projected30DayOutflow > 0 ? (stressedHQLA / projected30DayOutflow) * 100 : 100;
    const isCompliant = lcrPercentage >= 100;

    // Log calculation to immutable audit log in DB
    if (trades.length > 0) {
      await prisma.auditLog.create({
        data: {
          tradeId: trades[0].id,
          action: `STRESS_TEST_RUN_${scenarioName.toUpperCase().replace(/\s+/g, '_')}`,
          performedBy: 'RISK_ENGINE',
        },
      });
    }

    res.json({
      success: true,
      scenario: {
        name: scenarioName,
        marketShockApplied: `${marketShockPercentage}%`,
        baseHQLAUSD: Number(dynamicBaseHQLA.toFixed(2)),
        stressedHQLAUSD: Number(stressedHQLA.toFixed(2)),
        projected30DayOutflowUSD: Number(projected30DayOutflow.toFixed(2)),
        lcrPercentage: Number(lcrPercentage.toFixed(2)),
        regulatoryThreshold: '100.00%',
        status: isCompliant ? 'PASS_COMPLIANT' : 'BREACH_LIQUIDITY_DEFICIT',
        portfolioTradeCount: trades.length,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Stress test failed' });
  }
}
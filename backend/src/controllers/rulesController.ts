import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function getRules(req: Request, res: Response): Promise<void> {
  try {
    const rules = await prisma.regulatoryRule.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, count: rules.length, data: rules });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch regulatory rules' });
  }
}

export async function evaluateCompliance(req: Request, res: Response): Promise<void> {
  try {
    const trades = await prisma.trade.findMany({ where: { status: 'Validated' } });
    const activeRules = await prisma.regulatoryRule.findMany({ where: { status: 'Active' } });

    const rwaResults = trades.map((trade) => {
      const applicableRule = activeRules[0] || { riskWeight: 0.08 };
      const rwa = trade.notionalAmount * applicableRule.riskWeight;
      return {
        tradeId: trade.id,
        notionalAmount: trade.notionalAmount,
        riskWeight: applicableRule.riskWeight,
        calculatedRWA: rwa,
      };
    });

    const totalRWA = rwaResults.reduce((acc, curr) => acc + curr.calculatedRWA, 0);

    if (trades.length > 0) {
      await prisma.auditLog.create({
        data: {
          tradeId: trades[0].id,
          action: 'COMPLIANCE_EVALUATION_RUN',
          performedBy: 'SYSTEM_ENGINE',
        },
      });
    }

    res.json({
      success: true,
      summary: {
        totalEvaluatedTrades: trades.length,
        totalRWA,
      },
      details: rwaResults,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Compliance evaluation failed' });
  }
}
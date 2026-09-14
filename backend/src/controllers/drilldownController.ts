import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function getCellDrillDown(req: Request, res: Response): Promise<void> {
  try {
    const { cellId } = req.params;

    const trades = await prisma.trade.findMany({
      where: { status: 'Validated' },
      take: 50,
    });

    const breakdown = trades.map((t: any) => {
      const notional = Number(t.notionalAmount || 0);
      const replacementCost = notional * 0.02;
      const pfe = notional * 0.04;
      const ead = 1.4 * (replacementCost + pfe);
      const riskWeight = t.assetClass === 'Equities' ? 1.0 : t.assetClass === 'FX Derivatives' ? 0.20 : 0.50;
      const rwa = ead * riskWeight;

      return {
        tradeId: t.id,
        counterparty: t.counterparty,
        assetClass: t.assetClass,
        currency: t.currency || 'USD',
        notionalAmount: notional,
        appliedRiskWeight: `${(riskWeight * 100).toFixed(0)}%`,
        contributedEADUSD: Number(ead.toFixed(2)),
        contributedRWAUSD: Number(rwa.toFixed(2)),
      };
    });

    const totalCellRWA = breakdown.reduce((sum, item) => sum + item.contributedRWAUSD, 0);

    res.json({
      success: true,
      cellMetadata: {
        cellId: cellId || 'C_07_00_ROW_010_COL_010',
        cellLabel: 'EBA COREP Credit Risk - Risk-Weighted Assets (RWA)',
        taxonomyVersion: 'EBA 3.2 COREP',
        aggregatedTotalRWAUSD: totalCellRWA,
        contributingTradeCount: breakdown.length,
      },
      data: breakdown,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Drill-down execution failed' });
  }
}
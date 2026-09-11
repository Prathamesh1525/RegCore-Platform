import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/v1/reports/summary - Aggregate capital adequacy metrics
export const getReportSummary = async (req: Request, res: Response): Promise<void> => {
  try {
    const trades = await prisma.trade.findMany({ where: { status: 'Validated' } });
    const activeRules = await prisma.regulatoryRule.findMany({ where: { status: 'Active' } });

    const totalNotional = trades.reduce((acc, trade) => acc + trade.notionalAmount, 0);

    // Calculate total Risk-Weighted Assets (RWA)
    const totalRWA = trades.reduce((acc, trade) => {
      const riskWeight = activeRules[0]?.riskWeight || 0.08;
      return acc + trade.notionalAmount * riskWeight;
    }, 0);

    // Tier 1 Capital baseline (Simulated pool: $50M baseline for testing)
    const tier1Capital = 50000000;
    const capitalAdequacyRatio = totalRWA > 0 ? (tier1Capital / totalRWA) * 100 : 100;

    res.json({
      success: true,
      data: {
        totalNotional,
        totalRWA,
        tier1Capital,
        capitalAdequacyRatio: Number(capitalAdequacyRatio.toFixed(2)),
        minimumRequiredCAR: 8.0, // Basel III requirement
        complianceStatus: capitalAdequacyRatio >= 8.0 ? 'COMPLIANT' : 'BREACHED',
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to generate compliance report' });
  }
};

// GET /api/v1/reports/audit-logs - Fetch audit trail
export const getAuditLogs = async (req: Request, res: Response): Promise<void> => {
  try {
    const logs = await prisma.auditLog.findMany({
      orderBy: { timestamp: 'desc' },
      take: 50,
    });
    res.json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch audit logs' });
  }
};
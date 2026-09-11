import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/v1/blotter - Fetch trades from Prisma DB
export const getTrades = async (req: Request, res: Response): Promise<void> => {
  try {
    const trades = await prisma.trade.findMany({
      orderBy: { tradeDate: 'desc' },
    });
    res.json({ success: true, count: trades.length, data: trades });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch trade blotter' });
  }
};

// GET /api/v1/blotter/audit-logs - Fetch audit logs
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

// POST /api/v1/blotter - Create and ingest a new trade position
export const createTrade = async (req: Request, res: Response): Promise<void> => {
  const { traderId, counterparty, assetClass, notionalAmount, currency } = req.body;

  if (!counterparty || !notionalAmount) {
    res.status(400).json({ success: false, error: 'Counterparty and Notional Amount are required.' });
    return;
  }

  try {
    const newTrade = await prisma.trade.create({
      data: {
        id: `TRD-Ax-${Math.floor(1000 + Math.random() * 9000)}`,
        traderId: traderId || 'DESK_TRADER_PRIMARY',
        counterparty,
        assetClass: assetClass || 'Equities',
        notionalAmount: parseFloat(notionalAmount),
        currency: currency || 'USD',
        status: 'Validated',
      },
    });

    // Auto-create initial ingestion audit log
    await prisma.auditLog.create({
      data: {
        tradeId: newTrade.id,
        action: 'TRADE_BOOKED_INGESTION',
        performedBy: traderId || 'DESK_TRADER_PRIMARY',
      },
    });

    res.json({ success: true, data: newTrade });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to ingest trade into blotter.' });
  }
};

// POST /api/v1/blotter/audit - Sign off trade & log audit event
export const auditTrade = async (req: Request, res: Response): Promise<void> => {
  const { tradeId, auditor } = req.body;

  if (!tradeId) {
    res.status(400).json({ success: false, error: 'Trade ID is required.' });
    return;
  }

  try {
    const existingTrade = await prisma.trade.findUnique({ where: { id: tradeId } });

    if (!existingTrade) {
      res.status(404).json({ success: false, error: 'Trade record not found.' });
      return;
    }

    // 1. Update trade status to Audited
    const updatedTrade = await prisma.trade.update({
      where: { id: tradeId },
      data: { status: 'Audited' },
    });

    // 2. Insert manual sign-off record into AuditLog table
    const newAudit = await prisma.auditLog.create({
      data: {
        tradeId: tradeId,
        action: 'Manual Compliance Sign-off',
        performedBy: auditor || 'Compliance_Officer',
      },
    });

    res.json({ success: true, updatedTrade, newLog: newAudit });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Audit sign-off failed.' });
  }
};
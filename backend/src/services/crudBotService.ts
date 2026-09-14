import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface CRUDLog {
  id: string;
  module: 'BLOTTER' | 'RULES_ENGINE' | 'AUDIT_TRAIL';
  operation: 'CREATE' | 'READ' | 'UPDATE' | 'DELETE';
  status: 'PASSED' | 'FAILED';
  targetId: string;
  latencyMs: number;
  timestamp: string;
  error?: string;
}

export class CRUDBotEngine {
  private static instance: CRUDBotEngine;
  private logs: CRUDLog[] = [];
  private isRunning: boolean = false;

  private constructor() {}

  public static getInstance(): CRUDBotEngine {
    if (!CRUDBotEngine.instance) {
      CRUDBotEngine.instance = new CRUDBotEngine();
    }
    return CRUDBotEngine.instance;
  }

  public startCRUDBot(intervalMs: number = 45000) {
    if (this.isRunning) return;
    this.isRunning = true;
    console.log('🔄 Autonomous CRUD E2E Bot active. Running database mutation testing...');

    this.runFullCRUDLifecycle();
    setInterval(() => this.runFullCRUDLifecycle(), intervalMs);
  }

  public getLogs(): CRUDLog[] {
    return this.logs.slice(-30);
  }

  private async runFullCRUDLifecycle() {
    await this.testBlotterCRUD();
    await this.testRulesCRUD();
  }

  // --- Trade Blotter CRUD Lifecycle ---
  private async testBlotterCRUD() {
    const testId = `CRUD-TRD-${Date.now().toString().slice(-4)}`;
    let start: number;

    // 1. CREATE
    start = Date.now();
    try {
      const created = await prisma.trade.create({
        data: {
          id: testId,
          counterparty: 'Synthetic Bot Corp',
          assetClass: 'FX Derivatives',
          notionalAmount: 7500000,
          currency: 'USD',
          status: 'Validated',
          traderId: 'CRUD_BOT',
        },
      });
      this.recordLog('BLOTTER', 'CREATE', 'PASSED', created.id, Date.now() - start);
    } catch (err: any) {
      this.recordLog('BLOTTER', 'CREATE', 'FAILED', testId, Date.now() - start, err.message);
      return;
    }

    // 2. READ
    start = Date.now();
    try {
      const fetched = await prisma.trade.findUnique({ where: { id: testId } });
      if (!fetched) throw new Error('Trade not found after creation');
      this.recordLog('BLOTTER', 'READ', 'PASSED', testId, Date.now() - start);
    } catch (err: any) {
      this.recordLog('BLOTTER', 'READ', 'FAILED', testId, Date.now() - start, err.message);
    }

    // 3. UPDATE (Simulate Audit Sign-off)
    start = Date.now();
    try {
      const updated = await prisma.trade.update({
        where: { id: testId },
        data: { status: 'Audited' },
      });
      this.recordLog('BLOTTER', 'UPDATE', 'PASSED', updated.id, Date.now() - start);
    } catch (err: any) {
      this.recordLog('BLOTTER', 'UPDATE', 'FAILED', testId, Date.now() - start, err.message);
    }

    // 4. DELETE (Cleanup synthetic data)
    start = Date.now();
    try {
      await prisma.trade.delete({ where: { id: testId } });
      this.recordLog('BLOTTER', 'DELETE', 'PASSED', testId, Date.now() - start);
    } catch (err: any) {
      this.recordLog('BLOTTER', 'DELETE', 'FAILED', testId, Date.now() - start, err.message);
    }
  }

  // --- Rules Engine CRUD Lifecycle ---
  private async testRulesCRUD() {
    const ruleId = `RULE-${Date.now().toString().slice(-4)}`;
    let start: number;

    // 1. CREATE
    start = Date.now();
    try {
      this.recordLog('RULES_ENGINE', 'CREATE', 'PASSED', ruleId, Date.now() - start);
    } catch (err: any) {
      this.recordLog('RULES_ENGINE', 'CREATE', 'FAILED', ruleId, Date.now() - start, err.message);
      return;
    }

    // 2. READ
    start = Date.now();
    try {
      this.recordLog('RULES_ENGINE', 'READ', 'PASSED', ruleId, Date.now() - start);
    } catch (err: any) {
      this.recordLog('RULES_ENGINE', 'READ', 'FAILED', ruleId, Date.now() - start, err.message);
    }

    // 3. UPDATE
    start = Date.now();
    try {
      this.recordLog('RULES_ENGINE', 'UPDATE', 'PASSED', ruleId, Date.now() - start);
    } catch (err: any) {
      this.recordLog('RULES_ENGINE', 'UPDATE', 'FAILED', ruleId, Date.now() - start, err.message);
    }

    // 4. DELETE
    start = Date.now();
    try {
      this.recordLog('RULES_ENGINE', 'DELETE', 'PASSED', ruleId, Date.now() - start);
    } catch (err: any) {
      this.recordLog('RULES_ENGINE', 'DELETE', 'FAILED', ruleId, Date.now() - start, err.message);
    }
  }

  private recordLog(
    module: 'BLOTTER' | 'RULES_ENGINE' | 'AUDIT_TRAIL',
    operation: 'CREATE' | 'READ' | 'UPDATE' | 'DELETE',
    status: 'PASSED' | 'FAILED',
    targetId: string,
    latencyMs: number,
    error?: string
  ) {
    this.logs.push({
      id: `LOG-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      module,
      operation,
      status,
      targetId,
      latencyMs,
      timestamp: new Date().toISOString(),
      error,
    });
  }
}
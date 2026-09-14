import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const BACKEND_URL = process.env.RENDER_EXTERNAL_URL || 'http://localhost:5001';

interface BotLog {
  timestamp: string;
  testName: string;
  status: 'PASSED' | 'FAILED';
  latencyMs: number;
  error?: string;
}

export class QAAutonomousBot {
  private static instance: QAAutonomousBot;
  private isRunning: boolean = false;
  private logs: BotLog[] = [];

  private constructor() {}

  public static getInstance(): QAAutonomousBot {
    if (!QAAutonomousBot.instance) {
      QAAutonomousBot.instance = new QAAutonomousBot();
    }
    return QAAutonomousBot.instance;
  }

  public startBot(intervalMs: number = 60000) {
    if (this.isRunning) return;
    this.isRunning = true;
    console.log('🤖 Autonomous QA Bot initialized. Running background synthetic tests...');

    // Initial run + interval scheduler
    this.executeSyntheticSuite();
    setInterval(() => this.executeSyntheticSuite(), intervalMs);
  }

  public getLogs(): BotLog[] {
    return this.logs.slice(-50);
  }

  private async executeSyntheticSuite() {
    await this.testBackendHealth();
    await this.testDynamicSaccrEngine();
    await this.testLiquidityStressCalculation();
    await this.testPostgresDrilldownQuery();
  }

  private async testBackendHealth() {
    const start = Date.now();
    try {
      const res = await fetch(`${BACKEND_URL}/health`);
      if (!res.ok) throw new Error(`Health status ${res.status}`);
      this.recordLog('Health Gateway', 'PASSED', Date.now() - start);
    } catch (err: any) {
      this.recordLog('Health Gateway', 'FAILED', Date.now() - start, err.message);
    }
  }

  private async testDynamicSaccrEngine() {
    const start = Date.now();
    try {
      const syntheticNotional = Math.floor(Math.random() * 10000000) + 1000000;
      const res = await fetch(`${BACKEND_URL}/api/v1/rules/calculate-saccr`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tradeId: `SYNTH-${Date.now()}`,
          counterparty: 'Goldman Sachs',
          assetClass: 'Equities',
          notionalAmount: syntheticNotional,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Calculation failed');
      this.recordLog('SA-CCR Calculation Suite', 'PASSED', Date.now() - start);
    } catch (err: any) {
      this.recordLog('SA-CCR Calculation Suite', 'FAILED', Date.now() - start, err.message);
    }
  }

  private async testLiquidityStressCalculation() {
    const start = Date.now();
    try {
      const shock = Math.floor(Math.random() * 30) + 10;
      const res = await fetch(`${BACKEND_URL}/api/v1/liquidity/stress-test?marketShockPercentage=${shock}`);
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error('Liquidity test failed');
      this.recordLog('Liquidity Stress Engine', 'PASSED', Date.now() - start);
    } catch (err: any) {
      this.recordLog('Liquidity Stress Engine', 'FAILED', Date.now() - start, err.message);
    }
  }

  private async testPostgresDrilldownQuery() {
    const start = Date.now();
    try {
      const res = await fetch(`${BACKEND_URL}/api/v1/drilldown/C_07_00_RWA`);
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error('Drilldown query failed');
      this.recordLog('PostgreSQL Cell Lineage Trace', 'PASSED', Date.now() - start);
    } catch (err: any) {
      this.recordLog('PostgreSQL Cell Lineage Trace', 'FAILED', Date.now() - start, err.message);
    }
  }

  private recordLog(testName: string, status: 'PASSED' | 'FAILED', latencyMs: number, error?: string) {
    const entry: BotLog = {
      timestamp: new Date().toISOString(),
      testName,
      status,
      latencyMs,
      error,
    };
    this.logs.push(entry);

    if (status === 'FAILED') {
      console.error(`🚨 [QA BOT FAILURE DETECTED] ${testName}: ${error}`);
    }
  }
}
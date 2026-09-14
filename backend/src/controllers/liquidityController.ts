import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const runMacroStressTest = async (req: Request, res: Response) => {
  try {
    const { 
      interestRateShockBps = 0, // Basis points (e.g. +200 bps)
      fxVolSpikePercent = 0,     // Percentage (e.g. +15%)
      counterpartyHaircut = 0    // Additional haircut percentage (e.g. +10%)
    } = req.body;

    // Fetch active trades from PostgreSQL
    const trades = await prisma.trade.findMany();

    let totalBaseNotionalUSD = 0;
    let stressedRWA = 0;

    const stressedTrades = trades.map((trade) => {
      let notionalUSD = trade.notionalAmount;

      // 1. Apply FX Volatility Shock to Non-USD Assets
      if (trade.currency !== 'USD') {
        notionalUSD *= (1 + (fxVolSpikePercent / 100));
      }

      totalBaseNotionalUSD += notionalUSD;

      // 2. Base Basel III Risk Weighting (0.20 for Equities, 0.50 for Derivatives/Fixed Income)
      let baseRiskWeight = trade.assetClass === 'Equities' ? 0.20 : 0.50;

      // 3. Apply Interest Rate Shock Impact (Increases risk weighting proportionally)
      const irMultiplier = 1 + (interestRateShockBps / 10000);
      
      // 4. Apply Counterparty Haircut Shock
      const haircutMultiplier = 1 + (counterpartyHaircut / 100);

      const finalTradeRWA = notionalUSD * baseRiskWeight * irMultiplier * haircutMultiplier;
      stressedRWA += finalTradeRWA;

      return {
        id: trade.id,
        counterparty: trade.counterparty,
        assetClass: trade.assetClass,
        originalNotional: trade.notionalAmount,
        currency: trade.currency,
        stressedNotionalUSD: Math.round(notionalUSD),
        stressedRWA: Math.round(finalTradeRWA),
      };
    });

    // Calculate Capital Requirements (Basel III minimum 8% of RWA)
    const capitalRequirementUSD = stressedRWA * 0.08;
    
    // Tier 1 Available Capital (Institutional Mock Value: $10M)
    const tier1CapitalUSD = 10000000;
    const capitalAdequacyRatio = (tier1CapitalUSD / stressedRWA) * 100;
    
    const isCompliant = capitalAdequacyRatio >= 8.0;

    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      scenarioInputs: {
        interestRateShockBps,
        fxVolSpikePercent,
        counterpartyHaircut,
      },
      summary: {
        totalPortfolioCount: trades.length,
        totalBaseNotionalUSD: Math.round(totalBaseNotionalUSD),
        stressedRWA: Math.round(stressedRWA),
        capitalRequirementUSD: Math.round(capitalRequirementUSD),
        tier1CapitalUSD,
        capitalAdequacyRatio: Number(capitalAdequacyRatio.toFixed(2)),
        status: isCompliant ? 'PASS' : 'BREACH',
      },
      breakdown: stressedTrades,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};
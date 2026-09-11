import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// POST /api/v1/reports/xbrl/export - Package risk data into XBRL XML
export const generateXbrlReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const trades = await prisma.trade.findMany({ where: { status: 'Validated' } });
    const activeRules = await prisma.regulatoryRule.findMany({ where: { status: 'Active' } });

    const totalNotional = trades.reduce((acc, t) => acc + t.notionalAmount, 0);
    const totalRWA = trades.reduce((acc, t) => {
      const weight = activeRules[0]?.riskWeight || 0.08;
      return acc + t.notionalAmount * weight;
    }, 0);

    const tier1Capital = 50000000;
    const carRatio = totalRWA > 0 ? ((tier1Capital / totalRWA) * 100).toFixed(2) : '100.00';
    const timestamp = new Date().toISOString();

    // Construct standardized Basel III / EBA COREP XBRL XML payload
    const xbrlXml = `<?xml version="1.0" encoding="UTF-8"?>
<xbrli:xbrl 
  xmlns:xbrli="http://www.xbrl.org/2003/instance" 
  xmlns:link="http://www.xbrl.org/2003/linkbase" 
  xmlns:eba="http://www.eba.europa.eu/xbrl/crr/fincop"
  xmlns:iso4217="http://www.xbrl.org/2003/iso4217">

  <xbrli:context id="c_FY2026_Q3">
    <xbrli:entity>
      <xbrli:identifier scheme="http://standards.iso.org/iso/17442">LEI-REGCORE-AXIOMSL-999</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period>
      <xbrli:endDate>2026-09-30</xbrli:endDate>
    </xbrli:period>
  </xbrli:context>

  <xbrli:unit id="u_USD">
    <xbrli:measure>iso4217:USD</xbrli:measure>
  </xbrli:unit>

  <xbrli:unit id="u_PURE">
    <xbrli:measure>xbrli:pure</xbrli:measure>
  </xbrli:unit>

  <!-- Capital Adequacy & RWA Metrics -->
  <eba:TotalPortfolioNotional contextRef="c_FY2026_Q3" unitRef="u_USD" decimals="0">${totalNotional}</eba:TotalPortfolioNotional>
  <eba:RiskWeightedAssets contextRef="c_FY2026_Q3" unitRef="u_USD" decimals="0">${totalRWA}</eba:RiskWeightedAssets>
  <eba:Tier1Capital contextRef="c_FY2026_Q3" unitRef="u_USD" decimals="0">${tier1Capital}</eba:Tier1Capital>
  <eba:CapitalAdequacyRatio contextRef="c_FY2026_Q3" unitRef="u_PURE" decimals="4">${carRatio}</eba:CapitalAdequacyRatio>
  <eba:FilingTimestamp>${timestamp}</eba:FilingTimestamp>
</xbrli:xbrl>`;

    res.setHeader('Content-Type', 'application/xml');
    res.json({
      success: true,
      filename: `XBRL_COREP_CAR_2026Q3_${Date.now()}.xml`,
      xmlContent: xbrlXml,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to generate XBRL export' });
  }
};
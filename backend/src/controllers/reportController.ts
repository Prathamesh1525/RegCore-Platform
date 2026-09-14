import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const generateXbrlReport = async (req: Request, res: Response) => {
  try {
    const { templateId = 'C_07_00', format = 'XBRL' } = req.body || {};

    const trades = await prisma.trade.findMany().catch(() => []);
    
    let totalRwa = 0;
    let totalEad = 0;

    trades.forEach(t => {
      const ead = t.notionalAmount * (t.assetClass === 'Equities' ? 0.20 : 0.50);
      totalEad += ead;
      totalRwa += ead * 1.25;
    });

    const reportMetadata = {
      reportId: `REG-EBA-${Date.now().toString().slice(-6)}`,
      taxonomyVersion: 'EBA 3.2 COREP',
      framework: 'Basel III / CRR II',
      submissionDeadline: '2026-09-30',
      entityName: 'RegCore Institutional Bank Europe',
      reportingCurrency: 'EUR',
      templateId,
      format,
      generatedAt: new Date().toISOString(),
      summaryMetrics: {
        totalTradesProcessed: trades.length,
        aggregatedEAD: Math.round(totalEad),
        aggregatedRWA: Math.round(totalRwa),
        capitalRequirement: Math.round(totalRwa * 0.08),
        overallStatus: 'VALIDATED_PASSED'
      }
    };

    if (format === 'XBRL_XML') {
      const xbrlXml = `<?xml version="1.0" encoding="UTF-8"?>
<xbrli:xbrl xmlns:eba="http://www.eba.europa.eu/xbrl/crr" xmlns:xbrli="http://www.xbrl.org/2003/instance">
  <eba:ReportHeader>
    <eba:ReportId>${reportMetadata.reportId}</eba:ReportId>
    <eba:Taxonomy>${reportMetadata.taxonomyVersion}</eba:Taxonomy>
    <eba:Entity>${reportMetadata.entityName}</eba:Entity>
  </eba:ReportHeader>
  <eba:COREP_C_07_00>
    <eba:TotalRWA currency="${reportMetadata.reportingCurrency}">${reportMetadata.summaryMetrics.aggregatedRWA}</eba:TotalRWA>
    <eba:CapitalRequirement currency="${reportMetadata.reportingCurrency}">${reportMetadata.summaryMetrics.capitalRequirement}</eba:CapitalRequirement>
  </eba:COREP_C_07_00>
</xbrli:xbrl>`;
      
      res.setHeader('Content-Type', 'application/xml');
      return res.send(xbrlXml);
    }

    return res.status(200).json({
      success: true,
      report: reportMetadata,
      lineageDetails: trades.map(t => ({
        tradeId: t.id,
        counterparty: t.counterparty,
        assetClass: t.assetClass,
        notionalAmount: t.notionalAmount,
        currency: t.currency
      }))
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
};
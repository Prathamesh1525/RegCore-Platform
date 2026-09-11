import { Router } from 'express';

const router = Router();

router.get('/', (req, res) => {
  res.json({
    success: true,
    data: {
      nodes: [
        { id: '1', label: 'Trade Ingestion Feed', type: 'source', details: { format: 'FPML/FIX', protocol: 'Kafka' } },
        { id: '2', label: 'RWA Rules Processor', type: 'transformation', details: { model: 'Basel III', formula: 'Notional * RiskWeight' } },
        { id: '3', label: 'EBA COREP Reporting Vault', type: 'target', details: { output: 'XBRL XML', taxonomy: 'v2.10' } }
      ],
      edges: [
        { id: 'e1-2', source: '1', target: '2', ruleApplied: 'Extract & Validate' },
        { id: 'e2-3', source: '2', target: '3', ruleApplied: 'Calculate Capital Ratio' }
      ]
    }
  });
});

export default router;
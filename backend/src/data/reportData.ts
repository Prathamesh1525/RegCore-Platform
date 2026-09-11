export interface RegulatoryReport {
  id: string;
  reportName: string;
  regulator: 'EBA' | 'SEC' | 'PRA' | 'MAS';
  framework: 'COREP' | 'FINREP' | 'LCR' | 'Form PF';
  reportingPeriod: string;
  status: 'Ready' | 'Submitted' | 'Draft';
  totalExposure: number;
  totalRWA: number;
  generatedAt: string;
}

export const initialReports: RegulatoryReport[] = [
  {
    id: 'REP-2026-Q2-01',
    reportName: 'Capital Adequacy COREP Return',
    regulator: 'EBA',
    framework: 'COREP',
    reportingPeriod: '2026-Q2',
    status: 'Ready',
    totalExposure: 75000000,
    totalRWA: 38250000,
    generatedAt: '2026-09-10 18:30:00',
  },
  {
    id: 'REP-2026-Q2-02',
    reportName: 'Financial Information Return (FINREP)',
    regulator: 'SEC',
    framework: 'FINREP',
    reportingPeriod: '2026-Q2',
    status: 'Ready',
    totalExposure: 120000000,
    totalRWA: 54000000,
    generatedAt: '2026-09-11 00:15:00',
  },
];
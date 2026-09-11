export interface RegulatoryRule {
  id: string;
  name: string;
  framework: string;
  jurisdiction: string;
  formula: string;
  riskWeight: number;
  status: 'Active' | 'Draft';
}

export const initialRules: RegulatoryRule[] = [
  {
    id: 'RUL-101',
    name: 'Corporate Exposure RWA Calculation',
    framework: 'Basel III',
    jurisdiction: 'EBA',
    formula: 'Exposure * RiskWeighting',
    riskWeight: 0.75,
    status: 'Active',
  },
  {
    id: 'RUL-102',
    name: 'Retail Mortgage Weighting',
    framework: 'Basel IV',
    jurisdiction: 'SEC',
    formula: 'LoanValue * LTV_Factor',
    riskWeight: 0.35,
    status: 'Active',
  },
  {
    id: 'RUL-103',
    name: 'HQLA Liquidity Buffer',
    framework: 'LCR Liquidity',
    jurisdiction: 'PRA',
    formula: 'Level1_Assets + (0.85 * Level2A_Assets)',
    riskWeight: 1.00,
    status: 'Active',
  },
];
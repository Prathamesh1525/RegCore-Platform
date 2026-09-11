export const initialNodes = [
  { id: 'src-1', type: 'source', label: 'Core Trade Capture (FIX)', details: { system: 'Murex' } },
  { id: 'rule-1', type: 'transformation', label: 'Basel III Calculator', details: { version: 'v2.4' } },
  { id: 'tgt-1', type: 'target', label: 'EBA COREP Report', details: { format: 'XBRL' } }
];

export const initialEdges = [
  { id: 'e1', source: 'src-1', target: 'rule-1', ruleApplied: 'Cleanse' },
  { id: 'e2', source: 'rule-1', target: 'tgt-1', ruleApplied: 'Calculate RWA' }
];

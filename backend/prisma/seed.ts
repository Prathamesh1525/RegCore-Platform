import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.trade.createMany({
    data: [
      {
        id: 'TRD-9001',
        traderId: 'TRD-USER-01',
        counterparty: 'Goldman Sachs',
        assetClass: 'Equities',
        notionalAmount: 1500000.0,
        currency: 'USD',
        status: 'Validated',
      },
      {
        id: 'TRD-9002',
        traderId: 'TRD-USER-02',
        counterparty: 'Morgan Stanley',
        assetClass: 'Fixed Income',
        notionalAmount: 5000000.0,
        currency: 'EUR',
        status: 'Flagged',
      },
    ],
    skipDuplicates: true,
  });

  await prisma.regulatoryRule.createMany({
    data: [
      {
        id: 'RULE-BASEL-3',
        name: 'Basel III Capital Adequacy',
        framework: 'Basel III',
        jurisdiction: 'Global',
        formula: 'Capital / RWA >= 0.08',
        riskWeight: 0.08,
        status: 'Active',
      },
      {
        id: 'RULE-FRTB-01',
        name: 'FRTB Market Risk Exposure',
        framework: 'FRTB',
        jurisdiction: 'EU',
        formula: 'Expected Shortfall * 1.5',
        riskWeight: 0.15,
        status: 'Active',
      },
    ],
    skipDuplicates: true,
  });

  console.log('Database successfully seeded!');
}

main()
  .catch((e) => {
    console.error(e);
    throw e;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
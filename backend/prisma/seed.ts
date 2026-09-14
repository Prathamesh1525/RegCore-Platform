import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding process...');

  const defaultPasswordHash = await bcrypt.hash('RegCore@2026!', 10);

  const initialUsers = [
    {
      email: 'compliance@regcore.com',
      name: 'Sarah Jenkins (Chief Compliance Officer)',
      password: defaultPasswordHash,
      role: 'Compliance_Officer' as const,
    },
    {
      email: 'risk.manager@regcore.com',
      name: 'Alex Vance (Risk Engine Lead)',
      password: defaultPasswordHash,
      role: 'Risk_Manager' as const,
    },
    {
      email: 'trader@regcore.com',
      name: 'Marcus Sterling (Institutional Desk)',
      password: defaultPasswordHash,
      role: 'Trading_Desk' as const,
    },
    {
      email: 'auditor@regcore.com',
      name: 'Elena Rostova (External Auditor)',
      password: defaultPasswordHash,
      role: 'Auditor' as const,
    },
    {
      email: 'admin@regcore.com',
      name: 'Platform Systems Admin',
      password: defaultPasswordHash,
      role: 'System_Admin' as const,
    },
  ];

  for (const user of initialUsers) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: user,
    });
  }
  console.log('✅ Institutional Users & RBAC Roles seeded successfully.');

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

  console.log('🚀 Database seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Database Seeding Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
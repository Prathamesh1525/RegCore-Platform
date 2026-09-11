# RegCore Platform 🛡️
> Enterprise Regulatory Compliance & Risk Platform (AxiomSL & Nasdaq CV11 Architecture)

RegCore is a high-performance regulatory technology platform built to handle real-time trade ingestion, Basel III Risk-Weighted Asset (RWA) calculations, EBA/Fed XBRL reporting, and interactive data lineage tracking.

## 🏗️ Tech Stack
* **Frontend**: Next.js 16 (App Router), React, Tailwind CSS, ReactFlow ()
* **Backend**: Express.js (NodeNext / ESM), Prisma v6 ORM
* **Database**: Supabase PostgreSQL
* **Regulatory Scope**: Basel III Capital Adequacy Framework & EBA COREP XBRL XML Schemas

## �� Quick Start
```bash
# 1. Start Backend API (:5001)
cd backend && npm install && npx prisma generate && npm run dev

# 2. Start Frontend App (:3000)
cd frontend && npm install && npm run dev
```

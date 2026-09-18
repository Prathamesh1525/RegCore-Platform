import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { PrismaClient } from '@prisma/client';

// Routes
import authRoutes from './routes/authRoutes.js';
import liquidityRoutes from './routes/liquidityRoutes.js';
import lineageRoutes from './routes/lineageRoutes.js';
import rulesRoutes from './routes/rulesRoutes.js';
import blotterRoutes from './routes/blotterRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import drilldownRoutes from './routes/drilldownRoutes.js';
import userRoutes from './routes/userRoutes.js';
import telemetryRoutes from './routes/telemetryRoutes.js';

// Services & Middleware
import { CRUDBotEngine } from './services/crudBotService.js';
import { fetchECBLiveRates } from './services/liveDataIngestion.js';
import { QAAutonomousBot } from './services/qaAutonomousBot.js';
import { enforceModuleRBAC } from './middleware/rbacMiddleware.js';

const app = express();
const PORT = process.env.PORT || 5001;
const prisma = new PrismaClient();

// Start background autonomous diagnostic bots on engine startup
const qaBot = QAAutonomousBot.getInstance();
qaBot.startBot(60000); // Dynamic E2E testing every 60 seconds

const crudBot = CRUDBotEngine.getInstance();
crudBot.startCRUDBot(45000); // PostgreSQL CRUD mutation testing every 45 seconds

// 1. Cybersecurity Hardening
app.use(helmet());

// 2. Production & Development CORS Configuration
const allowedOrigins = [
  'https://reg-core-platform.vercel.app',
  'http://localhost:3000',
  process.env.FRONTEND_URL,
].filter(Boolean) as string[];

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
      callback(null, true);
    } else {
      callback(null, true); // Fallback allow for preview environments
    }
  },
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization', 'x-user-role', 'X-User-Role', 'x-user-identity'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
};

app.use(cors(corsOptions));
app.use(express.json());

// 3. Rate Limiter Configuration (relaxed limits to prevent blocking background telemetry)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 2000,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    return req.path.includes('/diagnostics') || req.path.includes('/audit') || req.path.includes('/telemetry');
  },
  message: { success: false, error: 'Rate limit exceeded. Please try again shortly.' },
});

app.use(apiLimiter);

// 4. Public Gateway Health & Telemetry Endpoints (Unprotected)
app.get('/health', (_req, res) => res.status(200).json({ status: 'UP', service: 'Hardened RegTech Gateway' }));
app.get('/api/v1/health', (_req, res) => res.status(200).json({ status: 'UP' }));

app.use('/api/v1/auth', authRoutes);
app.use('/api/auth', authRoutes);
app.use('/auth', authRoutes);

app.use('/api/v1/users', userRoutes);
app.use('/api/users', userRoutes);
app.use('/api/v1/telemetry', telemetryRoutes);

const handleBotLogs = (_req: express.Request, res: express.Response) => {
  res.json({ success: true, logs: qaBot.getLogs() });
};

const handleCrudLogs = (_req: express.Request, res: express.Response) => {
  res.json({ success: true, logs: crudBot.getLogs() });
};

app.get('/api/v1/diagnostics/bot-logs', handleBotLogs);
app.get('/api/diagnostics/bot-logs', handleBotLogs);
app.get('/diagnostics/bot-logs', handleBotLogs);

app.get('/api/v1/diagnostics/crud-bot-logs', handleCrudLogs);
app.get('/api/diagnostics/crud-bot-logs', handleCrudLogs);
app.get('/diagnostics/crud-bot-logs', handleCrudLogs);

// 5. Protected Module Endpoints (Enforcing RBAC)
app.use('/api/v1/blotter', enforceModuleRBAC(['SUPER_ADMIN', 'TRADER', 'COMPLIANCE_OFFICER']), blotterRoutes);
app.use('/api/v1/liquidity', enforceModuleRBAC(['SUPER_ADMIN', 'RISK_MANAGER']), liquidityRoutes);
app.use('/api/v1/lineage', enforceModuleRBAC(['SUPER_ADMIN', 'SYSTEM_ADMIN', 'AUDITOR']), lineageRoutes);
app.use('/api/v1/rules', enforceModuleRBAC(['SUPER_ADMIN', 'COMPLIANCE_OFFICER', 'RISK_MANAGER']), rulesRoutes);
app.use('/api/v1/drilldown', enforceModuleRBAC(['SUPER_ADMIN', 'COMPLIANCE_OFFICER', 'AUDITOR']), drilldownRoutes);
app.use('/api/v1/reports', enforceModuleRBAC(['SUPER_ADMIN', 'COMPLIANCE_OFFICER']), reportRoutes);

// 6. Route Fallback Aliases (Supporting legacy / un-versioned requests)
app.use('/api/blotter', blotterRoutes);
app.use('/blotter', blotterRoutes);

app.use('/api/liquidity', liquidityRoutes);
app.use('/liquidity', liquidityRoutes);

app.use('/api/lineage', lineageRoutes);
app.use('/lineage', lineageRoutes);

app.use('/api/rules', rulesRoutes);
app.use('/rules', rulesRoutes);

app.use('/api/drilldown', drilldownRoutes);
app.use('/drilldown', drilldownRoutes);

app.use('/api/reports', reportRoutes);
app.use('/reports', reportRoutes);

// 7. WebSockets & Real-Time Streams
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: corsOptions,
});

app.set('io', io);

io.on('connection', (socket) => {
  fetchECBLiveRates().then((fx) => socket.emit('liveFxStream', { base: 'USD', rates: fx }));
});

// Live Central Bank FX Rates Polling Loop
setInterval(async () => {
  const fxData = await fetchECBLiveRates();
  io.emit('liveFxStream', { base: 'USD', rates: fxData, lastUpdated: new Date().toISOString() });
}, 10000);

// Live PostgreSQL Dynamic Risk Alert Stream
setInterval(async () => {
  try {
    const highRiskTrades = await prisma.trade.findMany({
      where: { notionalAmount: { gte: 1000000 } },
      take: 1,
    });

    if (highRiskTrades.length > 0) {
      const trade = highRiskTrades[0];
      io.emit('riskAlert', {
        id: `ALT-${trade.id}`,
        type: trade.notionalAmount >= 5000000 ? 'Single Counterparty Limit' : 'HQLA Buffer Deficit',
        asset: trade.assetClass,
        exposure: `${trade.currency} $${(trade.notionalAmount / 1000000).toFixed(1)}M`,
        severity: trade.notionalAmount >= 5000000 ? 'CRITICAL' : 'WARNING',
        counterparty: trade.counterparty,
        timestamp: new Date().toLocaleTimeString(),
      });
    }
  } catch (err) {
    console.error('Failed to query live PostgreSQL risk alerts:', err);
  }
}, 15000);

httpServer.listen(PORT, () => {
  console.log(`⚡ [RegTech Hardened Engine] Running on port ${PORT}`);
});